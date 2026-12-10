"""Simulation déterministe de la plateforme transactionnelle du laboratoire.

Quatre services (api-gateway, customer-service, contract-service,
payment-service), deux environnements (production, recette), six scénarios
d'incident. La même graine et la même heure d'ancrage donnent exactement les
mêmes données : c'est ce qui rend les corrigés reproductibles.
"""

import math
import random

SERVICES = ["api-gateway", "customer-service", "contract-service", "payment-service"]
BACKENDS = SERVICES[1:]
ENVIRONMENTS = {"production": 1.0, "recette": 0.08}

# Routes servies par chaque service métier : (méthode, route, part du trafic de lecture)
ROUTES = {
    "customer-service": [("GET", "/api/customers/{id}", 0.85), ("PUT", "/api/customers/{id}", 0.15)],
    "contract-service": [("GET", "/api/contracts/{id}", 0.9), ("POST", "/api/contracts", 0.0)],
    "payment-service": [("GET", "/api/payments/{id}", 0.9), ("POST", "/api/payments", 0.0)],
}
# Requêtes de lecture par seconde en production, au pic de la journée
READ_RATE = {"customer-service": 1.1, "contract-service": 0.55, "payment-service": 0.35}
TX_RATE = 0.16  # transactions (souscriptions) par seconde en production, au pic
MEDIAN_MS = {"customer-service": 38.0, "contract-service": 75.0, "payment-service": 140.0}
GATEWAY_OVERHEAD_MS = 6.0
GATEWAY_TIMEOUT_MS = 3000.0
DB_POOL_MAX = 50
HISTOGRAM_BUCKETS = [0.025, 0.05, 0.1, 0.25, 0.5, 1.0, 2.5, 5.0]
PRODUCTS = [("auto", 620.0), ("habitation", 340.0), ("sante", 910.0), ("prevoyance", 480.0)]
CHANNELS = [("web", 0.55), ("mobile", 0.3), ("agence", 0.15)]

SCENARIOS = {
    "NORMAL": "Conditions nominales",
    "INC-01": "Hausse des erreurs HTTP 500 sur payment-service",
    "INC-02": "Augmentation de la latence P95 de contract-service",
    "INC-03": "Saturation des connexions à la base de customer-service",
    "INC-04": "Dégradation du taux de transactions acceptées (refus métier)",
    "INC-05": "Indisponibilité de contract-service",
    "INC-06": "Dégradation progressive du SLA (api-gateway)",
}

# Incidents rejoués dans l'historique : (scénario, début, fin), en secondes
# avant l'ancrage (le démarrage du laboratoire, arrondi à l'heure).
HISTORY_INCIDENTS = [
    ("INC-01", -20 * 3600, -20 * 3600 + 30 * 60),
    ("INC-02", -16 * 3600, -15 * 3600),
    ("INC-03", -12 * 3600, -11 * 3600 - 15 * 60),
    ("INC-04", -8 * 3600, -6 * 3600),
    ("INC-05", -4 * 3600, -4 * 3600 + 15 * 60),
    ("INC-06", -2 * 3600 - 30 * 60, -30 * 60),
]
INC06_RAMP_SECONDS = 30 * 60  # en direct, montée en charge de la dégradation

CLIENT_ERRORS = [
    (400, "Request validation failed: missing field", "ValidationError"),
    (404, "Resource not found", "NotFound"),
    (409, "Version conflict on update", "Conflict"),
]


def daily_factor(local_hour):
    """Charge relative selon l'heure locale : creux la nuit, pics à 11 h et 15 h."""
    h = local_hour
    base = 0.12 + 0.88 * math.exp(-((h - 11.0) ** 2) / 8.0)
    afternoon = 0.75 * math.exp(-((h - 15.0) ** 2) / 6.0)
    return min(1.0, max(0.08, base + afternoon))


class Incident:
    """État d'un scénario : son identifiant et sa progression (0 à 1)."""

    def __init__(self, name="NORMAL", progress=1.0):
        self.name = name
        self.progress = progress

    def __eq__(self, other):
        return self.name == other


