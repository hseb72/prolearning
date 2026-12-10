"""Résultats attendus de l'historique : les chiffres que les corrigés citent.

Calculés pendant la génération, sur l'environnement production seulement,
et écrits dans /data/attendu.json (affichés par ./lab.sh attendu).
"""

import datetime as dt
import json
import math

import simulation as sim

SLO = 0.995  # objectif de disponibilité de l'api-gateway


def p95(values):
    if not values:
        return None
    values = sorted(values)
    return round(values[max(0, math.ceil(0.95 * len(values)) - 1)], 1)


class Expected:
    def __init__(self, anchor, utc_offset):
        self.anchor = anchor
        self.offset = utc_offset
        self.windows = {name: (anchor + s, anchor + e) for name, s, e in sim.HISTORY_INCIDENTS}
        self.total = {}  # service -> requêtes
        self.errors = {}  # (service, statut) -> nombre
        self.durations = {}  # service -> durées hors incident
        self.inc = {name: {"requetes": {}, "statuts": {}, "durees": {}, "messages": {}, "evenements": {}, "refus": {}} for name in self.windows}
        self.gw_slices = {}  # tranche de 30 min -> [total, 5xx]
        self.events = {}
        self.refusals = {}
        self.amount = 0.0

    def window_of(self, epoch):
        for name, (start, end) in self.windows.items():
            if start <= epoch < end:
                return name
        return None

    def log(self, epoch, line):
        if line["environment"] != "production":
            return
        svc, status = line["service"], line["status_code"]
        self.total[svc] = self.total.get(svc, 0) + 1
        if status >= 400:
            self.errors[(svc, status)] = self.errors.get((svc, status), 0) + 1
        name = self.window_of(epoch)
        if name is None:
            self.durations.setdefault(svc, []).append(line["duration_ms"])
        else:
            w = self.inc[name]
            w["requetes"][svc] = w["requetes"].get(svc, 0) + 1
            if status >= 400:
                key = f"{svc} {status}"
                w["statuts"][key] = w["statuts"].get(key, 0) + 1
                if line["message"] != "Upstream response relayed":
                    w["messages"][line["message"]] = w["messages"].get(line["message"], 0) + 1
            w["durees"].setdefault(svc, []).append(line["duration_ms"])
        if svc == "api-gateway":
            slot = (epoch - self.anchor) // 1800
            s = self.gw_slices.setdefault(slot, [0, 0])
            s[0] += 1
            s[1] += 1 if status >= 500 else 0

    def event(self, epoch, line):
        if line["environment"] != "production":
            return
        et = line["event_type"]
        self.events[et] = self.events.get(et, 0) + 1
        if et == "transaction_refusee":
            self.refusals[line["reason"]] = self.refusals.get(line["reason"], 0) + 1
        if et == "transaction_acceptee":
            self.amount += line["amount_eur"]
        name = self.window_of(epoch)
        if name is not None:
            w = self.inc[name]
            w["evenements"][et] = w["evenements"].get(et, 0) + 1
            if et == "transaction_refusee":
                w["refus"][line["reason"]] = w["refus"].get(line["reason"], 0) + 1

    def local(self, epoch):
        t = dt.datetime.fromtimestamp(epoch, dt.timezone.utc) + dt.timedelta(hours=self.offset)
        return t.strftime("%d/%m %H:%M")

    def utc(self, epoch):
        return dt.datetime.fromtimestamp(epoch, dt.timezone.utc).strftime("%Y-%m-%dT%H:%M:%SZ")

    def to_dict(self):
        gw_total = self.total.get("api-gateway", 0)
        gw_5xx = sum(n for (svc, st), n in self.errors.items() if svc == "api-gateway" and st >= 500)
        budget = (1 - SLO) * gw_total
        accepted = self.events.get("transaction_acceptee", 0)
        initiated = self.events.get("transaction_initiee", 0)
        out = {
            "perimetre": "environnement production, historique de 24 heures",
            "ancrage_utc": self.utc(self.anchor),
            "decalage_heure_locale": self.offset,
            "requetes_par_service": dict(sorted(self.total.items())),
            "erreurs_par_service_et_statut": {f"{s} {c}": n for (s, c), n in sorted(self.errors.items())},
            "p95_ms_hors_incident": {s: p95(v) for s, v in sorted(self.durations.items())},
            "transactions": {
                "initiees": initiated,
                "acceptees": accepted,
                "taux_acceptation": round(accepted / initiated, 4) if initiated else None,
                "refus_par_motif": dict(sorted(self.refusals.items())),
                "montant_accepte_eur": round(self.amount, 2),
            },
            "slo_api_gateway": {
                "objectif": SLO,
                "requetes": gw_total,
                "erreurs_5xx": gw_5xx,
                "disponibilite": round(1 - gw_5xx / gw_total, 5) if gw_total else None,
                "budget_erreurs": round(budget, 1),
                "budget_consomme": round(gw_5xx / budget, 3) if budget else None,
            },
            "incidents": {},
        }
        for name, (start, end) in self.windows.items():
            w = self.inc[name]
            reqs = w["requetes"]
            inc = {
                "description": sim.SCENARIOS[name],
                "debut_utc": self.utc(start),
                "fin_utc": self.utc(end),
                "debut_local": self.local(start),
                "fin_local": self.local(end),
                "requetes": dict(sorted(reqs.items())),
                "erreurs": dict(sorted(w["statuts"].items(), key=lambda kv: -kv[1])),
                "message_principal": max(w["messages"], key=w["messages"].get) if w["messages"] else None,
                "p95_ms": {s: p95(v) for s, v in sorted(w["durees"].items())},
                "evenements": dict(sorted(w["evenements"].items())),
                "refus_par_motif": dict(sorted(w["refus"].items())),
            }
            ini = w["evenements"].get("transaction_initiee", 0)
            if ini:
                inc["taux_acceptation"] = round(w["evenements"].get("transaction_acceptee", 0) / ini, 4)
            out["incidents"][name] = inc
        slices = []
        for slot in sorted(self.gw_slices):
            total, err = self.gw_slices[slot]
            slices.append({"debut_local": self.local(self.anchor + slot * 1800), "requetes": total, "taux_5xx": round(err / total, 4) if total else 0})
        out["api_gateway_par_demi_heure"] = slices
        return out

    def write(self, path):
        with open(path, "w", encoding="utf-8") as f:
            json.dump(self.to_dict(), f, ensure_ascii=False, indent=2)


