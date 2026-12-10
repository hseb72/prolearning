"""Préparation d'Elasticsearch et envoi des journaux du laboratoire.

1. Attend Elasticsearch, puis crée les comptes : mot de passe de kibana_system
   (utilisé par Kibana) et compte « formation » (utilisé par l'apprenant).
2. Crée les modèles d'index de lab-logs et lab-events (types des champs).
3. Lit /data/logs/app.log et /data/logs/events.log au fil de l'eau et les
   envoie par lots (API _bulk). Chaque document a un identifiant tiré de son
   contenu : un envoi rejoué ne crée pas de doublon.
"""

import base64
import hashlib
import json
import os
import time
import urllib.error
import urllib.request

ES = os.environ.get("ES_URL", "http://elasticsearch:9200")
ELASTIC_PASSWORD = os.environ["ELASTIC_PASSWORD"]
KIBANA_PASSWORD = os.environ["KIBANA_PASSWORD"]
LAB_USER = os.environ.get("LAB_USER", "formation")
LAB_PASSWORD = os.environ["LAB_PASSWORD"]
DATA = os.environ.get("LAB_DATA_DIR", "/data")
BATCH = 4000

SOURCES = [("app.log", "lab-logs"), ("events.log", "lab-events")]

KW = {"type": "keyword"}
TEMPLATES = {
    "lab-logs": {
        "@timestamp": {"type": "date"},
        "level": KW,
        "service": KW,
        "environment": KW,
        "trace_id": KW,
        "transaction_id": KW,
        "http_method": KW,
        "route": KW,
        "url_path": KW,
        "status_code": {"type": "integer"},
        "duration_ms": {"type": "float"},
        "message": {"type": "text", "fields": {"keyword": {"type": "keyword", "ignore_above": 256}}},
        "error_type": KW,
        "upstream": KW,
    },
    "lab-events": {
        "@timestamp": {"type": "date"},
        "event_type": KW,
        "transaction_id": KW,
        "service": KW,
        "environment": KW,
        "product": KW,
        "channel": KW,
        "reason": KW,
        "amount_eur": {"type": "scaled_float", "scaling_factor": 100},
    },
}


def log(msg):
    print(f"[ingest-es] {msg}", flush=True)


def call(method, path, body=None, ndjson=False):
    data = None
    if body is not None:
        data = body.encode("utf-8") if isinstance(body, str) else json.dumps(body).encode("utf-8")
    req = urllib.request.Request(ES + path, data=data, method=method)
    token = base64.b64encode(f"elastic:{ELASTIC_PASSWORD}".encode()).decode()
    req.add_header("Authorization", "Basic " + token)
    req.add_header("Content-Type", "application/x-ndjson" if ndjson else "application/json")
    with urllib.request.urlopen(req, timeout=120) as resp:
        return json.loads(resp.read() or b"{}")


def wait_for_elasticsearch():
    while True:
        try:
            health = call("GET", "/_cluster/health?wait_for_status=yellow&timeout=5s")
            if health.get("status") in ("yellow", "green"):
                return
        except (urllib.error.URLError, ConnectionError, TimeoutError, OSError) as err:
            log(f"Elasticsearch pas encore prêt ({err.__class__.__name__}), nouvel essai dans 5 s")
        time.sleep(5)


def setup():
    call("POST", "/_security/user/kibana_system/_password", {"password": KIBANA_PASSWORD})
    call("PUT", f"/_security/user/{LAB_USER}", {"password": LAB_PASSWORD, "roles": ["superuser"], "full_name": "Compte de formation"})
    for name, props in TEMPLATES.items():
        call(
            "PUT",
            f"/_index_template/{name}",
            {
                "index_patterns": [name + "*"],
                "priority": 500,
                "template": {
                    "settings": {"number_of_shards": 1, "number_of_replicas": 0, "refresh_interval": "5s"},
                    "mappings": {"dynamic": False, "properties": props},
                },
            },
        )
    log(f"comptes et modèles d'index prêts (utilisateur : {LAB_USER})")


def load_offsets(path):
    try:
        with open(path, encoding="utf-8") as f:
            return json.load(f)
    except (OSError, ValueError):
        return {}


def ship_forever():
    offsets_path = os.path.join(DATA, "es-offsets.json")
    offsets = load_offsets(offsets_path)
    totals = {index: 0 for _, index in SOURCES}
    last_report = time.time()
    while True:
        idle = True
        for filename, index in SOURCES:
            path = os.path.join(DATA, "logs", filename)
            try:
                size = os.path.getsize(path)
            except OSError:
                continue
            pos = offsets.get(filename, 0)
            if pos > size:  # fichier recréé (réinitialisation)
                pos = 0
            if pos == size:
                continue
            with open(path, "rb") as f:
                f.seek(pos)
                lines = []
                while len(lines) < BATCH:
                    raw = f.readline()
                    if not raw or not raw.endswith(b"\n"):
                        break
                    lines.append(raw)
            if not lines:
                continue
            body = []
            for raw in lines:
                doc_id = hashlib.sha1(raw).hexdigest()[:20]
                body.append(json.dumps({"create": {"_index": index, "_id": doc_id}}))
                body.append(raw.decode("utf-8").rstrip("\n"))
            result = call("POST", "/_bulk?filter_path=errors,items.*.error.type", "\n".join(body) + "\n", ndjson=True)
            if result.get("errors"):
                kinds = {i[k]["error"]["type"] for i in result.get("items", []) for k in i if "error" in i[k]}
                kinds.discard("version_conflict_engine_exception")  # déjà envoyé
                if kinds:
                    log(f"erreurs d'indexation dans {index} : {sorted(kinds)}")
            offsets[filename] = pos + sum(len(raw) for raw in lines)
            totals[index] += len(lines)
            with open(offsets_path + ".tmp", "w", encoding="utf-8") as f:
                json.dump(offsets, f)
            os.replace(offsets_path + ".tmp", offsets_path)
            idle = False
        if time.time() - last_report > 30:
            log("documents envoyés depuis le démarrage : " + ", ".join(f"{k} {v}" for k, v in totals.items()))
            last_report = time.time()
        if idle:
            time.sleep(2)


def main():
    wait_for_elasticsearch()
    while True:
        try:
            setup()
            break
        except urllib.error.HTTPError as err:
            log(f"préparation refusée ({err.code}), nouvel essai dans 5 s : {err.read()[:200]!r}")
            time.sleep(5)
    while True:
        try:
            ship_forever()
        except (urllib.error.URLError, ConnectionError, TimeoutError, OSError) as err:
            log(f"envoi interrompu ({err}), reprise dans 5 s")
            time.sleep(5)


if __name__ == "__main__":
    main()
