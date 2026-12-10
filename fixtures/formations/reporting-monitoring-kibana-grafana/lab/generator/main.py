"""Générateur du laboratoire : historique de 24 heures, puis production en direct.

- Journaux applicatifs : /data/logs/app.log (une ligne JSON par requête et par service)
- Événements métier : /data/logs/events.log
- Métriques : http://generator:8000/metrics/<service> (lues par Prometheus)
- Historique des métriques : /data/prometheus/history.om (chargé par promtool)
- Résultats attendus : /data/attendu.json, et GET /attendu
- Scénarios : GET /scenario, POST /scenario/<INC-0x|NORMAL>
- Notifications reçues (Grafana) : POST /notifications, GET /notifications
"""

import datetime as dt
import json
import os
import sys
import threading
import time
from http.server import BaseHTTPRequestHandler, ThreadingHTTPServer

sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import simulation as sim  # noqa: E402
from expected import Expected  # noqa: E402

DATA = os.environ.get("LAB_DATA_DIR", "/data")
SEED = int(os.environ.get("LAB_SEED", "20261210"))
UTC_OFFSET = float(os.environ.get("LAB_UTC_OFFSET", "1"))
HISTORY_HOURS = int(os.environ.get("LAB_HISTORY_HOURS", "24"))
STEP = 30  # pas des métriques de l'historique, en secondes
INSTANCE_JOB = "lab"

LOCK = threading.Lock()
STATE = {"scenario": "NORMAL", "since": time.time(), "notifications": []}


def iso(epoch):
    return dt.datetime.fromtimestamp(epoch, dt.timezone.utc).isoformat(timespec="milliseconds").replace("+00:00", "Z")


def log(msg):
    print(f"[generator] {msg}", flush=True)


def labels_text(labels):
    return ",".join(f'{k}="{v}"' for k, v in sorted(labels.items()))


class History:
    """Accumule les métriques de l'historique, regroupées par famille et par série."""

    def __init__(self):
        self.families = {}  # nom -> (type, aide, {clé de série: [lignes]})

    def snapshot(self, simulator, epoch, incident):
        for service in sim.SERVICES:
            target = {"job": INSTANCE_JOB, "instance": service, "service": service}
            up = 0 if (incident == "INC-05" and service == "contract-service") else 1
            self.add("up", "gauge", "Cible joignable", dict(target), None, up, epoch)
            if not up:
                continue
            for (name, mtype), (help_text, samples) in simulator.metric_families(service).items():
                for labels, value in samples:
                    full = dict(labels, **target)
                    if mtype.startswith("histogram"):
                        suffix = {"histogram": "_bucket", "histogram:sum": "_sum", "histogram:count": "_count"}[mtype]
                        series = {k: v for k, v in full.items() if k != "le"}
                        self.add(name, "histogram", "Durée des requêtes HTTP", series, (suffix, full), value, epoch)
                    elif mtype == "counter":
                        self.add(name[: -len("_total")], "counter", help_text, full, ("_total", full), value, epoch)
                    else:
                        self.add(name, mtype, help_text, full, None, value, epoch)

    def add(self, family, mtype, help_text, series_labels, sample, value, epoch):
        fam = self.families.setdefault(family, (mtype, help_text, {}))
        key = labels_text(series_labels)
        points = fam[2].setdefault(key, {})
        suffix, labels = sample if sample else ("", series_labels)
        if isinstance(value, float):
            value = round(value, 3)
        points.setdefault(epoch, []).append(f"{family}{suffix}{{{labels_text(labels)}}} {value} {epoch}")

    def write(self, path):
        tmp = path + ".tmp"
        with open(tmp, "w", encoding="utf-8") as out:
            for family, (mtype, help_text, series) in sorted(self.families.items()):
                out.write(f"# TYPE {family} {mtype}\n")
                if help_text:
                    out.write(f"# HELP {family} {help_text}\n")
                for key in sorted(series):
                    for epoch in sorted(series[key]):
                        lines = series[key][epoch]
                        if mtype == "histogram":  # seaux, puis _count et _sum
                            lines = sorted(lines, key=lambda s: (0 if "_bucket" in s else 1 if "_count" in s else 2))
                        out.write("\n".join(lines) + "\n")
            out.write("# EOF\n")
        os.replace(tmp, path)


