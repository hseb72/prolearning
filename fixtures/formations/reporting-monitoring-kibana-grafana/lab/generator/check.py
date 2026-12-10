"""Contrôle de santé du laboratoire (./lab.sh verifier) : chaque composant
répond-il, et les données de l'historique sont-elles arrivées ?"""

import base64
import json
import os
import time
import urllib.parse
import urllib.request

DATA = os.environ.get("LAB_DATA_DIR", "/data")
ELASTIC_PASSWORD = os.environ.get("ELASTIC_PASSWORD", "")
ok_count = ko_count = 0


def get(url, auth=None, timeout=10):
    req = urllib.request.Request(url)
    if auth:
        req.add_header("Authorization", "Basic " + base64.b64encode(auth.encode()).decode())
    with urllib.request.urlopen(req, timeout=timeout) as resp:
        return json.loads(resp.read() or b"{}")


def line(ok, label, detail):
    global ok_count, ko_count
    mark = "OK " if ok else "!! "
    ok_count += ok
    ko_count += not ok
    print(f"  {mark} {label:<16} {detail}")


def count_lines(name):
    with open(os.path.join(DATA, "logs", name), "rb") as f:
        return sum(1 for _ in f)


def absent(err):
    if "refused" in str(err):
        return "en cours de démarrage, réessayez dans une minute"
    return "non démarré" if "Name" in str(err) or "resolve" in str(err) or "nodename" in str(err) else f"injoignable ({err})"


def main():
    print("Laboratoire Reporting & Monitoring : vérification\n")
    print("Socle")
    with open(os.path.join(DATA, "anchor.json"), encoding="utf-8") as f:
        anchor = json.load(f)
    scen = get("http://localhost:8000/scenario")
    logs, events = count_lines("app.log"), count_lines("events.log")
    line(True, "générateur", f"historique jusqu'au {anchor['ancrage']}, scénario {scen['scenario']} ; {logs} lignes de journal, {events} événements")

    print("\nBranche Kibana")
    try:
        auth = f"elastic:{ELASTIC_PASSWORD}"
        n_logs = get("http://elasticsearch:9200/lab-logs/_count", auth)["count"]
        n_events = get("http://elasticsearch:9200/lab-events/_count", auth)["count"]
        done = n_logs >= logs * 0.98 and n_events >= events * 0.98
        line(True, "elasticsearch", "joignable")
        line(done, "indexation", f"lab-logs {n_logs}/{logs}, lab-events {n_events}/{events}" + ("" if done else " (en cours, patientez)"))
    except Exception as err:  # noqa: BLE001
        line(False, "elasticsearch", absent(err))
    try:
        status = get("http://kibana:5601/api/status", f"elastic:{ELASTIC_PASSWORD}")
        level = status["status"]["overall"]["level"]
        line(level == "available", "kibana", f"état {level}, http://localhost:5601")
    except Exception as err:  # noqa: BLE001
        line(False, "kibana", absent(err))

    print("\nBranche Grafana")
    try:
        q = urllib.parse.quote('count(up{job="lab"} == 1)')
        up = get(f"http://prometheus:9090/api/v1/query?query={q}")["data"]["result"]
        targets = int(float(up[0]["value"][1])) if up else 0
        line(targets == 4, "prometheus", f"{targets}/4 cibles joignables")
        q = urllib.parse.quote('up{job="lab",service="api-gateway"}')
        past = get(f"http://prometheus:9090/api/v1/query?query={q}&time={time.time() - 23 * 3600}")["data"]["result"]
        line(bool(past), "historique", "métriques des 24 dernières heures présentes" if past else "historique absent (voir docker compose logs prometheus-backfill)")
    except Exception as err:  # noqa: BLE001
        line(False, "prometheus", absent(err))
    try:
        q = urllib.parse.quote('sum(count_over_time({job="lab-app"}[25h]))')
        res = get(f"http://loki:3100/loki/api/v1/query?query={q}&time={int(time.time())}", timeout=30)["data"]["result"]
        n = int(float(res[0]["value"][1])) if res else 0
        done = n >= logs * 0.98
        line(done, "loki", f"{n}/{logs} lignes de journal reçues" + ("" if done else " (en cours, patientez)"))
    except Exception as err:  # noqa: BLE001
        line(False, "loki", absent(err))
    try:
        health = get("http://grafana:3000/api/health")
        line(health.get("database") == "ok", "grafana", f"version {health.get('version')}, http://localhost:3000")
    except Exception as err:  # noqa: BLE001
        line(False, "grafana", absent(err))

    print(f"\n{ok_count} contrôle(s) réussi(s), {ko_count} en attente ou en échec.")
    print("Une seule branche tourne à la fois : les composants de l'autre apparaissent « non démarré ».")


if __name__ == "__main__":
    main()
