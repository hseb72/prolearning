"""Métadonnées, références et glossaire de la formation."""

from outils import md

VU = "2026-12-10"


def ref(id_, titre, source, url, note, type_="officiel", acces="libre", langue="en"):
    r = {"id": id_, "titre": titre, "source": source, "url": url, "type": type_, "acces": acces, "langue": langue, "note": note, "consulteLe": VU}
    return r


REFERENCES = [
    # Elastic
    ref("elastic-docker-compose", "Install Elasticsearch and Kibana with Docker Compose", "Elastic", "https://www.elastic.co/docs/deploy-manage/deploy/self-managed/install-elasticsearch-docker-compose", "Installation locale officielle d'Elasticsearch et Kibana, base du laboratoire."),
    ref("kibana-docker", "Install Kibana with Docker", "Elastic", "https://www.elastic.co/docs/deploy-manage/deploy/self-managed/install-kibana-with-docker", "Image Docker de Kibana et réglages par variables d'environnement."),
    ref("elastic-compat", "Elastic Stack: version compatibility", "Elastic", "https://www.elastic.co/docs/deploy-manage/upgrade/plan-upgrade", "Pourquoi Elasticsearch et Kibana doivent rester à la même version."),
    ref("elastic-licence", "Elastic licensing FAQ", "Elastic", "https://www.elastic.co/pricing/faq/licensing", "Licences d'Elasticsearch et de Kibana (AGPLv3, SSPL, Elastic License 2.0) et fonctions gratuites."),
    ref("kibana-data-views", "Data views", "Elastic", "https://www.elastic.co/docs/explore-analyze/find-and-organize/data-views", "Créer et gérer les vues de données de Kibana."),
    ref("kibana-discover", "Discover", "Elastic", "https://www.elastic.co/docs/explore-analyze/discover", "Explorer des documents, filtrer, enregistrer une session Discover."),
    ref("kibana-kql", "Kibana Query Language (KQL)", "Elastic", "https://www.elastic.co/docs/explore-analyze/query-filter/languages/kql", "Syntaxe de KQL : champs, opérateurs, jokers, plages."),
    ref("esql", "ES|QL", "Elastic", "https://www.elastic.co/docs/explore-analyze/query-filter/languages/esql", "Le langage de requête en tubes d'Elasticsearch, utilisable dans Discover."),
    ref("kibana-lens", "Lens", "Elastic", "https://www.elastic.co/docs/explore-analyze/visualize/lens", "Construire des visualisations par glisser-déposer, formules comprises."),
    ref("kibana-dashboards", "Dashboards", "Elastic", "https://www.elastic.co/docs/explore-analyze/dashboards", "Créer, organiser et partager des tableaux de bord Kibana."),
    ref("kibana-alerting", "Alerting", "Elastic", "https://www.elastic.co/docs/explore-analyze/alerts-cases/alerts", "Règles, connecteurs et actions des alertes Kibana."),
    ref("kibana-saved-objects", "Saved objects", "Elastic", "https://www.elastic.co/docs/explore-analyze/find-and-organize/saved-objects", "Exporter et importer les objets Kibana au format ndjson."),
    # Grafana
    ref("grafana-docker", "Run Grafana Docker image", "Grafana Labs", "https://grafana.com/docs/grafana/latest/setup-grafana/installation/docker/", "Installation de Grafana avec Docker."),
    ref("grafana-provisioning", "Provision Grafana", "Grafana Labs", "https://grafana.com/docs/grafana/latest/administration/provisioning/", "Déclarer sources de données, tableaux de bord et alertes dans des fichiers."),
    ref("grafana-explore", "Explore", "Grafana Labs", "https://grafana.com/docs/grafana/latest/explore/", "Interroger une source sans construire de tableau de bord."),
    ref("grafana-dashboards", "Dashboards", "Grafana Labs", "https://grafana.com/docs/grafana/latest/dashboards/", "Construire et organiser des tableaux de bord Grafana."),
    ref("grafana-variables", "Variables", "Grafana Labs", "https://grafana.com/docs/grafana/latest/dashboards/variables/", "Variables de tableau de bord : requêtes, sélection multiple, valeur « All »."),
    ref("grafana-panels", "Panels and visualizations", "Grafana Labs", "https://grafana.com/docs/grafana/latest/panels-visualizations/", "Types de visualisation, unités, seuils, transformations."),
    ref("grafana-alerting", "Grafana Alerting", "Grafana Labs", "https://grafana.com/docs/grafana/latest/alerting/", "Règles d'alerte, points de contact, politiques de notification, silences."),
    ref("grafana-licence", "Grafana licensing", "Grafana Labs", "https://grafana.com/licensing/", "Licences des logiciels Grafana Labs (AGPLv3, Apache 2.0)."),
    ref("loki-install", "Install Loki with Docker", "Grafana Labs", "https://grafana.com/docs/loki/latest/setup/install/docker/", "Installation de Loki avec Docker."),
    ref("logql", "LogQL: Log query language", "Grafana Labs", "https://grafana.com/docs/loki/latest/query/", "Sélecteurs de flux, analyseurs, filtres et requêtes de métriques sur les journaux."),
    ref("loki-labels", "Label best practices", "Grafana Labs", "https://grafana.com/docs/loki/latest/get-started/labels/bp-labels/", "Pourquoi garder peu d'étiquettes, à faible cardinalité, dans Loki."),
    ref("alloy", "Grafana Alloy", "Grafana Labs", "https://grafana.com/docs/alloy/latest/", "Le collecteur de Grafana Labs, compatible OpenTelemetry."),
    # Prometheus
    ref("prometheus-start", "Getting started with Prometheus", "Prometheus", "https://prometheus.io/docs/prometheus/latest/getting_started/", "Premiers pas : configuration, cibles, interface d'expression."),
    ref("promql", "Querying Prometheus", "Prometheus", "https://prometheus.io/docs/prometheus/latest/querying/basics/", "Les bases de PromQL : sélecteurs, vecteurs, opérateurs, fonctions."),
    ref("prometheus-types", "Metric types", "Prometheus", "https://prometheus.io/docs/concepts/metric_types/", "Compteur, jauge, histogramme et résumé."),
    ref("prometheus-histograms", "Histograms and summaries", "Prometheus", "https://prometheus.io/docs/practices/histograms/", "Calculer des centiles avec histogram_quantile, et ses limites."),
    ref("prometheus-naming", "Metric and label naming", "Prometheus", "https://prometheus.io/docs/practices/naming/", "Conventions de nommage des métriques et des étiquettes."),
    ref("prometheus-storage", "Storage (backfilling)", "Prometheus", "https://prometheus.io/docs/prometheus/latest/storage/", "Stockage local et chargement de données historiques avec promtool."),
    # Pratiques
    ref("otel-signals", "Signals", "OpenTelemetry", "https://opentelemetry.io/docs/concepts/signals/", "Traces, métriques, journaux : les signaux d'OpenTelemetry."),
    ref("otel-collector", "OpenTelemetry Collector", "OpenTelemetry", "https://opentelemetry.io/docs/collector/", "Récepteurs, processeurs et exportateurs du collecteur OpenTelemetry."),
    ref("sre-monitoring", "Monitoring Distributed Systems", "Google (Site Reliability Engineering)", "https://sre.google/sre-book/monitoring-distributed-systems/", "Les quatre signaux d'or et les principes d'une supervision utile.", type_="livre"),
    ref("sre-slo", "Service Level Objectives", "Google (Site Reliability Engineering)", "https://sre.google/sre-book/service-level-objectives/", "SLI, SLO, SLA et budget d'erreurs.", type_="livre"),
    ref("sre-alerting-slo", "Alerting on SLOs", "Google (The Site Reliability Workbook)", "https://sre.google/workbook/alerting-on-slos/", "Alerter sur la vitesse de consommation du budget d'erreurs.", type_="livre"),
    ref("red-method", "The RED Method: how to instrument your services", "Grafana Labs (Tom Wilkie)", "https://grafana.com/blog/2018/08/02/the-red-method-how-to-instrument-your-services/", "Débit, erreurs, durée : la méthode RED pour les services.", type_="article"),
    ref("use-method", "The USE Method", "Brendan Gregg", "https://www.brendangregg.com/usemethod.html", "Utilisation, saturation, erreurs : la méthode USE pour les ressources.", type_="article"),
    ref("wsl-install", "Installer Linux sur Windows avec WSL", "Microsoft", "https://learn.microsoft.com/fr-fr/windows/wsl/install", "Installation de WSL 2 et d'Ubuntu par la commande wsl --install.", langue="fr"),
    ref("docker-desktop-windows", "Install Docker Desktop on Windows", "Docker", "https://docs.docker.com/desktop/setup/install/windows-install/", "Prérequis et installation de Docker Desktop sous Windows, avec WSL 2."),
    ref("docker-desktop-mac", "Install Docker Desktop on Mac", "Docker", "https://docs.docker.com/desktop/setup/install/mac-install/", "Installation de Docker Desktop sous macOS, processeurs Apple et Intel."),
    ref("docker-desktop-licence", "Docker Desktop license agreement", "Docker", "https://docs.docker.com/subscription/desktop-license/", "Conditions d'usage gratuit et payant de Docker Desktop."),
    ref("docker-engine-install", "Install Docker Engine", "Docker", "https://docs.docker.com/engine/install/", "Installation de Docker Engine et du plugin Compose, distribution par distribution."),
    ref("docker-linux-postinstall", "Linux post-installation steps for Docker Engine", "Docker", "https://docs.docker.com/engine/install/linux-postinstall/", "Utiliser Docker sans sudo, démarrage automatique."),
    ref("docker-proxy", "Configure the daemon to use a proxy", "Docker", "https://docs.docker.com/engine/daemon/proxy/", "Proxy pour le téléchargement des images par Docker Engine."),
    ref("compose-profiles", "Using profiles with Compose", "Docker", "https://docs.docker.com/compose/how-tos/profiles/", "Démarrer une partie des services d'un fichier Compose."),
]
# Les références « livre » gardent leur URL : elles sont en ligne et gratuites.

