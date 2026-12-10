"""Module 6 : synthèse et évaluation."""

from outils import (approfondir, association, choix, encadre, etape, fichier, lecon, module, pratique, question, quiz, references, scenario, solution, texte, vrai_faux)

MODELE_RAPPORT = """# Rapport d'incident : INC-06

## Résumé
(Deux phrases : ce qui s'est passé, pour qui, combien de temps.)

## Chronologie (heure locale)
- Début de la dégradation :
- Seuil de 2 % d'erreurs franchi :
- Détection possible par une alerte sur la vitesse de consommation :
- Fin :

## Impact
- Requêtes de la passerelle pendant la fenêtre :
- Erreurs 5xx de la passerelle (nombre, taux) :
- Budget d'erreurs du jour consommé par l'incident :
- Transactions refusées pour erreur technique :

## Mesures, outil par outil
| Indicateur | Kibana | Grafana | Attendu |
|---|---|---|---|
| Erreurs 5xx de la passerelle | | | |
| Taux d'erreurs sur la fenêtre | | | |
| Taux de la dernière demi-heure | | | |

## Cause observée
(Message d'erreur dominant, services touchés, ce qui oriente le diagnostic.)

## Actions
- Correctif :
- Supervision (alerte, tableau de bord) :
"""

M6 = module(
    "m6-synthese-evaluation",
    "Synthèse et évaluation",
    r"""
    Comparer Kibana et Grafana sur les mêmes données, choisir l'outil adapté à chaque besoin, puis mener une enquête complète sur INC-06 dans les deux outils et en rendre compte. Le quiz final porte sur l'ensemble du parcours.
    """,
    [
        "Expliquer les forces et les limites de Kibana et de Grafana, et pourquoi leurs chiffres diffèrent légèrement",
        "Choisir l'outil adapté à un besoin de recherche, de supervision ou de reporting",
        "Mener une enquête de bout en bout et rédiger un rapport d'incident chiffré",
    ],
    [
        lecon("comparer-kibana-grafana", "Kibana et Grafana : comparer pour choisir", 10, [
            texte(r"""
            Vous avez fait la même chose dans les deux outils : chercher la cause d'INC-01, mesurer la latence d'INC-02, construire le tableau de bord de la plateforme, alerter, exporter la configuration. Ce qui les distingue tient d'abord à **ce qu'ils interrogent**.

            | | Kibana | Grafana |
            |---|---|---|
            | Données | Documents dans Elasticsearch, son seul magasin | Toute [[source de données]] : Prometheus, Loki, Elasticsearch, bases SQL… |
            | Point fort | La recherche plein texte et l'analyse de documents : chaque requête, chaque événement, avec tous ses champs | Chaque [[série temporelle]] et le croisement de sources dans un même tableau de bord |
            | Langages | [[KQL]] pour filtrer, [[ES|QL]] pour calculer | [[PromQL]], [[LogQL]], et le langage de chaque source |
            | Visualisation | [[Lens]] : glisser-déposer, formules | Panneaux très réglables : unités, seuils, transformations |
            | Alertes | Règles, avec un [[connecteur]] par destination (selon la licence) | Règles sur toute source, un [[point de contact]] par destination, et des politiques de notification |
            | As code | Objets enregistrés exportés en NDJSON, réimportés par l'API | [[provisioning]] par fichiers lus au démarrage |
            | Coût d'une requête | Index inversé : rapide pour retrouver des documents | Métriques précalculées : très peu coûteuses sur de longues périodes |
            """),
            texte(r"""
            ### Pourquoi les chiffres diffèrent

            | Indicateur | Kibana (documents) | Grafana (métriques) |
            |---|---|---|
            | Disponibilité sur 24 h | 98,42 % : chaque requête comptée | 98,44 % : échantillons toutes les 30 s, `increase` extrapolé |
            | Erreurs 500 d'INC-01 | 27, nombre entier | 26,4 environ : extrapolation aux bords |
            | P95 d'INC-02 | 1 030 ms environ : durées exactes | 1,26 s environ : interpolation dans un seau |

            Aucun des deux n'a tort : ils ne mesurent pas la même chose. Les métriques **résument** à la source, ce qui les rend légères et durables, au prix de la précision ; les documents **conservent** le détail, ce qui coûte du stockage. Un écart de quelques centièmes de point ne mérite pas d'enquête ; un écart de plusieurs points, si : données manquantes, filtre différent, environnement oublié.
            """),
            encadre("a_retenir", r"""
            - **Enquêter** sur un incident précis, lire les messages, suivre un `trace_id` : les journaux, dans Kibana (ou Loki dans Grafana).
            - **Superviser** en continu, sur des semaines, à faible coût : les métriques, dans Grafana.
            - **Rendre compte** d'une activité métier au détail près (nombre exact de transactions refusées par motif) : les événements, dans Kibana.
            - **Un seul écran** qui croise métriques, journaux et données métier de sources différentes : Grafana.

            Beaucoup d'organisations utilisent les deux, chacune pour ce qu'elle fait le mieux. Grafana sait d'ailleurs interroger Elasticsearch comme une source de données.
            """),
            approfondir("Et les traces ?", r"""
            Le laboratoire s'arrête aux journaux, aux métriques et aux événements. Chaque [[trace]] distribuée complète le tableau : elle montre, pour une requête, le temps passé dans chaque service. Elastic les stocke avec son APM dans Elasticsearch ; Grafana propose Tempo, qui se branche comme Loki. Dans les deux cas, la clé est OpenTelemetry : instrumenter une fois, envoyer où l'on veut, par un [[collecteur]]. Le `trace_id` présent dans nos journaux est la porte d'entrée : il relie une ligne de journal à la trace complète.
            """, ["otel-signals", "otel-collector"]),
            references("kibana-dashboards", "grafana-dashboards", "otel-signals"),
        ]),
        association("choisir-l-outil", "Quel outil pour quel besoin ?", 4, r"""
        Associez chaque besoin à l'approche la plus adaptée dans le laboratoire.
        """, [
            ("Retrouver toutes les requêtes d'une transaction refusée hier soir", "Discover, recherche par transaction_id"),
            ("Afficher la disponibilité de la passerelle sur 30 jours, à faible coût", "Grafana sur les métriques Prometheus"),
            ("Compter exactement les transactions refusées par motif pour un comité mensuel", "ES|QL ou Lens sur les événements"),
            ("Être prévenu quand un service ne répond plus", "Règle d'alerte Grafana sur up"),
            ("Un écran d'astreinte qui croise métriques et journaux", "Tableau de bord Grafana avec Prometheus et Loki"),
        ], r"""
        Le détail exact vient des documents (Kibana) ; la tendance longue et l'alerte de disponibilité, des métriques (Grafana). L'écran d'astreinte mélange les deux sources dans Grafana.
        """),
        pratique("tp-transversal-inc06", "TP transversal : INC-06 de bout en bout", 30, r"""
        Mener l'enquête complète sur INC-06, la dégradation progressive du niveau de service : la mesurer dans Grafana puis dans Kibana, chiffrer la consommation du budget d'erreurs, montrer qu'une alerte sur la vitesse de consommation aurait prévenu plus tôt, et rédiger un rapport d'incident.
        """, [
            etape("Situer l'incident", r"""
            ```bash
            ./lab.sh attendu INC-06
            ```

            Notez la fenêtre (heure locale), le message d'erreur dominant et le taux d'erreurs par demi-heure. Gardez ces chiffres pour le contrôle final, sans les recopier dans vos mesures.

            Dans la suite, « caler la période » veut dire saisir des dates précises : dans Grafana, cliquez sur le sélecteur de période et remplissez **From** et **To** (format `2026-12-10 13:00:00`), puis **Apply time range** ; dans Kibana, sélecteur de période › **Custom range**. Les guides en images des modules 4 et 5 montrent ces écrans.
            """),
            etape("Grafana : la tendance et le budget", r"""
            ```bash
            ./lab.sh demarrer grafana
            ```

            Ouvrez Grafana (http://localhost:3000), menu de gauche › **Explore**, source **Prometheus**, mode **Code**. Calez la période sur l'incident, en commençant une heure avant son début. Collez la requête, puis exécutez (bouton bleu) ; sous le champ, **Options** doit indiquer **Type: Range** :

            ```text
            (
              sum(rate(lab_http_requests_total{service="api-gateway", environment="production", status=~"5.."}[30m]))
              /
              sum(rate(lab_http_requests_total{service="api-gateway", environment="production"}[30m]))
            ) / (1 - 0.995)
            ```

            C'est la vitesse de consommation du budget sur 30 minutes. Pour la comparer à la même vitesse sur 5 minutes, cliquez sur **Add query** (sous la requête A) : une requête B apparaît. Collez-y la même requête en remplaçant les deux `[30m]` par `[5m]`, puis exécutez. Pour distinguer les deux courbes, réglez dans chaque requête **Options** › **Legend** › **Custom** : `30 minutes` et `5 minutes`.
            """, r"""
            La courbe sur 30 minutes monte régulièrement pendant la fenêtre et dépasse 6 dans la dernière demi-heure ; celle sur 5 minutes est plus irrégulière. Toutes deux retombent sous 1 après la fin de l'incident.
            """),
            etape("Grafana : quand une alerte aurait-elle sonné ?", r"""
            Sur la même courbe, repérez :

            - l'heure où le **taux** d'erreurs franchit 2 % (le seuil de la règle du TP-GRA-05), c'est-à-dire une vitesse de 4 ;
            - l'heure où la vitesse sur 30 minutes dépasse **2**, en même temps que celle sur 5 minutes (une alerte à deux fenêtres, réglée pour un budget journalier).

            Survolez la courbe : l'infobulle donne l'heure et la valeur de chaque point.

            Puis le nombre d'erreurs sur toute la fenêtre : calez la fin de la période sur la fin de l'incident, remplacez la requête A par celle-ci, supprimez la requête B (icône de corbeille de la requête), et dans **Options** de la requête A, choisissez **Type** : **Instant** ; la valeur s'affiche dans le tableau sous le graphique :

            ```text
            sum(increase(lab_http_requests_total{service="api-gateway", environment="production", status=~"5.."}[2h]))
            ```
            """, r"""
            L'alerte à deux fenêtres franchit son seuil dans la première demi-heure de l'incident, bien avant le seuil fixe de 2 %. Le nombre d'erreurs est proche de la somme des erreurs 5xx de la passerelle dans `./lab.sh attendu INC-06`.
            """),
            etape("Kibana : compter exactement et trouver la cause", r"""
            ```bash
            ./lab.sh demarrer kibana
            ```

            Cette commande arrête la branche Grafana : terminez les étapes Grafana avant. Ouvrez Kibana (http://localhost:5601), menu ☰ › **Discover**, **Query in ES|QL** (en haut à droite). Calez la période sur la fenêtre d'INC-06 (**Custom range**). Effacez l'éditeur, collez la requête, puis **Search** :

            ```text
            FROM lab-logs
            | WHERE service == "api-gateway" AND environment == "production"
            | STATS requetes = COUNT(*),
                    erreurs = COUNT(*) WHERE status_code >= 500
              BY tranche = BUCKET(@timestamp, 30 minutes)
            | EVAL taux = ROUND(100.0 * erreurs / requetes, 2)
            | SORT tranche
            ```

            Le résultat s'affiche en tableau sous l'éditeur, une ligne par demi-heure. Recommencez en supprimant les lignes `BY tranche = …` et `SORT tranche` pour obtenir le total de la fenêtre, et enfin les messages :

            ```text
            FROM lab-logs
            | WHERE service == "api-gateway" AND environment == "production" AND status_code >= 500
            | STATS n = COUNT(*) BY message
            | SORT n DESC
            | LIMIT 5
            ```
            """, r"""
            Un taux qui croît d'une tranche à l'autre (les tranches de Kibana sont calées sur les demi-heures de l'horloge, celles d'`attendu` sur le début de l'incident : les valeurs diffèrent un peu, la tendance est la même). Les messages dominants sont « Upstream … connection reset by peer », répartis sur les trois services en aval.
            """),
            etape("Kibana : l'effet sur le métier", r"""
            ```text
            FROM lab-events
            | WHERE environment == "production" AND event_type == "transaction_refusee"
            | STATS n = COUNT(*) BY reason
            | SORT n DESC
            ```
            """, r"""
            Les mêmes nombres que la ligne « Refus par motif » d'`attendu` : les refus pour `erreur_technique` sont nettement plus nombreux que d'habitude sur deux heures.
            """),
            etape("Rédiger le rapport", r"""
            Téléchargez `rapport-incident-inc06.md` (ci-dessus) et remplissez-le avec **vos** mesures : chronologie, impact, tableau Kibana / Grafana / attendu, cause observée, actions. Calculez la part du budget journalier consommée par l'incident : erreurs de la fenêtre ÷ budget du jour (ligne SLO d'`attendu`).
            """),
        ], [
            "J'ai tracé la vitesse de consommation du budget sur deux fenêtres dans Grafana",
            "J'ai montré qu'une alerte à deux fenêtres aurait sonné avant le seuil fixe de 2 %",
            "J'ai compté exactement les erreurs et trouvé le message dominant dans Kibana",
            "J'ai relié l'incident aux refus de transactions pour erreur technique",
            "Mon rapport compare Kibana, Grafana et les valeurs attendues, et explique les écarts",
        ], environnement=r"""
        - Le laboratoire installé, avec ses deux branches : on passe de l'une à l'autre avec `./lab.sh demarrer`.
        - Les acquis des modules 4 et 5 : Discover et ES|QL, Explore et PromQL. Les guides en images de ces modules (« Guide en images : Explore », « Guide en images : vues de données et Discover ») restent accessibles depuis leur sommaire.
        """, fichiers=[
            fichier("rapport-incident-inc06.md", "texte", "Modèle de rapport d'incident à compléter", MODELE_RAPPORT),
        ], solution=solution("Corrigé", r"""
        Avec le jeu de données par défaut (graine `20261210`), sur la fenêtre de deux heures :

        - **Passerelle** : environ 15 900 requêtes et un peu plus de 400 erreurs 5xx, soit environ 2,7 % (vitesse moyenne de 5,4) ; plus de 350 de ces erreurs sont des 502 « connection reset by peer ».
        - **Par demi-heure** : environ 1,4 %, 2 %, 3 % et 4,4 % : la vitesse de consommation passe de 2,7 à 8,8.
        - **Budget** : environ 413 erreurs autorisées par jour (0,5 % des requêtes) ; l'incident en consomme à lui seul plus de 100 %.
        - **Détection** : le seuil fixe de 2 % sur 5 minutes n'est franchi durablement qu'entre 30 minutes et une heure après le début ; une alerte à deux fenêtres (30 minutes et 5 minutes au-dessus de 2) sonne dans la première demi-heure.
        - **Métier** : environ 60 refus pour erreur technique en deux heures, contre une quinzaine sur deux heures en temps normal.
        - **Écarts entre outils** : Kibana compte exactement ; Grafana extrapole (`increase`) ; quelques erreurs d'écart sont normales. Un écart plus grand vient en général d'une fenêtre mal calée.
        - **Actions** : corriger la cause réseau ; remplacer la règle à seuil fixe par une alerte sur la vitesse de consommation à deux fenêtres ; ajouter au tableau de bord un panneau « Budget d'erreurs restant ».

        Vos nombres exacts sont ceux d'`attendu` : ils dépendent de l'heure d'installation, pas de la graine seule.
        """, ["sre-alerting-slo", "sre-slo"]), refs=["sre-alerting-slo", "esql", "promql"]),
        scenario("evaluation-revue-supervision", "Évaluation : la revue de supervision", 6, r"""
        Vous rejoignez l'équipe d'exploitation d'une nouvelle application. Votre responsable vous demande une revue de la supervision en place avant la mise en production, dans une semaine.
        """, "n1", {
            "n1": (r"""
            Le tableau de bord existant compte 38 panneaux : CPU de chaque machine, mémoire, nombre de requêtes, sans unité ni seuil. Par quoi commencez-vous ?
            """, [
                choix("Je définis avec le métier un SLI et un SLO, puis je réorganise le tableau de bord autour de RED et du budget d'erreurs, du général au détail", 2,
                      "Un tableau de bord sert un public et une question. Le niveau de service d'abord, le détail ensuite.", "n2"),
                choix("J'ajoute des panneaux pour couvrir ce qui manque", 0,
                      "38 panneaux sans hiérarchie sont déjà illisibles : en ajouter n'aide personne.", "n2"),
                choix("Je mets des seuils de couleur sur tous les panneaux existants", 1,
                      "Utile, mais sans indicateur de niveau de service, on colore des chiffres qui ne disent pas si les utilisateurs souffrent.", "n2"),
            ]),
            "n2": (r"""
            Il existe 25 règles d'alerte, dont 12 sur le CPU au-dessus de 70 %. L'astreinte reçoit une quarantaine de notifications par semaine et n'en traite presque aucune. Que proposez-vous ?
            """, [
                choix("Garder peu d'alertes, sur les symptômes vus par les utilisateurs (disponibilité, budget d'erreurs, service injoignable), chacune avec une consigne et un lien vers le tableau de bord", 2,
                      "Une alerte doit être actionnable. Les causes (CPU) se regardent dans le tableau de bord pendant l'enquête.", "n3"),
                choix("Baisser le seuil CPU à 60 % pour être prévenu plus tôt", 0,
                      "Plus de bruit, plus de fatigue d'alerte : les vraies alertes seront ignorées.", "n3"),
                choix("Envoyer les alertes CPU sur un canal que personne ne surveille", 1,
                      "Cela réduit le bruit, mais ces règles ne servent alors à rien : mieux vaut les supprimer ou les transformer.", "n3"),
            ]),
            "n3": (r"""
            Tableaux de bord et règles ont été créés à la main dans l'interface, sur l'instance de production seulement. Que recommandez-vous ?
            """, [
                choix("Les exporter dans des fichiers versionnés (NDJSON pour Kibana, provisioning pour Grafana), relus avant application, avec des sources aux uid fixes", 2,
                      "La configuration as code rend la supervision reproductible, relisible et restaurable.", "n4"),
                choix("Faire une capture d'écran de chaque tableau de bord pour la documentation", 0,
                      "Une capture ne se réimporte pas. Après la perte de l'instance, tout serait à refaire.", "n4"),
                choix("Sauvegarder la base de Grafana une fois par mois", 1,
                      "Mieux que rien, mais rien n'est relu ni versionné, et une restauration écrase les changements du mois.", "n4"),
            ]),
            "n4": (r"""
            La direction veut un rapport mensuel de disponibilité et le nombre exact de transactions refusées par motif. Où le construisez-vous ?
            """, [
                choix("Disponibilité depuis les métriques, transactions refusées depuis les événements dans Kibana, en précisant la méthode de calcul de chaque chiffre", 2,
                      "Chaque chiffre vient de la source qui le mesure le mieux, et la méthode écrite évite les débats sur les écarts.", "fin"),
                choix("Tout depuis les métriques Prometheus, c'est plus léger", 1,
                      "Léger, mais les compteurs extrapolés ne donnent pas des nombres exacts de transactions.", "fin"),
                choix("Une copie d'écran du tableau de bord d'astreinte", 0,
                      "Un tableau de bord d'astreinte ne répond pas aux questions d'une direction.", "fin"),
            ]),
        }, [
            (8, 3, "Revue exemplaire : niveau de service, alertes actionnables, configuration as code, et la bonne source pour chaque chiffre."),
            (5, 2, "Bonne revue, avec quelques choix à reprendre : relisez les leçons du module 3."),
            (0, 1, "Reprenez le module 3 (bonnes pratiques), puis refaites cette évaluation."),
        ]),
        quiz("quiz-final", "Évaluation finale", 15, [
            question("f1", "Quelle méthode décrit un service par son débit, ses erreurs et sa durée ?", [
                ("RED", True), ("USE", False), ("SLA", False)],
                "RED : Rate, Errors, Duration. USE (utilisation, saturation, erreurs) s'applique aux ressources.", refs=["red-method"]),
            question("f2", "Avec un SLO de 99,5 % sur 100 000 requêtes par jour, quel est le budget d'erreurs journalier ?", [
                ("500 requêtes", True), ("5 000 requêtes", False), ("50 requêtes", False)],
                "0,5 % de 100 000 = 500.", refs=["sre-slo"]),
            question("f3", "Une saturation des ressources se repère d'abord avec :", [
                ("La méthode USE, par exemple les connexions utilisées rapportées à la taille du pool", True),
                ("Le nombre de requêtes par seconde", False),
                ("Le taux de transactions acceptées", False)],
                "Pendant INC-03, le pool de connexions de customer-service à 100 % explique les erreurs 503.", refs=["use-method"]),
            question("f4", "Pourquoi éviter une étiquette `trace_id` dans Prometheus ou Loki ?", [
                ("Elle crée une série ou un flux par valeur : la cardinalité explose", True),
                ("Les identifiants ne sont pas des chaînes valides", False),
                ("Prometheus trie mal les identifiants", False)],
                "Les identifiants restent dans le contenu des journaux et se filtrent à la requête.", refs=["prometheus-naming", "loki-labels"]),
            question("f5", "Quelle requête KQL retrouve les erreurs serveur de payment-service ?", [
                ("`service : \"payment-service\" and status_code >= 500`", True),
                ("`service = payment-service AND status_code > 499`", False),
                ("`{service=\"payment-service\"} |= \"500\"`", False)],
                "La troisième est du LogQL ; la deuxième n'est pas la syntaxe KQL.", refs=["kibana-kql"]),
            question("f6", "Que fait cette requête ES|QL : `FROM lab-logs | STATS n = COUNT(*) BY service | SORT n DESC` ?", [
                ("Elle compte les lignes de journal par service, du plus grand nombre au plus petit", True),
                ("Elle affiche les 10 premières lignes de chaque service", False),
                ("Elle calcule le débit par seconde de chaque service", False)],
                "`STATS … BY` agrège, `SORT … DESC` trie par ordre décroissant.", refs=["esql"]),
            question("f7", "Dans Kibana, quel objet faut-il avant de pouvoir explorer un index dans Discover ou Lens ?", [
                ("Une vue de données", True), ("Un connecteur", False), ("Une règle", False)],
                "La vue de données désigne les index et leur champ de temps.", refs=["kibana-data-views"]),
            question("f8", "Quelle requête PromQL donne le débit de requêtes par service ?", [
                ("`sum by (service) (rate(lab_http_requests_total[5m]))`", True),
                ("`sum by (service) (lab_http_requests_total)`", False),
                ("`rate(sum(lab_http_requests_total))`", False)],
                "`rate` s'applique au compteur avant l'agrégation.", refs=["promql"]),
            question("f9", "Le P95 calculé par `histogram_quantile` diffère de celui des journaux. Pourquoi ?", [
                ("L'histogramme ne connaît que des seaux : le centile est interpolé", True),
                ("Prometheus perd des requêtes", False),
                ("Les journaux arrondissent les durées", False)],
                "Les journaux gardent chaque durée exacte ; l'histogramme les range par tranches.", refs=["prometheus-histograms"]),
            question("f10", "Quelle requête LogQL compte les rejets par service sur 5 minutes ?", [
                ("`sum by (service) (count_over_time({job=\"lab-app\"} |= \"exhausted\" [5m]))`", True),
                ("`count({job=\"lab-app\"} |= \"exhausted\")`", False),
                ("`sum by (service) (rate(lab_http_requests_total[5m]))`", False)],
                "`count_over_time` compte les lignes sur une fenêtre ; la troisième est du PromQL.", refs=["logql"]),
            question("f11", "Quelle visualisation pour comparer le nombre de transactions refusées par motif sur une journée ?", [
                ("Des barres, triées, avec un axe qui part de zéro", True),
                ("Un camembert à douze parts", False),
                ("Une jauge", False)],
                "Les barres comparent des catégories ; l'axe à zéro garde les proportions.", refs=["kibana-lens"]),
            question("f12", "Quelles pratiques rendent une alerte actionnable ?", [
                ("Elle porte sur un symptôme vu par les utilisateurs", True),
                ("Elle contient une consigne ou un lien vers le tableau de bord", True),
                ("Elle se déclenche au premier pic, sans durée de maintien", False),
                ("Elle est envoyée à toute l'entreprise", False)],
                "Symptôme, consigne, durée de maintien et bon destinataire : sinon, fatigue d'alerte.", refs=["sre-monitoring"]),
            question("f13", "Pourquoi alerter sur la vitesse de consommation du budget d'erreurs, sur deux fenêtres ?", [
                ("Pour détecter tôt une dégradation lente sans sonner sur un pic isolé", True),
                ("Pour réduire le volume de métriques stockées", False),
                ("Parce que Grafana ne gère pas les seuils fixes", False)],
                "C'est ce qu'INC-06 montre : le seuil fixe sonne tard, la vitesse de consommation tôt.", refs=["sre-alerting-slo"]),
            vrai_faux("f14", "Dans Grafana, un silence désactive les règles d'alerte qu'il concerne.", False,
                "Les règles continuent d'être évaluées ; seules les notifications sont retenues.", refs=["grafana-alerting"]),
            question("f15", "Comment réinstaller les tableaux de bord Kibana sur une nouvelle instance ?", [
                ("En important le fichier NDJSON des objets enregistrés, par l'interface ou l'API", True),
                ("En copiant le dossier de données de Kibana", False),
                ("En les recréant à partir de captures", False)],
                "L'export NDJSON emporte les vues de données, recherches, visualisations et tableaux de bord.", refs=["kibana-saved-objects"]),
            question("f16", "Qu'est-ce qui rend un tableau de bord Grafana portable d'une instance à l'autre ?", [
                ("Des sources de données déclarées par fichier avec des uid fixes", True),
                ("Le même mot de passe administrateur", False),
                ("Le même nom de dossier", False)],
                "Les panneaux désignent leurs sources par uid.", refs=["grafana-provisioning"]),
            question("f17", "Kibana et Grafana donnent 98,42 % et 98,44 % de disponibilité sur 24 heures. Que concluez-vous ?", [
                ("C'est normal : comptage exact d'un côté, échantillons et extrapolation de l'autre", True),
                ("Une des deux sources perd des données, il faut enquêter", False),
                ("Grafana arrondit mal les pourcentages", False)],
                "Un écart de quelques centièmes de point s'explique par la méthode de mesure.", refs=["prometheus-storage"]),
            question("f18", "Quel outil choisir pour suivre la disponibilité d'un service sur plusieurs mois, à faible coût ?", [
                ("Grafana sur des métriques Prometheus", True), ("Discover sur les journaux bruts", False), ("Une recherche plein texte", False)],
                "Les métriques résument à la source : elles coûtent peu sur de longues périodes.", refs=["prometheus-storage"]),
            question("f19", "Pourquoi les versions du laboratoire sont-elles figées par empreinte (`@sha256:…`) ?", [
                ("Pour que chacun obtienne exactement les mêmes images, même si une étiquette est republiée", True),
                ("Pour accélérer le téléchargement", False),
                ("Parce que `latest` est interdit par Docker", False)],
                "Une étiquette peut être déplacée ; une empreinte désigne une image précise.", refs=["compose-profiles"]),
            question("f20", "Quel composant du laboratoire lit les fichiers de journaux et les envoie à Loki ?", [
                ("Alloy", True), ("Prometheus", False), ("Kibana", False)],
                "Alloy est le collecteur de Grafana ; dans la branche Kibana, un petit programme d'ingestion envoie les mêmes fichiers à Elasticsearch.", refs=["alloy"]),
        ], seuil=0.7, tirage=15),
        lecon("cloture", "Et maintenant ?", 3, [
            texte(r"""
            Vous savez maintenant chercher, mesurer, montrer et alerter avec Kibana et Grafana, et garder tout cela dans des fichiers. Pour aller plus loin :

            - **Sur vos applications** : reprenez la démarche du module 3. Un [[SLI]] et un [[SLO]] par service exposé, un tableau de bord par public, peu d'alertes et toutes actionnables, et la configuration dans Git.
            - **Les traces** : instrumenter une application avec OpenTelemetry et explorer ses traces dans Elastic APM ou Grafana Tempo.
            - **Les alertes sur le budget** : généraliser l'alerte à deux fenêtres du TP transversal à vos propres SLO.
            - **Réduire le [[MTTR]]** : relier alertes, tableaux de bord et consignes d'intervention, pour que l'astreinte sache quoi faire à la première notification.

            Le laboratoire reste sur votre poste : `./lab.sh scenario` rejoue les incidents à volonté, et `./lab.sh reinitialiser tout` le remet à neuf. Pour libérer la place, `./lab.sh arreter`, puis `docker compose down -v` dans son dossier.

            Un avis sur ce parcours ? Notez-le depuis sa vue d'ensemble, et signalez tout problème avec le bouton sous chaque activité.
            """),
            references("otel-collector", "sre-monitoring"),
        ]),
    ],
)
