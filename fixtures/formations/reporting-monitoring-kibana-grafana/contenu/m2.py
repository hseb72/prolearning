"""Module 2 : données et architecture, installation du laboratoire."""

from outils import (approfondir, encadre, etape, fichier_lab, lecon, module, ordre, pratique, question, quiz, references, solution, texte, vrai_faux)

M2 = module(
    "m2-donnees-architecture",
    "Données et architecture",
    r"""
    Journaux, métriques, traces et événements métier : ce que chaque type de donnée permet, comment il voyage de l'application jusqu'à l'écran, et comment le laboratoire reproduit cette chaîne sur votre poste. Le module se termine par l'installation du laboratoire.
    """,
    [
        "Choisir le bon type de donnée (journal, métrique, trace, événement) pour une question donnée",
        "Expliquer la chaîne collecte, stockage, restitution, et ses deux variantes (envoi et lecture)",
        "Anticiper le coût de la cardinalité dans Elasticsearch, Prometheus et Loki",
        "Installer, démarrer et vérifier le laboratoire Docker Compose",
    ],
    [
        lecon("quatre-familles-de-donnees", "Journaux, métriques, traces, événements métier", 8, [
            texte(r"""
            ### Le [[journal]] : ce qui s'est passé, en détail

            Une application écrit une ligne par événement technique : une requête reçue, une erreur, un délai dépassé. Dans le laboratoire, chaque ligne est un objet JSON :

            ```json
            {"@timestamp": "2026-12-09T18:21:07.412Z", "level": "error", "service": "payment-service",
             "environment": "production", "trace_id": "4f1c…", "transaction_id": "TX-0A11…",
             "http_method": "POST", "route": "/api/payments", "status_code": 500,
             "duration_ms": 152.3, "message": "Unhandled exception while processing payment: …",
             "error_type": "UnhandledException"}
            ```

            Un journal **structuré** (des champs nommés plutôt qu'une phrase libre) se filtre et s'agrège sans expression régulière. C'est la condition pour l'exploiter dans Kibana comme dans Loki.

            ### La [[métrique]] : combien, à intervalle régulier

            Une métrique est un nombre mesuré dans le temps : requêtes traitées, durée des requêtes, connexions ouvertes. Chaque combinaison de valeurs d'[[étiquette]] forme une [[série temporelle]] :

            ```text
            lab_http_requests_total{service="payment-service", environment="production",
                                    method="POST", route="/api/payments", status="500"}  97
            ```

            Une métrique coûte très peu à stocker (un nombre toutes les 15 secondes), quel que soit le trafic. Elle dit **combien** et **quand**, rarement **pourquoi**.
            """),
            texte(r"""
            ### La [[trace]] : le trajet d'une requête

            Une trace suit une requête à travers les services : la passerelle a reçu la requête, appelé `contract-service` (80 ms), puis `payment-service` (150 ms). Elle montre où le temps se perd. Le laboratoire ne stocke pas de traces, mais chaque ligne de journal porte un `trace_id` partagé par tous les services traversés : vous pourrez reconstituer le trajet d'une requête à partir des journaux.

            ### L'événement métier : ce qui compte pour l'entreprise

            `transaction_initiee`, `contrat_cree`, `paiement_effectue`, `transaction_acceptee`, `transaction_refusee` : ces événements décrivent l'activité, pas la technique. Ce sont eux qui alimentent le **reporting** (taux d'acceptation, montants encaissés par produit) et qui révèlent les incidents invisibles techniquement, comme INC-04, où tout répond en 200 mais où les refus explosent.
            """),
            encadre("a_retenir", r"""
            | Question | Donnée à privilégier |
            |---|---|
            | Le service va-t-il bien ? Depuis quand ça se dégrade ? | Métriques |
            | Quelle erreur exactement, pour quel client, quelle requête ? | Journaux |
            | Où la requête perd-elle son temps ? | Traces |
            | Combien de contrats acceptés ce mois-ci ? | Événements métier |
            """),
            texte(r"""
            ### La [[cardinalité]], ennemie des métriques

            Chaque valeur distincte d'une étiquette crée une nouvelle série. `status` (une dizaine de valeurs) ne pose aucun problème ; un `client_id` (des centaines de milliers de valeurs) ferait exploser Prometheus. Règle pratique : **une étiquette de métrique doit avoir un nombre de valeurs borné et petit**. Les identifiants (client, transaction, trace) vont dans les journaux, pas dans les étiquettes.
            """),
            approfondir("Et les compteurs qui repartent de zéro ?", r"""
            Un [[compteur]] Prometheus est remis à zéro quand le processus redémarre. Les fonctions `rate()` et `increase()` détectent ces remises à zéro et les compensent : c'est pour cela qu'on n'affiche jamais un compteur brut, mais toujours son débit ou sa hausse sur une fenêtre. Vous le pratiquerez au module 5.
            """, ["prometheus-types"]),
            references("otel-signals", "prometheus-types", "prometheus-naming"),
        ]),
        lecon("chaine-de-collecte", "De l'application à l'écran : la chaîne de collecte", 8, [
            texte(r"""
            Toute plateforme de supervision suit la même chaîne : **produire**, **collecter**, **stocker**, **restituer**.

            **Schéma : la chaîne de collecte.** L'application produit journaux et métriques ; un collecteur les achemine ; un stockage les range ; une interface les restitue.

            ```text

            Application
              │ journaux, métriques
              ▼
            Collecteur
              │ Alloy, OTel, Beats
              ▼
            Stockage
              │ Elasticsearch,
              │ Prometheus, Loki
              ▼
            Interface
                Kibana, Grafana
            ```

            Deux modes de collecte coexistent :

            - **L'envoi** (*push*) : un [[collecteur]] lit les fichiers de journaux ou reçoit les données et les pousse vers le stockage. C'est le cas des journaux, dans les deux piles.
            - **La lecture** (*pull*) : le stockage vient lui-même lire les métriques exposées par l'application, à intervalle régulier. C'est le modèle de Prometheus : chaque service publie une page `/metrics`, que Prometheus lit toutes les 15 secondes. Un service qui ne répond plus est immédiatement visible (`up == 0`).
            """),
            texte(r"""
            ### Trois manières de stocker

            | Stockage | Ce qu'il indexe | Conséquence |
            |---|---|---|
            | **Elasticsearch** | Chaque champ de chaque document (index inversé), selon un *mapping* qui fixe son type | Recherche plein texte rapide sur tout ; stockage plus volumineux ; un champ mal typé (texte au lieu de nombre) ne s'agrège pas |
            | **Prometheus** | Les séries (nom et étiquettes), puis des valeurs compressées | Très économe ; inadapté au texte et aux identifiants |
            | **Loki** | Seulement les étiquettes des flux ; le contenu des lignes est compressé, non indexé | Très économe ; on filtre d'abord par étiquettes, puis on parcourt les lignes |

            Le choix du stockage décide de ce qui sera rapide ou coûteux. Chercher « toutes les lignes qui contiennent `NullPointerException` sur une semaine » est immédiat dans Elasticsearch, plus long dans Loki. Compter les requêtes par seconde sur un an coûte presque rien dans Prometheus.
            """),
            encadre("definition", r"""
            OpenTelemetry (OTel) est un standard ouvert de la CNCF qui définit comment instrumenter les applications et transporter traces, métriques et journaux. Son **collecteur** reçoit les données (récepteurs), les transforme (processeurs) et les envoie vers n'importe quel stockage (exportateurs). Elastic et Grafana Labs acceptent tous deux ce format, ce qui permet de changer d'outil sans réinstrumenter les applications.
            """, "OpenTelemetry"),
            approfondir("Pourquoi Loki n'indexe-t-il pas le contenu des lignes ?", r"""
            C'est un choix de coût. Indexer chaque mot de chaque ligne, comme Elasticsearch, rend la recherche instantanée mais multiplie l'espace disque et la mémoire. Loki fait le pari inverse : il n'indexe que quelques étiquettes (service, environnement), stocke les lignes compressées par blocs, et les parcourt à la demande en parallèle. La contrepartie est une discipline : des étiquettes peu nombreuses et à faible cardinalité, et des requêtes qui commencent toujours par restreindre les flux.
            """, ["loki-labels"]),
            references("otel-collector", "alloy", "prometheus-start"),
        ]),
        lecon("architecture-du-laboratoire", "Le laboratoire : architecture et versions figées", 8, [
            texte(r"""
            Le laboratoire est un fichier Docker Compose qui reproduit la chaîne complète sur votre poste, avec deux branches qui partagent les mêmes données, produites par un même générateur.

            **Schéma : la branche Kibana.** Le générateur écrit les journaux dans des fichiers ; `ingest-es` les envoie à Elasticsearch, que Kibana interroge.

            ```text

            generator
              │ app.log, events.log
              ▼
            ingest-es (collecteur)
              ▼
            Elasticsearch
              ▼
            Kibana
            ```

            **Schéma : la branche Grafana.** Alloy envoie les mêmes fichiers de journaux à Loki ; Prometheus lit les métriques publiées par le générateur ; Grafana interroge Loki et Prometheus.

            ```text

            generator
              │ fichiers   │ /metrics
              ▼            ▼
            Alloy        Prometheus
              ▼            │
            Loki           │
              ▼            ▼
            Grafana ◄──────┘
            ```

            | Profil | Services | Mémoire |
            |---|---|---|
            | (socle, toujours démarré) | `generator` | 100 Mo |
            | `kibana` | `elasticsearch`, `ingest-es`, `kibana` | 3 à 4 Go |
            | `grafana` | `prometheus` (et `prometheus-backfill`), `loki`, `alloy`, `grafana` | 1 à 2 Go |

            Vous ne démarrez qu'**une branche à la fois** : `./lab.sh demarrer kibana` arrête la branche Grafana, et inversement. Les données de chaque branche sont conservées d'un démarrage à l'autre.
            """),
            texte(r"""
            ### Ce que fait chaque composant

            - **generator** : un programme Python sans dépendance. Au premier démarrage, il calcule 24 heures d'activité, puis continue en temps réel. Il écrit les journaux dans `app.log` et `events.log`, publie les métriques de chaque service et écrit l'historique des métriques au format OpenMetrics.
            - **ingest-es** : joue le rôle du collecteur de la branche Elastic. Il crée les comptes et les modèles d'index (le type de chaque champ), puis envoie les journaux à Elasticsearch par lots.
            - **prometheus-backfill** : charge l'historique des métriques avec `promtool`, une seule fois, avant le démarrage de Prometheus.
            - **alloy** : lit les fichiers de journaux et les envoie à Loki avec deux étiquettes, `service` et `environment`.
            - **Grafana** est livré avec ses deux sources, un tableau de bord « Santé du laboratoire » et un point de contact d'alerte, tous déclarés dans des fichiers (`config/grafana/`).
            """),
            encadre("attention", r"""
            Le laboratoire n'utilise **jamais** l'étiquette `latest`. Chaque image est figée par sa version **et** son empreinte SHA-256 (`elasticsearch:9.5.7@sha256:…`), et `versions.lock.yml` en donne la liste. Celui qui installe le laboratoire dans six mois obtient exactement l'environnement de ce parcours. Elasticsearch et Kibana sont à la même version, jusqu'au correctif, comme Elastic l'exige.
            """, "Versions figées"),
            texte(r"""
            ### Les choix de simplification

            Le laboratoire sert à apprendre Kibana et Grafana, pas à administrer leurs piles. D'où quelques choix assumés :

            - pas de Logstash, de Kafka, de Tempo, de Mimir ni de Kubernetes ;
            - pas de collecteur OpenTelemetry : le petit service `ingest-es` le remplace côté Elastic, Alloy côté Grafana ;
            - un seul nœud Elasticsearch, sans réplique, avec la sécurité activée mais sans chiffrement TLS (tout reste sur `localhost`) ;
            - des interfaces en anglais, comme leur documentation officielle.
            """),
            approfondir("Comment un historique de 24 heures arrive-t-il dans Prometheus ?", r"""
            Prometheus lit des métriques « maintenant » : il ne sait pas, en temps normal, recevoir des valeurs du passé. Pour l'historique, le générateur écrit un fichier au format OpenMetrics (une valeur horodatée toutes les 30 secondes pour chaque série), et `promtool tsdb create-blocks-from openmetrics` le transforme en blocs de stockage, déposés dans le dossier de Prometheus avant son démarrage. Cette technique, le *backfilling*, sert aussi à migrer des données depuis un autre système. Côté Loki, Alloy lit simplement le fichier de journaux depuis le début, chaque ligne gardant son horodatage d'origine.
            """, ["prometheus-storage"]),
            references("compose-profiles", "elastic-docker-compose", "elastic-compat", "grafana-docker", "loki-install"),
        ]),
        ordre("trajet-d-une-erreur", "Le trajet d'une erreur jusqu'à l'écran", 3, r"""
        Une requête de paiement échoue en HTTP 500. Remettez dans l'ordre les étapes qui la font apparaître dans un panneau de journaux de Grafana.
        """, [
            "payment-service écrit une ligne JSON dans son fichier de journal",
            "Alloy lit la nouvelle ligne dans le fichier",
            "Alloy extrait l'horodatage et les étiquettes service et environment",
            "Alloy envoie la ligne à Loki",
            "Loki range la ligne dans le flux correspondant à ses étiquettes",
            "Grafana interroge Loki avec une requête LogQL",
            "Le panneau affiche la ligne d'erreur",
        ], r"""
        Produire, collecter, stocker, restituer : la ligne est écrite par l'application, lue et étiquetée par le collecteur, rangée par le stockage, puis retrouvée par l'interface au moment où on l'interroge. Grafana ne conserve rien : il redemande les données à chaque affichage.
        """),
        pratique("tp-installer-laboratoire", "TP : installer et vérifier le laboratoire", 25, r"""
        Installer le laboratoire sur votre poste, démarrer chacune des deux branches et vérifier que l'historique de 24 heures est arrivé partout. À la fin, vous savez piloter le laboratoire avec `./lab.sh` : démarrer, vérifier, activer un incident, revenir à la normale.
        """, [
            etape("Préparer le dossier", r"""
            Téléchargez l'archive de tous les fichiers (bouton « Télécharger l'archive » ci-dessus) et décompressez-la dans un dossier `reporting-monitoring-lab`.

            Sous Windows, travaillez **dans WSL** (terminal Ubuntu), dans votre dossier personnel Linux plutôt que sous `/mnt/c` : les volumes Docker y sont bien plus rapides.

            ```bash
            mkdir -p ~/reporting-monitoring-lab && cd ~/reporting-monitoring-lab
            unzip ~/Téléchargements/*.zip -d .
            chmod +x lab.sh
            ls
            ```

            Adaptez le chemin de l'archive à votre dossier de téléchargement (sous WSL : `/mnt/c/Users/<vous>/Downloads/`).
            """, r"""
            `ls` affiche `README.md`, `docker-compose.yml`, `lab.sh`, `versions.lock.yml` et les dossiers `config` et `generator`.
            """),
            etape("Vérifier les prérequis et télécharger les images", r"""
            ```bash
            ./lab.sh installer
            ```

            Le script vérifie que Docker et Docker Compose V2 répondent, signale si Docker dispose de moins de 8 Go de mémoire, crée le fichier `.env` à partir de `.env.example` et télécharge les images (environ 3 Go, une seule fois).

            Ouvrez `.env` : il contient le compte de l'apprenant (`LAB_USER`, `LAB_PASSWORD`), valable pour Kibana comme pour Grafana. Sous Docker Desktop, la mémoire allouée se règle dans Settings › Resources.
            """, r"""
            Le script se termine par « Prérequis vérifiés ». Un avertissement de mémoire n'est pas bloquant pour la branche Grafana, mais la branche Kibana sera lente sous 8 Go.
            """),
            etape("Démarrer la branche Grafana", r"""
            ```bash
            ./lab.sh demarrer grafana
            ```

            Au premier démarrage, le générateur calcule l'historique (une à deux minutes). Prometheus charge ensuite l'historique des métriques, puis Alloy envoie les 180 000 lignes de journal à Loki en arrière-plan.

            ```bash
            ./lab.sh verifier
            ```

            Relancez `./lab.sh verifier` jusqu'à ce que les quatre lignes de la branche Grafana soient « OK ».
            """, r"""
            `prometheus 4/4 cibles joignables`, `historique … présentes`, `loki` avec autant de lignes reçues que de lignes produites, `grafana version 13.4.0`. Les lignes de la branche Kibana affichent « non démarré » : c'est normal.
            """),
            etape("Ouvrir Grafana", r"""
            Ouvrez http://localhost:3000 et connectez-vous avec `LAB_USER` et `LAB_PASSWORD`. Dans **Dashboards**, ouvrez le dossier **Laboratoire**, puis **Santé du laboratoire**.
            """, r"""
            Quatre cibles joignables, des courbes de requêtes par seconde sur 24 heures (creux la nuit, pics en fin de matinée et en milieu d'après-midi), et des barres de lignes de journal reçues par Loki.
            """),
            etape("Rejouer un incident", r"""
            Activez l'indisponibilité de `contract-service`, attendez une minute, puis rafraîchissez le tableau de bord.

            ```bash
            ./lab.sh scenario INC-05
            ```

            Revenez ensuite aux conditions normales :

            ```bash
            ./lab.sh scenario NORMAL
            ```
            """, r"""
            Pendant INC-05, « Cibles joignables » passe à 3 et le panneau voisin affiche « Un service est injoignable ». Après `NORMAL`, tout redevient vert en moins d'une minute.
            """),
            etape("Démarrer la branche Kibana", r"""
            ```bash
            ./lab.sh demarrer kibana
            ./lab.sh verifier
            ```

            Elasticsearch démarre en une à deux minutes ; `ingest-es` indexe ensuite l'historique (deux à cinq minutes selon le poste). Relancez `./lab.sh verifier` jusqu'à ce que l'indexation soit « OK ».

            Ouvrez http://localhost:5601 et connectez-vous avec le même compte. Kibana propose une page d'accueil : vous n'avez rien à configurer pour l'instant.
            """, r"""
            `elasticsearch joignable`, `indexation lab-logs …/…, lab-events …/…` avec les mêmes nombres que les lignes produites, `kibana état available`.
            """),
            etape("Lire les résultats attendus", r"""
            ```bash
            ./lab.sh attendu
            ./lab.sh attendu INC-01
            ```

            Notez les horaires des six incidents en heure locale : ils dépendent de l'heure de votre premier démarrage. Vous en aurez besoin dans tous les TP.
            """, r"""
            Un résumé de 24 heures (requêtes par service, transactions, SLO de l'`api-gateway`), puis la liste des six incidents avec leur fenêtre horaire. Le détail d'INC-01 indique notamment le message d'erreur le plus fréquent.
            """),
        ], [
            "`./lab.sh verifier` affiche « OK » pour les quatre contrôles de la branche Grafana quand elle tourne",
            "J'ai vu « Cibles joignables » passer à 3 pendant INC-05 dans Grafana, puis revenir à 4",
            "`./lab.sh verifier` affiche « OK » pour l'indexation et Kibana quand la branche Kibana tourne",
            "Je me suis connecté à Kibana et à Grafana avec le compte du fichier .env",
            "J'ai noté les horaires des six incidents donnés par ./lab.sh attendu",
        ], environnement=r"""
        - Docker Desktop (Windows avec WSL2, macOS) ou Docker Engine avec Docker Compose V2 (Linux).
        - 8 Go de mémoire alloués à Docker au minimum, 12 Go recommandés ; 15 Go de disque libre.
        - Les ports 3000, 3100, 5601, 8000, 9090, 9200 et 12345 libres sur `localhost`.
        - Un accès à Docker Hub pour le premier téléchargement des images.
        """, fichiers=[
            fichier_lab("README.md", "texte", "Présentation du laboratoire, comptes, adresses, commandes"),
            fichier_lab("lab.sh", "bash", "Script de pilotage : installer, démarrer, vérifier, scénarios, réinitialisation"),
            fichier_lab("docker-compose.yml", "yaml", "Les services, les deux profils (kibana, grafana) et les images figées"),
            fichier_lab(".env.example", "texte", "Paramètres et mots de passe du laboratoire, à copier en .env"),
            fichier_lab("versions.lock.yml", "yaml", "Manifeste des versions figées, avec les empreintes des images"),
            fichier_lab("generator/simulation.py", "texte", "Python : le modèle de la plateforme et des six incidents"),
            fichier_lab("generator/main.py", "texte", "Python : historique de 24 heures, production en direct, métriques, scénarios"),
            fichier_lab("generator/expected.py", "texte", "Python : calcul et affichage des résultats attendus"),
            fichier_lab("generator/ship_es.py", "texte", "Python : comptes et modèles d'index Elasticsearch, envoi des journaux"),
            fichier_lab("generator/check.py", "texte", "Python : contrôle de santé (./lab.sh verifier)"),
            fichier_lab("config/prometheus/prometheus.yml", "yaml", "Prometheus : les quatre cibles à lire"),
            fichier_lab("config/loki/loki.yaml", "yaml", "Loki : stockage local et limites d'ingestion"),
            fichier_lab("config/alloy/config.alloy", "texte", "Alloy : lecture des journaux et envoi à Loki"),
            fichier_lab("config/grafana/datasources.yaml", "yaml", "Grafana : sources Prometheus et Loki déclarées par fichier"),
            fichier_lab("config/grafana/dashboards.yaml", "yaml", "Grafana : chargement des tableaux de bord du dossier dashboards"),
            fichier_lab("config/grafana/alerting/point-de-contact.yaml", "yaml", "Grafana : point de contact des alertes (webhook vers le générateur)"),
            fichier_lab("config/grafana/dashboards/sante-laboratoire.json", "json", "Tableau de bord « Santé du laboratoire »"),
        ], solution=solution("Dépannage", r"""
        - **`permission denied` sur `./lab.sh`** : l'archive ne conserve pas le droit d'exécution ; `chmod +x lab.sh`, ou lancez `bash lab.sh …`.
        - **`port is already allocated`** : un autre programme utilise le port. Arrêtez-le, ou changez le port de gauche dans `docker-compose.yml` (`"127.0.0.1:3001:3000"`), puis utilisez la nouvelle adresse.
        - **Elasticsearch redémarre en boucle** (`docker compose logs elasticsearch`) : mémoire insuffisante. Augmentez la mémoire de Docker, ou mettez `ES_HEAP=512m` dans `.env` (plus lent). Sous Linux, un message sur `vm.max_map_count` se corrige par `sudo sysctl -w vm.max_map_count=262144`.
        - **Le générateur reste « starting »** : l'historique se calcule ; sur un poste lent, comptez jusqu'à trois minutes. `docker compose logs generator` affiche « historique écrit » quand c'est fini.
        - **Loki n'a pas toutes les lignes** : Alloy envoie l'historique par lots, patientez une minute. Si le nombre ne bouge plus, `docker compose logs alloy` montre la cause.
        - **Tout recommencer** : `./lab.sh reinitialiser tout` efface tous les volumes ; le prochain démarrage produit un nouvel historique.
        """), nettoyage=r"""
        Pour libérer la mémoire entre deux séances : `./lab.sh arreter`. Les données sont gardées. Pour tout effacer à la fin du parcours :

        ```bash
        ./lab.sh reinitialiser tout
        ```
        """, refs=["elastic-docker-compose", "grafana-docker", "compose-profiles"]),
        quiz("quiz-m2", "Quiz du module 2", 5, [
            question("q1", "Vous voulez savoir pourquoi un paiement précis, identifié par sa transaction, a échoué. Quelle donnée consultez-vous d'abord ?", [
                ("Les journaux, filtrés sur l'identifiant de transaction", True), ("Le taux d'erreurs dans Prometheus", False), ("Le taux d'acceptation du jour", False)],
                "Seuls les journaux portent le détail d'une requête précise (message, type d'erreur, identifiants). Les métriques disent combien, pas lequel."),
            question("q2", "Pourquoi ne met-on pas l'identifiant de client en étiquette d'une métrique Prometheus ?", [
                ("Chaque valeur crée une série : des centaines de milliers de séries alourdiraient Prometheus", True),
                ("Prometheus refuse les étiquettes qui contiennent des chiffres", False),
                ("Les étiquettes ne peuvent pas dépasser 10 caractères", False)],
                "C'est le problème de la cardinalité : une étiquette doit avoir peu de valeurs possibles. Les identifiants vont dans les journaux.", refs=["prometheus-naming"]),
            question("q3", "Comment Prometheus obtient-il les métriques des services ?", [
                ("Il vient les lire lui-même sur une page /metrics, à intervalle régulier", True),
                ("Chaque service les lui envoie à chaque requête", False),
                ("Alloy les lui transmet depuis les fichiers de journaux", False)],
                "C'est le modèle de lecture (pull). Un service qui ne répond plus est aussitôt visible : sa série `up` passe à 0."),
            question("q4", "Qu'est-ce que Loki indexe ?", [
                ("Seulement les étiquettes des flux", True), ("Chaque mot de chaque ligne", False), ("Tous les champs JSON des lignes", False)],
                "Loki n'indexe que les étiquettes ; le contenu est compressé et parcouru à la demande. C'est pourquoi une requête LogQL commence toujours par un sélecteur d'étiquettes.", refs=["loki-labels"]),
            vrai_faux("q5", "Dans le laboratoire, il est sans risque de remplacer `elasticsearch:9.5.7@sha256:…` par `elasticsearch:latest` pour avoir la dernière version.", False,
                "`latest` change sans prévenir : Elasticsearch ne serait plus à la même version que Kibana (ce qu'Elastic exige), et le laboratoire ne correspondrait plus au parcours. Une montée de version passe par une nouvelle version pédagogique et une qualification.", refs=["elastic-compat"]),
            question("q6", "Quel incident du fil rouge est invisible dans les codes HTTP et ne se voit que dans les événements métier ?", [
                ("INC-04, la baisse du taux de transactions acceptées", True), ("INC-01, les erreurs 500", False), ("INC-05, l'indisponibilité d'un service", False)],
                "Pendant INC-04, toutes les requêtes répondent normalement : ce sont les refus pour score de risque élevé qui augmentent. Seuls les événements métier le montrent."),
        ]),
    ],
)
