# Laboratoire Reporting & Monitoring

Laboratoire local du parcours « Reporting et monitoring avec Kibana et Grafana » (3S - Pro Learning). Il simule une plateforme transactionnelle de quatre services et fournit les mêmes données à deux environnements de travail : la branche **Kibana** (Elasticsearch + Kibana) et la branche **Grafana** (Prometheus + Loki + Alloy + Grafana).

## Prérequis

| Poste | Prérequis |
|---|---|
| Windows | WSL 2 avec Docker Desktop, ou Docker Engine installé dans Ubuntu sous WSL 2 ; commandes lancées dans le terminal Ubuntu ; mémoire réglée dans `.wslconfig` |
| macOS | Docker Desktop |
| Linux | Docker Engine et Docker Compose V2 ; `vm.max_map_count=262144` pour Elasticsearch |
| Navigateur | Chrome, Firefox ou Edge récent |
| Mémoire | 8 Go minimum alloués à Docker, 12 Go recommandés |
| Disque | 15 Go disponibles |

La préparation pas à pas du poste (WSL 2, Docker, proxy et certificat d'entreprise, licence de Docker Desktop) est dans la leçon facultative « Préparer son poste » du module 2. Contrôle rapide : `docker compose version`, puis `docker run --rm hello-world`.

Aucun compte cloud, aucun abonnement : tout tourne sur le poste, et les interfaces ne sont joignables que depuis `localhost`.

## Démarrer

```bash
./lab.sh installer           # vérifie Docker, crée .env, télécharge les images
./lab.sh demarrer kibana     # ou : ./lab.sh demarrer grafana
./lab.sh verifier            # les données sont-elles arrivées ?
```

Une seule branche tourne à la fois : `demarrer grafana` arrête la branche Kibana, et inversement. Les données de chaque branche sont gardées.

| Application | Adresse | Compte |
|---|---|---|
| Kibana | http://localhost:5601 | valeurs de `LAB_USER` / `LAB_PASSWORD` dans `.env` (par défaut `formation` / `formation-lab`) |
| Elasticsearch | http://localhost:9200 | idem, ou `elastic` / `ELASTIC_PASSWORD` |
| Grafana | http://localhost:3000 | idem : par défaut `formation` / `formation-lab` |
| Prometheus | http://localhost:9090 | aucun |
| Loki | http://localhost:3100 | aucun (API seulement) |
| Générateur | http://localhost:8000 | aucun |

Le mot de passe se change dans `.env` : Elasticsearch, Kibana et Grafana le reprennent au démarrage suivant (`./lab.sh demarrer …`). Un changement de `LAB_USER` demande en plus `./lab.sh reinitialiser grafana`.

## Le jeu de données

Au premier démarrage, le générateur produit un **historique déterministe de 24 heures** (même graine, mêmes données), puis continue en direct. Six incidents ont eu lieu dans cet historique ; `./lab.sh attendu` affiche leurs horaires et les chiffres que les corrigés citent.

| Donnée | Où | Contenu |
|---|---|---|
| Journaux applicatifs | `lab-logs` (Elasticsearch), `{job="lab-app"}` (Loki) | `@timestamp`, `level`, `service`, `environment`, `trace_id`, `transaction_id`, `http_method`, `route`, `url_path`, `status_code`, `duration_ms`, `message`, `error_type`, `upstream` |
| Événements métier | `lab-events`, `{job="lab-events"}` | `event_type`, `transaction_id`, `product`, `channel`, `reason`, `amount_eur` |
| Métriques | Prometheus, `job="lab"` | `lab_http_requests_total`, `lab_http_request_duration_seconds`, `lab_db_connections_in_use`, `lab_db_connections_max`, `lab_process_cpu_usage_ratio`, `lab_process_resident_memory_bytes`, `lab_business_transactions_total`, `lab_business_amount_eur_total` |

## Les incidents

```bash
./lab.sh scenario INC-01     # active un incident en direct
./lab.sh scenario NORMAL     # revient aux conditions nominales
```

| Scénario | Symptôme |
|---|---|
| INC-01 | Hausse des erreurs HTTP 500 sur payment-service |
| INC-02 | Augmentation de la latence P95 de contract-service |
| INC-03 | Saturation des connexions à la base de customer-service |
| INC-04 | Dégradation du taux de transactions acceptées (refus métier) |
| INC-05 | Indisponibilité de contract-service |
| INC-06 | Dégradation progressive du SLA (api-gateway) |

## Recommencer

```bash
./lab.sh reinitialiser grafana   # efface tableaux de bord et alertes de Grafana
./lab.sh reinitialiser kibana    # efface Elasticsearch et Kibana, puis réindexe
./lab.sh reinitialiser tout      # repart de zéro, avec un nouvel historique
```

## Configuration as code

- Grafana : sources de données (`config/grafana/datasources.yaml`), point de contact et règles d'alerte (`config/grafana/alerting/*.yaml`) et tableaux de bord (`config/grafana/dashboards/*.json`) sont chargés au démarrage. Déposez un tableau de bord exporté dans ce dossier : il est rechargé dans les 30 secondes.
- Kibana : les objets (vues de données, recherches, visualisations, tableaux de bord) s'exportent et s'importent en `.ndjson` (Stack Management › Saved objects).
- Corrigés : `solutions/grafana/plateforme-transactionnelle.json` et `solutions/kibana/plateforme-transactionnelle.ndjson`.

## Qualification d'une nouvelle version

Les versions sont figées dans `docker-compose.yml` (étiquette et empreinte) et décrites dans `versions.lock.yml`. Pour changer de version : laboratoire vierge (`reinitialiser tout`), démarrage des deux branches, `./lab.sh verifier`, ouverture des deux tableaux de bord de référence, déroulé des TP, déclenchement d'INC-05 et contrôle des alertes, puis `reinitialiser grafana` et `reinitialiser kibana`.