GLOSSAIRE = [
    ("observabilité", "Capacité à comprendre l'état interne d'un système à partir de ce qu'il émet : journaux, métriques, traces. Va plus loin que la supervision de seuils connus à l'avance."),
    ("journal", "Enregistrement horodaté d'un événement émis par une application (une requête, une erreur). Ici, une ligne JSON par requête et par service."),
    ("métrique", "Valeur numérique mesurée à intervalle régulier et rangée en série temporelle (requêtes par seconde, mémoire utilisée)."),
    ("trace", "Parcours d'une requête à travers plusieurs services, découpé en étapes chronométrées (spans). Reliée aux journaux par le `trace_id`."),
    ("cardinalité", "Nombre de valeurs distinctes d'un champ ou d'une étiquette. Une étiquette à forte cardinalité (identifiant de client, de trace) multiplie les séries et alourdit Prometheus et Loki."),
    ("série temporelle", "Suite de valeurs horodatées identifiée par un nom de métrique et un jeu d'étiquettes, par exemple `lab_http_requests_total{service=\"payment-service\", status=\"500\"}`."),
    ("étiquette", "Couple clé-valeur qui qualifie une série Prometheus ou un flux Loki (`service`, `environment`). Sert à sélectionner et à regrouper."),
    ("compteur", "Métrique qui ne fait que croître (sauf remise à zéro au redémarrage). On ne l'affiche jamais brute : on en calcule le débit avec `rate()` ou la hausse avec `increase()`."),
    ("jauge", "Métrique qui monte et descend librement : mémoire, connexions ouvertes, température."),
    ("histogramme", "Métrique qui range les mesures (des durées, souvent) dans des seaux cumulés. Permet de calculer des centiles côté serveur avec `histogram_quantile()`."),
    ("centile", "Valeur sous laquelle se trouve une part donnée des mesures. Le P95 de la latence est la durée que 95 % des requêtes ne dépassent pas."),
    ("SLI", "Service Level Indicator : indicateur mesuré du niveau de service, par exemple la part des requêtes sans erreur 5xx."),
    ("SLO", "Service Level Objective : objectif fixé sur un SLI, par exemple 99,5 % de requêtes sans erreur sur une journée."),
    ("SLA", "Service Level Agreement : engagement contractuel envers un client, assorti de pénalités. Il est en général moins exigeant que le SLO interne."),
    ("budget d'erreurs", "Part d'échecs que le SLO autorise : avec un SLO de 99,5 %, 0,5 % des requêtes. On suit sa consommation pour arbitrer entre nouveautés et fiabilisation."),
    ("vue de données", "Objet Kibana (data view) qui désigne les index à interroger (`lab-logs*`) et leur champ de temps. Indispensable à Discover, Lens et aux tableaux de bord."),
    ("KQL", "Kibana Query Language : langage de filtrage de Kibana, du type `service : \"payment-service\" and status_code >= 500`."),
    ("ES|QL", "Elasticsearch Query Language : langage de requête en tubes (`FROM … | WHERE … | STATS … BY …`), qui filtre, calcule et agrège."),
    ("Lens", "Éditeur de visualisations de Kibana, par glisser-déposer, avec formules."),
    ("PromQL", "Langage de requête de Prometheus, qui travaille sur des séries temporelles."),
    ("LogQL", "Langage de requête de Loki : un sélecteur de flux entre accolades, puis des filtres et des analyseurs en tube."),
    ("flux", "Dans Loki, ensemble des lignes de journal qui portent exactement les mêmes étiquettes."),
    ("source de données", "Connexion de Grafana vers un système qui stocke les données (Prometheus, Loki, Elasticsearch…). Grafana ne stocke pas les données lui-même."),
    ("provisioning", "Déclaration de la configuration de Grafana (sources, tableaux de bord, alertes) dans des fichiers lus au démarrage, versionnés dans Git."),
    ("point de contact", "Dans Grafana, destination d'une notification d'alerte : e-mail, webhook, messagerie."),
    ("connecteur", "Dans Kibana, destination d'une action d'alerte : écriture dans un index, journal du serveur, e-mail, webhook (selon la licence)."),
    ("collecteur", "Composant qui recueille les données là où elles sont produites et les envoie au stockage : OpenTelemetry Collector, Grafana Alloy, Filebeat…"),
    ("configuration as code", "Pratique qui consiste à décrire tableaux de bord, alertes et sources dans des fichiers texte versionnés, plutôt que de les créer seulement à la main dans l'interface."),
    ("fatigue d'alerte", "Lassitude des équipes face à des alertes trop nombreuses ou non actionnables, qui finit par faire ignorer les vraies."),
    ("MTTR", "Mean Time To Repair (ou to Restore) : durée moyenne entre le début d'un incident et le retour à la normale."),
]


def glossaire():
    return [{"terme": t, "definition": md(d)} for t, d in GLOSSAIRE]