def generate_history(simulator, anchor, app, events):
    log(f"génération de l'historique : {HISTORY_HOURS} h jusqu'à {iso(anchor)}")
    history, expected = History(), Expected(anchor, UTC_OFFSET)
    start = anchor - HISTORY_HOURS * 3600
    n_logs = n_events = 0
    for epoch in range(start, anchor):
        incident = sim.incident_at(epoch - anchor)
        ts = iso(epoch + simulator.rng.random() * 0.999)
        logs, evts = simulator.second(epoch, ts, incident)
        for line in logs:
            app.write(json.dumps(line, ensure_ascii=False) + "\n")
            expected.log(epoch, line)
        for line in evts:
            events.write(json.dumps(line, ensure_ascii=False) + "\n")
            expected.event(epoch, line)
        n_logs += len(logs)
        n_events += len(evts)
        if epoch % STEP == 0:
            history.snapshot(simulator, epoch, incident)
    history.write(os.path.join(DATA, "prometheus", "history.om"))
    expected.write(os.path.join(DATA, "attendu.json"))
    log(f"historique écrit : {n_logs} lignes de journal, {n_events} événements métier")


def current_incident():
    name, since = STATE["scenario"], STATE["since"]
    progress = 1.0
    elapsed = time.time() - since
    if name == "INC-06":
        progress = min(1.0, elapsed / sim.INC06_RAMP_SECONDS)
    elif name in ("INC-02", "INC-04"):
        progress = min(1.0, elapsed / 120.0)
    return sim.Incident(name, progress)


def live_loop(simulator, app, events, start):
    epoch = start
    while True:
        now = time.time()
        if epoch > now:
            time.sleep(min(1.0, epoch - now))
            continue
        with LOCK:
            incident = current_incident()
            logs, evts = simulator.second(epoch, iso(epoch + simulator.rng.random() * 0.999), incident)
        for line in logs:
            app.write(json.dumps(line, ensure_ascii=False) + "\n")
        for line in evts:
            events.write(json.dumps(line, ensure_ascii=False) + "\n")
        app.flush()
        events.flush()
        epoch += 1
        if now - epoch > 300:  # laboratoire en pause trop longtemps : on reprend à maintenant
            epoch = int(now)


def exposition(simulator, service):
    out = []
    for (name, mtype), (help_text, samples) in simulator.metric_families(service).items():
        if mtype in ("histogram:sum", "histogram:count"):
            suffix = "_sum" if mtype.endswith("sum") else "_count"
            out.extend(f"{name}{suffix}{{{labels_text(lab)}}} {round(val, 3)}" for lab, val in samples)
            continue
        out.append(f"# HELP {name} {help_text}")
        out.append(f"# TYPE {name} {mtype}")
        suffix = "_bucket" if mtype == "histogram" else ""
        out.extend(f"{name}{suffix}{{{labels_text(lab)}}} {round(val, 3) if isinstance(val, float) else val}" for lab, val in samples)
    return "\n".join(out) + "\n"