def report(name=None, path="/data/attendu.json"):
    """Affichage lisible des résultats attendus (./lab.sh attendu [INC-0x])."""
    with open(path, encoding="utf-8") as f:
        data = json.load(f)
    fmt = lambda d: ", ".join(f"{k} : {v}" for k, v in d.items()) or "aucun"
    pct = lambda x: "—" if x is None else f"{100 * x:.2f} %".replace(".", ",")
    print(f"Historique de 24 heures jusqu'au {data['ancrage_utc']} (UTC), environnement production.")
    if name:
        inc = data["incidents"].get(name.upper())
        if inc is None:
            print(f"Incident inconnu : {name}. Incidents : {', '.join(data['incidents'])}")
            return 1
        print(f"\n{name.upper()} — {inc['description']}")
        print(f"  Fenêtre : {inc['debut_local']} → {inc['fin_local']} (heure locale), soit {inc['debut_utc']} → {inc['fin_utc']}")
        print(f"  Requêtes par service : {fmt(inc['requetes'])}")
        print(f"  Erreurs (service statut : nombre) : {fmt(inc['erreurs'])}")
        print(f"  Message d'erreur le plus fréquent : {inc['message_principal']}")
        print(f"  Latence P95 (ms) : {fmt(inc['p95_ms'])}")
        print(f"  Événements métier : {fmt(inc['evenements'])}")
        if inc.get("refus_par_motif"):
            print(f"  Refus par motif : {fmt(inc['refus_par_motif'])}")
        if "taux_acceptation" in inc:
            print(f"  Taux d'acceptation pendant la fenêtre : {pct(inc['taux_acceptation'])}")
        if name.upper() == "INC-06":
            tranches = data["api_gateway_par_demi_heure"]
            debut = next((i for i, t in enumerate(tranches) if t["debut_local"] == inc["debut_local"]), len(tranches))
            print("  Taux d'erreurs 5xx de l'api-gateway par demi-heure (budget : 0,50 %) :")
            for s in tranches[debut:debut + 4]:
                vitesse = s["taux_5xx"] / (1 - data["slo_api_gateway"]["objectif"])
                print(f"    {s['debut_local']}  {pct(s['taux_5xx']):>8}  sur {s['requetes']} requêtes, vitesse de consommation {vitesse:.1f}".replace(".", ","))
        return 0
    print(f"\nRequêtes par service : {fmt(data['requetes_par_service'])}")
    print(f"Latence P95 hors incident (ms) : {fmt(data['p95_ms_hors_incident'])}")
    tx = data["transactions"]
    print(f"Transactions : {tx['initiees']} initiées, {tx['acceptees']} acceptées ({pct(tx['taux_acceptation'])}), refus : {fmt(tx['refus_par_motif'])}")
    slo = data["slo_api_gateway"]
    print(f"SLO api-gateway {pct(slo['objectif'])} : disponibilité {pct(slo['disponibilite'])}, {slo['erreurs_5xx']} erreurs 5xx pour un budget de {slo['budget_erreurs']} ({pct(slo['budget_consomme'])} du budget consommé)")
    print("\nIncidents de l'historique (heure locale) :")
    for key, inc in data["incidents"].items():
        print(f"  {key}  {inc['debut_local']} → {inc['fin_local']}  {inc['description']}")
    print("\nDétail d'un incident : ./lab.sh attendu INC-01")
    return 0


if __name__ == "__main__":
    import sys

    sys.exit(report(sys.argv[1] if len(sys.argv) > 1 and sys.argv[1] else None))