class Simulator:
    def __init__(self, seed, tz_offset_hours=1.0):
        self.rng = random.Random(seed)
        self.tz_offset = tz_offset_hours
        self.seq = 0
        self.counters = {}  # (nom, étiquettes triées) -> valeur
        self.hist = {}  # (service, env) -> [comptes par seau..., somme, compte]
        self.db_in_use = {(s, e): 10.0 for s in BACKENDS for e in ENVIRONMENTS}
        self.memory = {(s, e): 300e6 for s in SERVICES for e in ENVIRONMENTS}
        self.cpu = {(s, e): 0.2 for s in SERVICES for e in ENVIRONMENTS}

    # ---- outils -------------------------------------------------------------
    def poisson(self, lam):
        if lam <= 0:
            return 0
        if lam > 30:
            return max(0, int(round(self.rng.gauss(lam, math.sqrt(lam)))))
        limit, k, p = math.exp(-lam), 0, 1.0
        while True:
            p *= self.rng.random()
            if p <= limit:
                return k
            k += 1

    def new_id(self, prefix, width=12):
        self.seq += 1
        return prefix + format(self.rng.getrandbits(48), "012x")[:width]

    def inc(self, name, labels, value=1.0):
        key = (name, tuple(sorted(labels.items())))
        self.counters[key] = self.counters.get(key, 0.0) + value

    def observe(self, service, env, seconds):
        key = (service, env)
        h = self.hist.get(key)
        if h is None:
            h = self.hist[key] = [0] * len(HISTOGRAM_BUCKETS) + [0.0, 0]
        for i, b in enumerate(HISTOGRAM_BUCKETS):
            if seconds <= b:
                h[i] += 1
        h[-2] += seconds
        h[-1] += 1

    # ---- une requête --------------------------------------------------------
    def request(self, ts, env, service, method, route, incident, tx_id=None):
        """Simule une requête passée par la passerelle ; renvoie (statut, lignes de journal)."""
        rng = self.rng
        trace_id = format(rng.getrandbits(64), "016x") + format(rng.getrandbits(64), "016x")
        path = route.replace("{id}", str(rng.randint(10000, 99999)))
        median = MEDIAN_MS[service]
        status, level, message, error_type = 200 if method != "POST" else 201, "info", "Request completed", None
        down = incident == "INC-05" and service == "contract-service"

        # Effets des scénarios sur la durée et les erreurs
        if incident == "INC-02" and service == "contract-service":
            median *= 1.0 + 5.0 * incident.progress
        if incident == "INC-03" and service == "customer-service":
            median *= 2.5
        duration = median * math.exp(rng.gauss(0.0, 0.55))

        r = rng.random()
        p500 = 0.003
        if incident == "INC-01" and service == "payment-service":
            p500 = 0.25
        if r < p500:
            status, level, error_type = 500, "error", "UnhandledException"
            message = (
                "Unhandled exception while processing payment: NullPointerException in CardAuthorizer"
                if service == "payment-service"
                else "Unhandled exception: unexpected null value"
            )
        elif incident == "INC-03" and service == "customer-service" and r < 0.18:
            status, level, error_type = 503, "error", "DbPoolExhausted"
            message = f"Database connection pool exhausted ({DB_POOL_MAX}/{DB_POOL_MAX} in use), request rejected after 2000 ms"
            duration = 2000.0 + rng.uniform(0, 60)
        elif r > 0.987:
            status, message, error_type = rng.choice(CLIENT_ERRORS)
            level = "warn"

        backend_line = None
        if not down:
            backend_line = {
                "@timestamp": ts,
                "level": level,
                "service": service,
                "environment": env,
                "trace_id": trace_id,
                "transaction_id": tx_id,
                "http_method": method,
                "route": route,
                "url_path": path,
                "status_code": status,
                "duration_ms": round(duration, 1),
                "message": message,
                "error_type": error_type,
            }

        # La passerelle : relaie le statut, ou produit le sien
        gw_status, gw_level, gw_message, gw_error = status, level, "Upstream response relayed", error_type
        gw_duration = duration + GATEWAY_OVERHEAD_MS * math.exp(rng.gauss(0, 0.3))
        if down:
            gw_status, gw_level, gw_error = 502, "error", "UpstreamUnavailable"
            gw_message = "Upstream contract-service unavailable: connection refused"
            gw_duration = 3.0 + rng.uniform(0, 4)
        elif gw_duration > GATEWAY_TIMEOUT_MS:
            gw_status, gw_level, gw_error = 504, "error", "UpstreamTimeout"
            gw_message = f"Upstream {service} timed out after {int(GATEWAY_TIMEOUT_MS)} ms"
            gw_duration = GATEWAY_TIMEOUT_MS + rng.uniform(0, 15)
        elif incident == "INC-06" and rng.random() < 0.003 + 0.04 * incident.progress:
            gw_status, gw_level, gw_error = 502, "error", "UpstreamReset"
            gw_message = f"Upstream {service} connection reset by peer"
        if gw_status != status and backend_line is not None and gw_status == 504:
            gw_level = "error"

        gw_line = {
            "@timestamp": ts,
            "level": gw_level,
            "service": "api-gateway",
            "environment": env,
            "trace_id": trace_id,
            "transaction_id": tx_id,
            "http_method": method,
            "route": route,
            "url_path": path,
            "status_code": gw_status,
            "duration_ms": round(gw_duration, 1),
            "message": gw_message,
            "error_type": gw_error,
            "upstream": service,
        }

        # Métriques
        if backend_line is not None:
            self.inc("lab_http_requests_total", {"service": service, "environment": env, "method": method, "route": route, "status": str(status)})
            self.observe(service, env, duration / 1000.0)
        self.inc("lab_http_requests_total", {"service": "api-gateway", "environment": env, "method": method, "route": route, "status": str(gw_status)})
        self.observe("api-gateway", env, gw_duration / 1000.0)

        lines = [gw_line] if backend_line is None else [backend_line, gw_line]
        return gw_status, lines

    # ---- une seconde de simulation -------------------------------------------
    def second(self, epoch, ts, incident):
        """Simule une seconde ; renvoie (journaux, événements métier)."""
        rng = self.rng
        local_hour = ((epoch / 3600.0) + self.tz_offset) % 24
        load = daily_factor(local_hour)
        logs, events = [], []

        for env, weight in ENVIRONMENTS.items():
            # Lectures
            for service in BACKENDS:
                for method, route, share in ROUTES[service]:
                    if share <= 0:
                        continue
                    for _ in range(self.poisson(READ_RATE[service] * share * load * weight)):
                        _, lines = self.request(ts, env, service, method, route, incident)
                        logs.extend(lines)
            # Transactions de souscription
            for _ in range(self.poisson(TX_RATE * load * weight)):
                logs_tx, events_tx = self.transaction(ts, env, incident)
                logs.extend(logs_tx)
                events.extend(events_tx)
            self.resources(env, load, incident)
        return logs, events

    def transaction(self, ts, env, incident):
        rng = self.rng
        tx = "TX-" + format(rng.getrandbits(40), "010X")
        product, base_amount = rng.choice(PRODUCTS)
        r, channel = rng.random(), CHANNELS[-1][0]
        acc = 0.0
        for name, share in CHANNELS:
            acc += share
            if r < acc:
                channel = name
                break
        amount = round(base_amount * math.exp(rng.gauss(0, 0.25)), 2)
        common = {"@timestamp": ts, "transaction_id": tx, "environment": env, "product": product, "channel": channel}
        events = [dict(common, event_type="transaction_initiee", service="api-gateway")]
        logs = []

        def refuse(reason, service):
            events.append(dict(common, event_type="transaction_refusee", service=service, reason=reason))
            self.inc("lab_business_transactions_total", {"environment": env, "outcome": "refusee", "reason": reason})

        status, lines = self.request(ts, env, "contract-service", "POST", "/api/contracts", incident, tx)
        logs.extend(lines)
        if status >= 500:
            refuse("erreur_technique", "contract-service")
            return logs, events
        if status >= 400:
            refuse("donnees_invalides", "contract-service")
            return logs, events
        events.append(dict(common, event_type="contrat_cree", service="contract-service", amount_eur=amount))

        p_risk = 0.06
        if incident == "INC-04":
            p_risk = 0.06 + 0.30 * incident.progress
        if rng.random() < p_risk:
            refuse("score_risque_eleve", "contract-service")
            return logs, events

        status, lines = self.request(ts, env, "payment-service", "POST", "/api/payments", incident, tx)
        logs.extend(lines)
        if status >= 500:
            refuse("erreur_technique", "payment-service")
            return logs, events
        if status >= 400 or rng.random() < 0.025:
            refuse("paiement_refuse", "payment-service")
            return logs, events
        events.append(dict(common, event_type="paiement_effectue", service="payment-service", amount_eur=amount))
        events.append(dict(common, event_type="transaction_acceptee", service="api-gateway", amount_eur=amount))
        self.inc("lab_business_transactions_total", {"environment": env, "outcome": "acceptee", "reason": "aucune"})
        self.inc("lab_business_amount_eur_total", {"environment": env, "product": product}, amount)
        return logs, events

    def resources(self, env, load, incident):
        rng = self.rng
        for service in SERVICES:
            key = (service, env)
            target_cpu = 0.08 + 0.45 * load * (1.0 if env == "production" else 0.15)
            if incident == "INC-02" and service == "contract-service":
                target_cpu = min(0.97, target_cpu + 0.4 * incident.progress)
            self.cpu[key] += (target_cpu - self.cpu[key]) * 0.05 + rng.gauss(0, 0.005)
            self.cpu[key] = min(1.0, max(0.01, self.cpu[key]))
            mem = self.memory[key] + rng.uniform(0, 9000) * (1 + load)
            if mem > 520e6:  # le ramasse-miettes libère de la mémoire
                mem = 290e6
            self.memory[key] = mem
            if service in BACKENDS:
                target = 6 + 22 * load * (1.0 if env == "production" else 0.2)
                if incident == "INC-03" and service == "customer-service":
                    target = DB_POOL_MAX
                if incident == "INC-02" and service == "contract-service":
                    target = min(DB_POOL_MAX - 6, target * (1 + incident.progress))
                cur = self.db_in_use[key] + (target - self.db_in_use[key]) * 0.08 + rng.gauss(0, 0.6)
                self.db_in_use[key] = min(DB_POOL_MAX, max(1, cur))

    # ---- métriques au format Prometheus ---------------------------------------
    def metric_families(self, service, env_filter=None):
        """Séries d'un service : {(nom, type): (aide, [(étiquettes, valeur)])}."""
        fams = {}

        def add(name, mtype, help_text, labels, value):
            fam = fams.setdefault((name, mtype), (help_text, []))
            fam[1].append((labels, value))

        for (name, labels), value in sorted(self.counters.items()):
            lab = dict(labels)
            if name == "lab_http_requests_total":
                if lab.pop("service") != service:
                    continue
                add(name, "counter", "Requêtes HTTP traitées", lab, value)
            elif service == "api-gateway":
                help_text = "Transactions de souscription terminées" if "transactions" in name else "Montant encaissé, en euros"
                add(name, "counter", help_text, lab, value)
        for (svc, env), h in sorted(self.hist.items()):
            if svc != service:
                continue
            base = "lab_http_request_duration_seconds"
            for i, b in enumerate(HISTOGRAM_BUCKETS):
                add(base, "histogram", "Durée des requêtes HTTP", {"environment": env, "le": repr(b)}, h[i])
            add(base, "histogram", "Durée des requêtes HTTP", {"environment": env, "le": "+Inf"}, h[-1])
            add(base, "histogram:sum", "", {"environment": env}, h[-2])
            add(base, "histogram:count", "", {"environment": env}, h[-1])
        for env in ENVIRONMENTS:
            add("lab_process_cpu_usage_ratio", "gauge", "Part de CPU utilisée (0 à 1)", {"environment": env}, round(self.cpu[(service, env)], 4))
            add("lab_process_resident_memory_bytes", "gauge", "Mémoire résidente", {"environment": env}, round(self.memory[(service, env)]))
            if service in BACKENDS:
                add("lab_db_connections_in_use", "gauge", "Connexions à la base en cours d'utilisation", {"environment": env}, round(self.db_in_use[(service, env)]))
                add("lab_db_connections_max", "gauge", "Taille du pool de connexions", {"environment": env}, DB_POOL_MAX)
        return fams


def incident_at(offset_seconds):
    """Scénario actif à un instant de l'historique (secondes avant l'ancrage)."""
    for name, start, end in HISTORY_INCIDENTS:
        if start <= offset_seconds < end:
            progress = 1.0
            if name == "INC-06":
                progress = (offset_seconds - start) / float(end - start)
            elif name in ("INC-02", "INC-04"):
                progress = min(1.0, (offset_seconds - start) / 300.0)
            return Incident(name, progress)
    return Incident()