def make_handler(simulator):
    class Handler(BaseHTTPRequestHandler):
        def log_message(self, *args):
            pass

        def send(self, code, body, ctype="text/plain; charset=utf-8"):
            data = body.encode("utf-8")
            self.send_response(code)
            self.send_header("Content-Type", ctype)
            self.send_header("Content-Length", str(len(data)))
            self.end_headers()
            self.wfile.write(data)

        def do_GET(self):
            parts = [p for p in self.path.split("?")[0].split("/") if p]
            if parts[:1] == ["metrics"] and len(parts) == 2 and parts[1] in sim.SERVICES:
                if STATE["scenario"] == "INC-05" and parts[1] == "contract-service":
                    return self.send(503, "contract-service indisponible\n")
                with LOCK:
                    body = exposition(simulator, parts[1])
                return self.send(200, body, "text/plain; version=0.0.4; charset=utf-8")
            if parts == ["health"]:
                ready = os.path.exists(os.path.join(DATA, "history.done"))
                return self.send(200 if ready else 503, "ok\n" if ready else "historique en cours\n")
            if parts == ["scenario"]:
                return self.send(200, json.dumps({"scenario": STATE["scenario"], "depuis": iso(STATE["since"]), "description": sim.SCENARIOS[STATE["scenario"]]}, ensure_ascii=False) + "\n", "application/json")
            if parts == ["attendu"]:
                try:
                    with open(os.path.join(DATA, "attendu.json"), encoding="utf-8") as f:
                        return self.send(200, f.read(), "application/json")
                except OSError:
                    return self.send(503, "{}\n", "application/json")
            if parts == ["notifications"]:
                return self.send(200, json.dumps(STATE["notifications"][-50:], ensure_ascii=False, indent=1) + "\n", "application/json")
            return self.send(404, "introuvable\n")

        def do_POST(self):
            parts = [p for p in self.path.split("?")[0].split("/") if p]
            length = int(self.headers.get("Content-Length") or 0)
            body = self.rfile.read(length) if length else b""
            if parts[:1] == ["scenario"] and len(parts) == 2:
                name = parts[1].upper()
                if name not in sim.SCENARIOS:
                    return self.send(400, f"scénario inconnu : {name}\n")
                with LOCK:
                    STATE["scenario"], STATE["since"] = name, time.time()
                    with open(os.path.join(DATA, "scenario.json"), "w", encoding="utf-8") as f:
                        json.dump({"scenario": name, "since": STATE["since"]}, f)
                log(f"scénario actif : {name}")
                return self.send(200, f"{name} : {sim.SCENARIOS[name]}\n")
            if parts == ["notifications"]:
                try:
                    payload = json.loads(body or b"{}")
                except ValueError:
                    payload = {"brut": body.decode("utf-8", "replace")}
                alerts = payload.get("alerts") or []
                entry = {
                    "recue": iso(time.time()),
                    "statut": payload.get("status"),
                    "alertes": [
                        {"nom": a.get("labels", {}).get("alertname"), "statut": a.get("status"), "etiquettes": a.get("labels"), "resume": a.get("annotations", {}).get("summary")}
                        for a in alerts
                    ],
                }
                STATE["notifications"].append(entry)
                log(f"notification reçue : {entry['statut']} {[a['nom'] for a in entry['alertes']]}")
                return self.send(200, "ok\n")
            return self.send(404, "introuvable\n")

    return Handler


def main():
    os.makedirs(os.path.join(DATA, "logs"), exist_ok=True)
    os.makedirs(os.path.join(DATA, "prometheus"), exist_ok=True)
    anchor_file = os.path.join(DATA, "anchor.json")
    simulator = sim.Simulator(SEED, UTC_OFFSET)
    app = open(os.path.join(DATA, "logs", "app.log"), "a", encoding="utf-8")
    events = open(os.path.join(DATA, "logs", "events.log"), "a", encoding="utf-8")

    if not os.path.exists(os.path.join(DATA, "history.done")):
        anchor = int(time.time()) // 60 * 60
        app.truncate(0)
        events.truncate(0)
        generate_history(simulator, anchor, app, events)
        app.flush()
        events.flush()
        with open(anchor_file, "w", encoding="utf-8") as f:
            json.dump({"ancrage": iso(anchor), "graine": SEED}, f)
        open(os.path.join(DATA, "history.done"), "w").close()
    else:
        log("historique déjà présent : reprise de la production en direct")
        simulator.rng.seed(SEED + int(time.time()))
        try:  # le scénario actif survit à un redémarrage
            with open(os.path.join(DATA, "scenario.json"), encoding="utf-8") as f:
                saved = json.load(f)
            STATE["scenario"], STATE["since"] = saved["scenario"], saved["since"]
            log(f"scénario actif : {saved['scenario']}")
        except (OSError, ValueError, KeyError):
            pass

    server = ThreadingHTTPServer(("0.0.0.0", 8000), make_handler(simulator))
    threading.Thread(target=server.serve_forever, daemon=True).start()
    log("en écoute sur le port 8000")
    live_loop(simulator, app, events, int(time.time()))


if __name__ == "__main__":
    main()
