#!/usr/bin/env bash
# Pilotage du laboratoire « Reporting & Monitoring ».
# Linux, macOS, ou Windows dans un terminal WSL2 (Docker Desktop).
set -euo pipefail
cd "$(dirname "$0")"

PROFILS=(--profile kibana --profile grafana)

aide() {
  cat <<'TXT'
Usage : ./lab.sh <commande>

  installer                 Vérifie les prérequis et crée le fichier .env
  demarrer kibana|grafana   Démarre une branche (et arrête l'autre)
  arreter                   Arrête le laboratoire (les données sont gardées)
  etat                      Liste les conteneurs et leur santé
  verifier                  Contrôle que les données arrivent bien partout
  scenario <NOM>            Active un incident : INC-01 à INC-06, ou NORMAL
  attendu [INC-0x]          Affiche les résultats attendus de l'historique
  notifications             Affiche les notifications d'alerte reçues de Grafana
  reinitialiser grafana     Efface tableaux de bord et alertes de Grafana
  reinitialiser kibana      Efface Elasticsearch et Kibana, puis réindexe
  reinitialiser tout        Repart de zéro : nouvel historique de 24 heures
TXT
}

valeur() { # valeur <NOM> : la valeur d'un réglage de .env
  sed -n "s/^$1=//p" .env | tail -n 1
}

exiger_env() {
  [ -f .env ] || { echo "Fichier .env absent : lancez d'abord ./lab.sh installer" >&2; exit 1; }
}

installer() {
  command -v docker >/dev/null || { echo "Docker est introuvable. Installez Docker Desktop ou Docker Engine." >&2; exit 1; }
  docker compose version >/dev/null 2>&1 || { echo "Docker Compose V2 est introuvable (commande « docker compose »)." >&2; exit 1; }
  docker info >/dev/null 2>&1 || { echo "Le moteur Docker ne répond pas : est-il démarré ?" >&2; exit 1; }
  local mem
  mem=$(docker info --format '{{.MemTotal}}' 2>/dev/null || echo 0)
  if [ "${mem:-0}" -lt 7000000000 ]; then
    echo "Attention : Docker dispose de moins de 8 Go de mémoire ($((mem / 1000000)) Mo). La branche Kibana risque d'être lente."
  fi
  [ -f .env ] || { cp .env.example .env; echo "Fichier .env créé à partir de .env.example."; }
  echo "Téléchargement des images (versions figées, voir versions.lock.yml)…"
  docker compose "${PROFILS[@]}" pull --quiet
  echo "Prérequis vérifiés. Suite : ./lab.sh demarrer kibana   ou   ./lab.sh demarrer grafana"
}

attendre() { # attendre <service> <libellé>
  local i
  for i in $(seq 1 120); do
    if [ "$(docker inspect -f '{{.State.Health.Status}}' "$(docker compose ps -q "$1")" 2>/dev/null)" = "healthy" ]; then
      return 0
    fi
    [ $((i % 6)) -eq 0 ] && echo "  … $2 démarre encore"
    sleep 5
  done
  echo "$2 n'est pas prêt après 10 minutes : ./lab.sh etat, puis docker compose logs $1" >&2
  return 1
}

demarrer() {
  exiger_env
  case "${1:-}" in
    kibana)
      docker compose --profile grafana stop prometheus loki alloy grafana >/dev/null 2>&1 || true
      docker compose --profile kibana up -d
      echo "Préparation de l'historique de 24 heures (une à deux minutes au premier démarrage)…"
      attendre generator "Le générateur"
      attendre kibana "Kibana"
      echo
      echo "Kibana        : http://localhost:5601  (identifiant : $(valeur LAB_USER), mot de passe : $(valeur LAB_PASSWORD))"
      echo "Elasticsearch : http://localhost:9200"
      echo "L'historique est indexé en arrière-plan : ./lab.sh verifier pour suivre."
      ;;
    grafana)
      docker compose --profile kibana stop kibana ingest-es elasticsearch >/dev/null 2>&1 || true
      docker compose --profile grafana up -d
      echo "Préparation de l'historique de 24 heures (une à deux minutes au premier démarrage)…"
      attendre generator "Le générateur"
      echo
      echo "Grafana    : http://localhost:3000  (identifiant : $(valeur LAB_USER), mot de passe : $(valeur LAB_PASSWORD))"
      echo "Prometheus : http://localhost:9090"
      echo "Loki       : http://localhost:3100/ready"
      echo "Les journaux de l'historique arrivent dans Loki en arrière-plan : ./lab.sh verifier pour suivre."
      ;;
    *) echo "Précisez la branche : ./lab.sh demarrer kibana   ou   ./lab.sh demarrer grafana" >&2; exit 1 ;;
  esac
}

dans_generateur() {
  docker compose exec -T generator python -B /lab/generator/"$@"
}

case "${1:-aide}" in
  installer) installer ;;
  demarrer) demarrer "${2:-}" ;;
  arreter) docker compose "${PROFILS[@]}" stop ;;
  etat) docker compose "${PROFILS[@]}" ps --format 'table {{.Service}}\t{{.Status}}\t{{.Ports}}' ;;
  verifier) exiger_env; dans_generateur check.py ;;
  scenario)
    [ -n "${2:-}" ] || { echo "Précisez le scénario : INC-01 … INC-06, ou NORMAL" >&2; exit 1; }
    docker compose exec -T generator python -c "import sys, urllib.request
try:
    print(urllib.request.urlopen(urllib.request.Request('http://localhost:8000/scenario/' + sys.argv[1], method='POST')).read().decode(), end='')
except urllib.error.HTTPError as e:
    print(e.read().decode(), end=''); sys.exit(1)" "$2"
    ;;
  attendu) dans_generateur expected.py "${2:-}" ;;
  notifications) docker compose exec -T generator python -c "import urllib.request; print(urllib.request.urlopen('http://localhost:8000/notifications').read().decode())" ;;
  reinitialiser)
    case "${2:-}" in
      grafana)
        docker compose --profile grafana rm -sf grafana
        docker volume rm -f reporting-monitoring-lab_grafana-data >/dev/null
        docker compose --profile grafana up -d grafana
        echo "Grafana réinitialisé : sources, tableaux de bord (config/grafana/dashboards) et alertes (config/grafana/alerting) rechargés."
        ;;
      kibana)
        docker compose --profile kibana rm -sf kibana ingest-es elasticsearch
        docker volume rm -f reporting-monitoring-lab_es-data reporting-monitoring-lab_kibana-data >/dev/null
        docker compose exec -T generator rm -f /data/es-offsets.json
        docker compose --profile kibana up -d
        echo "Elasticsearch et Kibana réinitialisés ; l'historique est réindexé en arrière-plan."
        ;;
      tout)
        docker compose "${PROFILS[@]}" down -v
        echo "Laboratoire effacé. Relancez ./lab.sh demarrer kibana ou grafana : un nouvel historique sera produit."
        ;;
      *) echo "Précisez : ./lab.sh reinitialiser grafana|kibana|tout" >&2; exit 1 ;;
    esac
    ;;
  aide | -h | --help) aide ;;
  *) aide; exit 1 ;;
esac
