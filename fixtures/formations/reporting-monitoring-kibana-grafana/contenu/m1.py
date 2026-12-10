"""Module 1 : introduction et panorama."""

from outils import (approfondir, association, encadre, lecon, module, question, quiz, references, texte)

M1 = module(
    "m1-introduction",
    "Introduction et panorama",
    r"""
    Ce que recouvrent le reporting, le monitoring et l'observabilité, la place de Kibana et de Grafana dans ce paysage, et la plateforme fictive qui sert de fil rouge à tout le parcours.
    """,
    [
        "Distinguer reporting, monitoring et observabilité, et ce que chacun attend des données",
        "Situer Kibana et Grafana, leurs piles logicielles et leurs licences",
        "Décrire la plateforme transactionnelle du laboratoire et ses six incidents",
        "Organiser son parcours : leçon, démonstration commentée, travaux pratiques, validation",
    ],
    [
        lecon("reporting-monitoring-observabilite", "Reporting, monitoring, observabilité : trois questions différentes", 8, [
            texte(r"""
            Une équipe d'exploitation regarde les mêmes données pour répondre à trois questions qui n'ont ni le même rythme ni le même public.

            | Activité | La question | Le rythme | Le public |
            |---|---|---|---|
            | **Monitoring** (supervision) | « Est-ce que ça marche, maintenant ? » | La seconde, la minute | L'équipe d'astreinte |
            | **Reporting** | « Comment ça s'est passé ? » | Le jour, la semaine, le mois | Le management, les métiers, le client |
            | **Observabilité** | « Pourquoi ça se comporte comme ça ? » | Le temps de l'enquête | Les ingénieurs qui diagnostiquent |

            Le **monitoring** surveille des symptômes connus à l'avance : un taux d'erreurs, une latence, un service qui ne répond plus. Il déclenche des alertes et alimente des écrans de contrôle.

            Le **reporting** consolide : disponibilité du mois, nombre de transactions traitées, respect des engagements de service. Il doit être exact, reproductible et compréhensible par quelqu'un qui n'est pas technicien.

            L'[[observabilité]] est la capacité à répondre à des questions qu'on ne s'était pas posées : pourquoi ce service ralentit-il seulement pour certains clients, seulement depuis mardi ? Elle suppose des données riches et des outils d'exploration libres.
            """),
            encadre("a_retenir", r"""
            Un même jeu de données sert les trois activités, mais pas avec les mêmes vues. Un tableau de bord d'astreinte, un rapport mensuel et une session d'enquête sont trois produits différents : les mélanger donne des écrans illisibles pour tout le monde.
            """),
            texte(r"""
            ### Ce que le parcours vous apprend à faire

            Vous êtes du côté de l'exploitation, avec un niveau déjà avancé : vous connaissez les services que vous supervisez et vous savez ce qu'est un code HTTP 500. Le parcours vous apprend à **outiller** ces trois activités avec deux outils très répandus :

            - **Kibana**, l'interface de la pile Elastic, pour rechercher et analyser des journaux et des événements stockés dans Elasticsearch ;
            - **Grafana**, l'outil de visualisation multi-sources, ici branché sur Prometheus (métriques) et Loki (journaux).

            Les deux modules consacrés aux outils représentent environ 70 % du temps guidé. Les autres modules donnent les notions communes (types de données, architecture) et les bonnes pratiques (indicateurs, tableaux de bord, alertes) que vous appliquerez dans les deux.
            """),
            approfondir("D'où vient le mot « observabilité » ?", r"""
            Le terme vient de la théorie du contrôle (Rudolf Kálmán, années 1960) : un système est observable si l'on peut déduire son état interne de ses sorties. L'informatique l'a repris dans les années 2010, quand les architectures en microservices ont rendu insuffisante la supervision de quelques seuils connus. On parle souvent des « trois piliers » (journaux, métriques, traces), mais l'important est moins le nombre de signaux que la possibilité de les relier entre eux, par exemple par un identifiant de trace commun.
            """, ["sre-monitoring", "otel-signals"]),
            references("sre-monitoring"),
        ]),
        lecon("panorama-outils", "Panorama : la pile Elastic et la pile Grafana", 9, [
            texte(r"""
            Kibana et Grafana sont souvent comparés, mais ce ne sont pas des produits de même nature.

            **Kibana est l'interface d'une base de données.** Il n'affiche que ce qui est stocké dans Elasticsearch, et il en exploite toute la puissance : recherche plein texte, agrégations, langage de requête ES|QL, apprentissage automatique (selon la licence). La pile Elastic couvre la collecte (Elastic Agent, Beats, Logstash), le stockage (Elasticsearch) et l'exploitation (Kibana).

            **Grafana est une interface sans stockage.** Chaque système qu'il interroge est déclaré comme une [[source de données]] : Prometheus, Loki, Elasticsearch, des bases SQL, des services cloud… Grafana Labs propose sa propre pile pour stocker les données : Prometheus (ou Mimir) pour les métriques, Loki pour les journaux, Tempo pour les traces, et Alloy pour la collecte.
            """),
            texte(r"""
            | | Pile Elastic | Pile Grafana |
            |---|---|---|
            | Interface | Kibana | Grafana |
            | Journaux | Elasticsearch (index plein texte) | Loki (étiquettes indexées, contenu compressé) |
            | Métriques | Elasticsearch | Prometheus, Mimir |
            | Traces | Elasticsearch (Elastic APM) | Tempo |
            | Collecte | Elastic Agent, Beats, Logstash | Alloy, OpenTelemetry Collector |
            | Langages | KQL, ES\|QL, Query DSL | PromQL, LogQL, TraceQL |
            | Point fort | Recherche et analyse de documents | Tableaux de bord multi-sources, métriques |

            Les deux piles acceptent les données au standard **OpenTelemetry**, qui s'impose comme format de collecte commun.
            """),
            encadre("attention", r"""
            Le mot « source » n'a pas le même sens partout. Dans Grafana, c'est une connexion vers un système de stockage. Dans Kibana, on parle de **[[vue de données]]** (data view) : la désignation d'un ou plusieurs index d'Elasticsearch, avec leur champ de temps.
            """, "Deux vocabulaires"),
            texte(r"""
            ### Licences et coûts

            Tout le parcours se fait avec des versions **gratuites**, sans compte cloud ni abonnement :

            - Elasticsearch et Kibana sont distribués sous trois licences au choix depuis 2024 : AGPLv3, SSPL et Elastic License 2.0. La licence gratuite « Basic » couvre la recherche, Discover, Lens, les tableaux de bord et les alertes (avec des connecteurs limités : écriture dans un index, journal du serveur).
            - Grafana, Loki et Tempo sont sous AGPLv3 ; Prometheus et Alloy sous Apache 2.0.

            Pour un usage interne, ces licences ne posent pas de difficulté. Elles comptent si l'on revend un service construit dessus : la question relève alors du service juridique.
            """),
            approfondir("Pourquoi deux outils, plutôt qu'un seul ?", r"""
            Beaucoup d'organisations ont les deux, pour de bonnes raisons historiques : la pile Elastic s'est imposée pour la centralisation des journaux (le « ELK » d'Elasticsearch, Logstash et Kibana), Grafana pour les métriques avec Prometheus. Les deux convergent : Kibana sait afficher des métriques, Grafana sait interroger Elasticsearch. Savoir passer de l'un à l'autre, et comparer leurs résultats sur les mêmes données, est donc une compétence d'exploitation à part entière. C'est l'objet du module de synthèse.
            """),
            references("elastic-licence", "grafana-licence", "otel-signals"),
        ]),
        lecon("fil-rouge", "Le fil rouge : une plateforme transactionnelle et six incidents", 8, [
            texte(r"""
            Tous les exercices portent sur une même plateforme fictive de souscription de contrats. Un client souscrit un contrat (auto, habitation, santé, prévoyance) sur le web, sur mobile ou en agence ; la plateforme crée le contrat, vérifie le risque, encaisse le paiement.

            Elle se compose de quatre services :

            | Service | Rôle |
            |---|---|
            | `api-gateway` | Point d'entrée : reçoit toutes les requêtes et les relaie |
            | `customer-service` | Gestion des clients |
            | `contract-service` | Gestion des contrats |
            | `payment-service` | Traitement des paiements |

            Chaque service tourne dans deux environnements, `production` et `recette` (dix fois moins de trafic). Un générateur simule leur activité : journaux applicatifs, métriques, événements métier.
            """),
            texte(r"""
            ### Six incidents à diagnostiquer

            | Scénario | Symptôme | Ce qu'il fait travailler |
            |---|---|---|
            | INC-01 | Hausse des erreurs HTTP 500 sur `payment-service` | L'analyse des journaux |
            | INC-02 | Augmentation de la latence P95 de `contract-service` | L'analyse temporelle, les centiles |
            | INC-03 | Saturation des connexions à la base de `customer-service` | La corrélation entre signaux |
            | INC-04 | Baisse du taux de transactions acceptées | Le reporting métier |
            | INC-05 | Indisponibilité de `contract-service` | Les alertes |
            | INC-06 | Dégradation progressive du niveau de service | Les SLO et le budget d'erreurs |

            Ces six incidents ont déjà eu lieu dans l'**historique de 24 heures** que le laboratoire produit à son premier démarrage. Vous pouvez aussi les **rejouer en direct** par une commande, par exemple `./lab.sh scenario INC-01`, pour voir une alerte se déclencher.
            """),
            encadre("a_retenir", r"""
            L'historique est **déterministe** : avec la même graine, il contient exactement les mêmes données. La commande `./lab.sh attendu` affiche les chiffres de référence (nombre d'erreurs, centiles, taux d'acceptation) que les corrigés citent. Vous vérifiez ainsi vos résultats vous-même, sans formateur.
            """),
            texte(r"""
            ### Comment suivre le parcours

            Chaque unité suit le même déroulé :

            1. **Une leçon**, qui explique la fonctionnalité, son intérêt et les choix de conception ;
            2. **Une démonstration commentée**, écrite pas à pas sur le laboratoire (dans la leçon, sous « Démonstration ») ;
            3. **Des travaux pratiques** : vous refaites la manipulation, puis une variante, avec un résultat attendu ;
            4. **Une validation** : la liste de vérification du TP, puis le quiz du module.

            Les modules ne sont pas verrouillés : vous pouvez faire Grafana avant Kibana. Il faut seulement avoir installé le laboratoire (module 2) avant les travaux pratiques. Comptez environ 7 h 30 de parcours guidé, installation comprise, puis 2 à 3 heures pour refaire les exercices à votre rythme.
            """),
            approfondir("Pourquoi une plateforme simulée plutôt que de vraies données ?", r"""
            De vraies données de production seraient plus réalistes, mais elles posent trois problèmes : elles contiennent des données personnelles, elles ne contiennent pas forcément les incidents qu'on veut étudier, et elles changent d'un jour à l'autre, ce qui rend les corrigés impossibles. Le générateur produit des données réalistes (variations jour et nuit, erreurs de fond, identifiants de trace partagés entre services) et des incidents reproductibles. C'est le même principe qu'un simulateur de vol.
            """),
        ]),
        association("vocabulaire-m1", "Le bon outil pour chaque besoin", 3, r"""
        Associez chaque besoin à l'activité ou à l'outil qui y répond le mieux.
        """, [
            ("Être prévenu quand le taux d'erreurs dépasse 5 %", "Monitoring et alertes"),
            ("Présenter la disponibilité du mois au comité de direction", "Reporting"),
            ("Comprendre pourquoi seuls les paiements par mobile échouent", "Observabilité, exploration libre"),
            ("Chercher un message d'erreur précis dans des millions de lignes", "Kibana sur Elasticsearch"),
            ("Afficher sur un même écran des métriques Prometheus et des journaux Loki", "Grafana"),
        ], r"""
        Le monitoring réagit, le reporting consolide, l'observabilité explique. Kibana excelle dans la recherche de documents stockés dans Elasticsearch ; Grafana dans l'assemblage de plusieurs sources sur un même tableau de bord.
        """),
        quiz("quiz-m1", "Quiz du module 1", 5, [
            question("q1", "Quelle activité répond d'abord à la question « Est-ce que ça marche, maintenant ? » ?", [
                ("Le monitoring", True), ("Le reporting", False), ("L'archivage des journaux", False), ("La revue d'architecture", False)],
                "Le monitoring surveille l'état présent et alerte. Le reporting regarde le passé, sur des périodes longues."),
            question("q2", "Qu'est-ce qui distingue Grafana de Kibana ?", [
                ("Grafana ne stocke pas les données : il interroge des sources externes", True),
                ("Grafana ne sait afficher que des métriques", False),
                ("Kibana sait interroger directement Prometheus", False),
                ("Kibana est le seul des deux à proposer des alertes", False)],
                "Grafana se connecte à des sources de données (Prometheus, Loki, Elasticsearch…). Kibana est l'interface d'Elasticsearch et n'affiche que ce qui y est stocké. Les deux proposent des alertes.", refs=["grafana-provisioning"]),
            question("q3", "Dans la pile Grafana, quel composant stocke les journaux ?", [
                ("Loki", True), ("Prometheus", False), ("Tempo", False), ("Alloy", False)],
                "Loki stocke les journaux, Prometheus les métriques, Tempo les traces ; Alloy collecte et envoie."),
            question("q4", "Une équipe constate que certains clients subissent des lenteurs depuis mardi, sans savoir lesquels ni pourquoi. De quoi a-t-elle surtout besoin ?", [
                ("D'observabilité : des données détaillées qu'elle peut interroger librement, par client, par canal, par service", True),
                ("D'un rapport mensuel de disponibilité", False),
                ("D'une nouvelle alerte sur le taux d'erreurs global", False),
                ("D'un écran de contrôle avec un voyant par service", False)],
                "Le monitoring surveille des symptômes connus et le reporting consolide le passé. Comprendre un comportement inattendu demande d'explorer des données riches selon des axes qu'on choisit au fil de l'enquête : c'est l'observabilité.", refs=["sre-monitoring"]),
            question("q5", "Dans Kibana, qu'est-ce qu'une vue de données (data view) ?", [
                ("La désignation des index Elasticsearch à interroger et de leur champ de temps", True),
                ("Une connexion vers un système de stockage externe, comme Prometheus", False),
                ("Un tableau de bord enregistré", False),
                ("Une copie des données préparée pour l'affichage", False)],
                "Kibana n'interroge qu'Elasticsearch : la vue de données dit quels index lire (par exemple `lab-logs*`) et quel champ porte la date. Une connexion vers un autre système, c'est la source de données de Grafana.", refs=["kibana-data-views"]),
            question("q6", "Quelles fonctions sont disponibles avec la licence gratuite d'Elasticsearch et de Kibana ?", [
                ("Discover et la recherche", True), ("Les tableaux de bord et Lens", True), ("Des règles d'alerte avec écriture dans un index", True), ("L'envoi d'alertes par webhook", False)],
                "La licence Basic couvre la recherche, Lens, les tableaux de bord et les règles d'alerte, avec des connecteurs limités (index, journal du serveur). Le webhook relève des licences payantes.", refs=["elastic-licence"]),
        ]),
    ],
)
