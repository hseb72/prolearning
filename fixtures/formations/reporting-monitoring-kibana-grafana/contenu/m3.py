"""Module 3 : bonnes pratiques."""

from outils import (approfondir, association, choix, encadre, lecon, module, question, quiz, references, scenario, texte, vrai_faux)

M3 = module(
    "m3-bonnes-pratiques",
    "Bonnes pratiques",
    r"""
    Ce qui fait un bon indicateur, un bon tableau de bord et une bonne alerte, quel que soit l'outil : méthodes RED et USE, SLO et budget d'erreurs, choix des visualisations, alertes actionnables et configuration versionnée. Ces règles servent de grille de lecture pour les modules Kibana et Grafana.
    """,
    [
        "Choisir des indicateurs avec les méthodes RED et USE et les quatre signaux d'or",
        "Définir un SLI et un SLO, calculer un budget d'erreurs et sa consommation",
        "Concevoir un tableau de bord pour un public et une question précis",
        "Choisir la visualisation juste et éviter les pièges (moyennes, compteurs bruts, axes trompeurs)",
        "Écrire des alertes actionnables, sans fatigue d'alerte",
        "Traiter tableaux de bord et alertes comme du code : exportés, versionnés, relus",
    ],
    [
        lecon("choisir-ses-indicateurs", "Choisir ses indicateurs : RED, USE, signaux d'or", 12, [
            texte(r"""
            Un service peut produire des centaines de métriques. Trois méthodes aident à retenir celles qui comptent.

            ### RED, pour les services qui reçoivent des requêtes

            | Lettre | Indicateur | Dans le laboratoire |
            |---|---|---|
            | **R**ate | Débit : requêtes par seconde | `rate(lab_http_requests_total[5m])` |
            | **E**rrors | Part des requêtes en erreur | requêtes de statut 5xx / toutes les requêtes |
            | **D**uration | Durée des requêtes, en centiles | P95 de `lab_http_request_duration_seconds` |

            RED décrit ce que **vit l'utilisateur** du service. C'est la première ligne de tout tableau de bord de service.

            ### USE, pour les ressources

            Pour chaque ressource (processeur, mémoire, disque, pool de connexions) : **U**tilisation (part du temps ou de la capacité occupée), **S**aturation (travail en attente), **E**rreurs. Dans le laboratoire, `lab_db_connections_in_use / lab_db_connections_max` mesure l'utilisation du pool de connexions ; à 100 %, il y a saturation, et les requêtes échouent (INC-03).

            ### Les quatre signaux d'or

            Le livre *Site Reliability Engineering* de Google en retient quatre : **latence**, **trafic**, **erreurs**, **saturation**. C'est RED, plus la saturation de USE.
            """),
            encadre("a_retenir", r"""
            RED regarde le service de l'extérieur (le **symptôme** que subit l'utilisateur), USE regarde ses ressources de l'intérieur (la **cause** probable). On alerte sur les symptômes ; on diagnostique avec les causes.
            """),
            texte(r"""
            ### Du technique au métier : SLI, SLO, SLA

            - Un **[[SLI]]** est un indicateur mesuré : « part des requêtes de l'`api-gateway` sans erreur 5xx ».
            - Un **[[SLO]]** est l'objectif fixé sur ce SLI : « 99,5 % sur une journée glissante ».
            - Un **[[SLA]]** est l'engagement contractuel, en général moins exigeant que le SLO interne, pour garder une marge.

            Le **[[budget d'erreurs]]** est ce que le SLO autorise à échouer. Dans le laboratoire, l'`api-gateway` reçoit environ 82 000 requêtes de production par jour : un SLO de 99,5 % autorise 0,5 % d'échecs, soit **environ 410 erreurs par jour**.

            La **consommation du budget** rapporte les erreurs constatées au budget : 205 erreurs, c'est 50 % du budget ; 1 300 erreurs, plus de 300 %. Sur l'historique du laboratoire, les incidents INC-05 et INC-06 suffisent à dépasser le budget de la journée : `./lab.sh attendu` vous donne le chiffre exact.
            """),
            encadre("exemple", r"""
            Disponibilité mesurée sur 24 h : 98,43 %. Objectif : 99,5 %.

            - Taux d'échec : 1 − 0,9843 = 1,57 %.
            - Budget : 1 − 0,995 = 0,5 %.
            - Consommation : 1,57 / 0,5 = **314 %** : le budget de la journée est épuisé plus de trois fois.
            """, "Calculer la consommation du budget"),
            approfondir("Pourquoi des centiles plutôt qu'une moyenne ?", r"""
            Une moyenne cache les cas extrêmes : si 95 requêtes prennent 100 ms et 5 prennent 4 secondes, la moyenne vaut 295 ms, une valeur que personne n'a vécue. Le [[centile]] P95 (la durée que 95 % des requêtes ne dépassent pas) et le P99 décrivent ce que subissent les utilisateurs les moins bien servis, souvent les plus gros clients, ceux qui font le plus de requêtes. Attention : un centile ne s'additionne pas et ne se moyenne pas. Le P95 global n'est pas la moyenne des P95 des services ; il faut le recalculer à partir des données brutes (dans Elasticsearch) ou des seaux d'histogramme (dans Prometheus).
            """, ["prometheus-histograms"]),
            references("red-method", "use-method", "sre-monitoring", "sre-slo"),
        ]),
        lecon("concevoir-un-tableau-de-bord", "Concevoir un tableau de bord", 12, [
            texte(r"""
            Un tableau de bord répond à **une question**, pour **un public**. Avant d'ajouter le premier panneau, écrivez les deux en une phrase : « L'astreinte doit voir en cinq secondes si la plateforme de souscription rend le service attendu, et sinon quel service est en cause. »

            ### Trois niveaux, trois tableaux

            | Niveau | Public | Contenu | Période |
            |---|---|---|---|
            | Vue d'ensemble | Astreinte, management | Le SLO, les signaux RED de l'entrée, un voyant par service | 1 h à 24 h |
            | Service | Équipe du service | RED et USE du service, ses dépendances, ses erreurs récentes | 1 h à 7 j |
            | Rapport | Métiers, direction | Disponibilité, volumes, taux d'acceptation, tendances | Semaine, mois |

            On descend d'un niveau à l'autre par des **liens** (de la vue d'ensemble vers le service) et des **variables** (le service, l'environnement) plutôt qu'en copiant dix fois le même tableau.
            """),
            texte(r"""
            ### Règles de mise en page

            1. **Le plus important en haut à gauche.** L'œil lit en Z : les indicateurs de synthèse (SLO, taux d'erreurs) en première ligne, en grand.
            2. **Du général au détail.** Synthèse, puis courbes, puis tableaux et journaux.
            3. **Une unité sur chaque valeur.** « 244 » ne dit rien ; « 244 ms » si. Pourcentages en pourcentages, durées en secondes ou millisecondes.
            4. **Des seuils explicites.** Un voyant vert, orange ou rouge doit correspondre à un seuil décidé (le SLO), pas au goût du concepteur.
            5. **Peu de panneaux.** Au-delà de 12 à 15, personne ne lit plus rien. Ce qui n'aide pas à décider s'en va, ou va dans un tableau de détail.
            6. **La même échelle de temps partout**, et la période affichée visible.
            7. **Des titres qui disent ce que l'on voit** : « Taux d'erreurs 5xx par service », pas « Graphique 3 ».
            """),
            encadre("attention", r"""
            La couleur ne doit jamais porter seule l'information : 8 % des hommes distinguent mal le rouge du vert. Doublez-la d'un texte (« Dégradé »), d'une valeur et d'un seuil lisible. Préférez des palettes adaptées et des contrastes suffisants, en thème clair comme en sombre.
            """, "Accessibilité"),
            approfondir("Les indicateurs de vanité", r"""
            Un indicateur de vanité monte toujours et rassure, mais n'aide à aucune décision : « nombre total de requêtes depuis le démarrage », « nombre de lignes de journal ». Posez la question : « Si cette valeur change, qu'est-ce que je fais ? » Sans réponse, le panneau n'a pas sa place sur un tableau de bord d'exploitation. Un total peut avoir sa place dans un rapport, s'il est rapporté à une période et comparé à la précédente.
            """),
            references("grafana-dashboards", "kibana-dashboards"),
        ]),
        lecon("visualisations-justes", "Choisir la bonne visualisation", 12, [
            texte(r"""
            | Pour montrer… | Visualisation | Exemple dans le laboratoire |
            |---|---|---|
            | Une valeur et son état | Valeur unique (*stat*, *metric*) avec seuils | Disponibilité sur 24 h |
            | Une évolution dans le temps | Courbes | Latence P95 par service |
            | Des volumes qui s'additionnent | Barres empilées dans le temps | Requêtes par classe de statut |
            | Une répartition à un instant | Barres horizontales (le camembert, au-delà de 4 parts, se lit mal) | Refus par motif |
            | Le détail à lire | Tableau | Messages d'erreur les plus fréquents |
            | Une distribution | Histogramme, carte de chaleur | Durées des requêtes |
            | Le texte brut | Panneau de journaux | Les erreurs récentes |
            """),
            texte(r"""
            ### Cinq pièges

            - **Afficher un compteur brut.** `lab_http_requests_total` grimpe sans cesse : la courbe ne montre que le temps qui passe. Il faut son débit (`rate`) ou sa hausse sur une période (`increase`).
            - **Moyenner des taux ou des centiles.** La moyenne des taux d'erreurs de quatre services n'est pas le taux d'erreurs de la plateforme : il faut diviser la somme des erreurs par la somme des requêtes.
            - **Empiler ce qui ne s'additionne pas.** Empiler des latences ou des pourcentages n'a pas de sens.
            - **Tronquer l'axe sans le dire.** Un axe qui commence à 98 % transforme une variation de 0,1 point en précipice. Si c'est voulu (un SLO à 99,5 %), affichez la ligne de l'objectif.
            - **Laisser l'outil choisir l'intervalle.** Une courbe calculée par tranches de 30 secondes sur 30 jours est illisible ; une tranche d'une heure sur 15 minutes est vide. Kibana et Grafana adaptent l'intervalle à la période : gardez ce réglage automatique, mais vérifiez-le sur les panneaux de rapport.
            """),
            encadre("a_retenir", r"""
            Un ratio se calcule toujours à partir des totaux : **somme des erreurs ÷ somme des requêtes**, sur la même fenêtre. C'est vrai dans une formule Lens comme dans une requête PromQL.
            """),
            approfondir("Pourquoi deux outils ne donnent-ils jamais exactement le même chiffre ?", r"""
            Kibana calcule sur les documents bruts : il compte exactement les lignes de journal de la période. Prometheus calcule sur des échantillons prélevés toutes les 15 secondes (30 dans l'historique du laboratoire) : `increase()` extrapole aux bords de la fenêtre, et `histogram_quantile()` interpole à l'intérieur d'un seau. Sur le même incident, vous trouverez donc 27 erreurs dans Kibana et 26,4 dans Prometheus, un P95 de 1 030 ms dans les journaux et de 1,26 s dans l'histogramme. Les deux sont justes, chacun selon sa méthode. Ce qui compte, en exploitation, c'est la tendance et l'ordre de grandeur ; en reporting contractuel, c'est de fixer une fois pour toutes la source et la méthode de calcul.
            """, ["prometheus-histograms"]),
            references("grafana-panels", "kibana-lens"),
        ]),
        lecon("alerter-sans-epuiser", "Des alertes utiles, sans fatigue d'alerte", 12, [
            texte(r"""
            Une alerte réveille quelqu'un. Elle doit donc être **actionnable** : celui qui la reçoit sait quoi regarder et quoi faire. Une alerte dont la réponse est « attendre que ça passe » est une alerte à supprimer.

            ### Alerter sur les symptômes

            Alertez sur ce que subit l'utilisateur (taux d'erreurs, latence, indisponibilité, consommation du budget d'erreurs), pas sur chaque cause possible (processeur à 80 %, mémoire à 70 %). Un processeur à 95 % qui ne dégrade aucun service n'est pas un incident ; une hausse de latence sans cause connue en est un. Les causes vont sur les tableaux de bord, où l'on enquête.

            ### Les réglages qui évitent le bruit

            | Réglage | Rôle | Exemple |
            |---|---|---|
            | Fenêtre d'évaluation | Lisser les pics isolés | taux d'erreurs sur 5 minutes |
            | Durée de maintien (*pending*, *for*) | Ne déclencher que si la condition dure | 2 minutes au-dessus du seuil |
            | Seuil de retour | Éviter le clignotement autour du seuil | alerte à 5 %, fin à 3 % |
            | Regroupement | Une notification par incident, pas par série | grouper par nom d'alerte |
            | Répétition | Rappeler sans harceler | toutes les 30 minutes tant que c'est actif |
            | Silence | Faire taire une maintenance prévue | fenêtre de maintenance |
            """),
            encadre("a_retenir", r"""
            Chaque alerte porte : un **titre** qui dit le symptôme, la **gravité**, le **périmètre** (service, environnement), la **valeur** constatée et le seuil, et un **lien** vers le tableau de bord ou la fiche réflexe. La personne d'astreinte ne doit pas avoir à chercher le contexte.
            """),
            texte(r"""
            ### La [[fatigue d'alerte]]

            Quand une équipe reçoit des dizaines d'alertes par jour, elle finit par toutes les ignorer, y compris la vraie. Trois indicateurs à suivre chaque mois : le nombre d'alertes par jour d'astreinte, la part d'alertes suivies d'une action, et le délai de prise en compte. Une alerte qui ne mène jamais à une action doit être revue : seuil, durée, ou suppression.

            ### Alerter sur le budget d'erreurs

            Plutôt qu'un seuil fixe, on peut alerter sur la **vitesse de consommation** du budget (*burn rate*) : à vitesse 1, le budget est épuisé exactement à la fin de la période ; à vitesse 14,4 sur une heure, il le sera en moins de deux jours sur un SLO de 30 jours. C'est la méthode recommandée par Google, que vous approcherez avec INC-06.
            """),
            approfondir("Le calcul du burn rate, en deux lignes", r"""
            Vitesse de consommation = taux d'erreurs observé ÷ taux d'erreurs autorisé. Avec un SLO de 99,5 % (0,5 % autorisé), un taux d'erreurs de 2 % pendant une heure donne une vitesse de 4 : à ce rythme, un budget journalier est consommé en 6 heures. Les recommandations courantes combinent deux fenêtres (par exemple 1 heure et 5 minutes) pour alerter vite sur les fortes dégradations sans se déclencher sur un pic isolé.
            """, ["sre-alerting-slo"]),
            references("sre-alerting-slo", "grafana-alerting", "kibana-alerting"),
        ]),
        lecon("configuration-as-code", "Tableaux de bord et alertes comme du code", 10, [
            texte(r"""
            Un tableau de bord construit à la main dans l'interface, sans sauvegarde, disparaît avec le serveur, change sans que personne ne sache qui l'a modifié, et ne se reproduit pas d'un environnement à l'autre. La [[configuration as code]] applique aux outils de supervision les pratiques du développement :

            1. **Construire** dans l'interface, c'est plus rapide pour concevoir ;
            2. **Exporter** au format texte (JSON pour Grafana, ndjson pour Kibana) ;
            3. **Versionner** dans Git, avec une relecture comme pour du code ;
            4. **Charger** automatiquement à chaque déploiement (le [[provisioning]] de Grafana, l'import d'objets Kibana).

            Les deux outils le permettent, de façon différente :

            | | Grafana | Kibana |
            |---|---|---|
            | Format | Un fichier JSON par tableau de bord | Un fichier ndjson (un objet par ligne : vues de données, visualisations, tableau de bord) |
            | Chargement | Fichiers lus au démarrage et surveillés (*provisioning*), ou API | Import dans Stack Management, ou API `_import` |
            | Sources, alertes | Fichiers YAML de provisioning | API, ou export et import des règles |
            | Identifiant stable | `uid` du tableau de bord | `id` de chaque objet |
            """),
            encadre("a_retenir", r"""
            Fixez les identifiants (`uid` dans Grafana, `id` dans Kibana) et gardez-les d'une version à l'autre : les liens entre tableaux de bord et les favoris des utilisateurs en dépendent. Un tableau de bord réimporté avec un nouvel identifiant est un **autre** tableau de bord.
            """),
            texte(r"""
            ### Conventions utiles

            - Un dossier (Grafana) ou un espace (Kibana) par équipe ou par domaine, et un propriétaire nommé pour chaque tableau de bord ;
            - un nommage stable : `[domaine] objet — public`, par exemple « Souscription — vue d'astreinte » ;
            - les seuils et objectifs écrits une fois, à un endroit, et repris partout ;
            - une revue annuelle : on supprime ce que personne n'a ouvert depuis six mois.

            Dans le laboratoire, Grafana charge déjà ses sources de données, son point de contact et le tableau de bord « Santé du laboratoire » depuis le dossier `config/grafana`. Vous y ajouterez votre propre tableau de bord au module 5, et vous ferez l'aller-retour export, réinitialisation, réimport dans Kibana au module 4.
            """),
            approfondir("Aller plus loin : générer les tableaux de bord", r"""
            Écrire du JSON de tableau de bord à la main devient vite pénible. Des outils permettent de les générer à partir de code : bibliothèques Jsonnet (Grafonnet), SDK Grafana Foundation, fournisseurs Terraform pour Grafana et pour Elastic. Ils apportent des fonctions réutilisables (« un panneau RED pour ce service ») et une vraie revue de code. Ils ne sont pas nécessaires pour commencer : l'export, le dépôt Git et le chargement automatique couvrent l'essentiel.
            """, ["grafana-provisioning", "kibana-saved-objects"]),
        ]),
        association("methodes-et-indicateurs", "À chaque indicateur sa méthode", 3, r"""
        Associez chaque indicateur du laboratoire à la lettre de méthode qu'il mesure.
        """, [
            ("Requêtes par seconde de payment-service", "RED : Rate (débit)"),
            ("Part des requêtes en statut 5xx", "RED : Errors (erreurs)"),
            ("P95 de la durée des requêtes", "RED : Duration (durée)"),
            ("Connexions utilisées / taille du pool", "USE : Utilisation"),
            ("Requêtes rejetées faute de connexion libre", "USE : Saturation"),
        ], r"""
        RED décrit le service vu par ses utilisateurs ; USE décrit ses ressources. Le pool de connexions à la base est une ressource : son taux d'occupation est l'utilisation, les requêtes qui attendent ou sont rejetées faute de connexion traduisent la saturation (INC-03).
        """),
        scenario("scenario-tableau-de-bord-direction", "La demande du directeur des opérations", 6, r"""
        Lundi matin, le directeur des opérations vous écrit : « Après l'incident de la semaine dernière, je veux un tableau de bord sur la plateforme de souscription. Mettez-y tout, qu'on ne rate plus rien. »
        """, "n1", {
            "n1": (r"""
            Par où commencez-vous ?
            """, [
                choix("Je lui demande quelles décisions il veut prendre avec ce tableau de bord, et à quelle fréquence il le regardera", 2,
                      "C'est la bonne entrée : un tableau de bord sert une question et un public. Il apprend qu'il le consultera chaque lundi en comité, pour décider où mettre l'effort.", "n2"),
                choix("Je duplique le tableau de bord d'astreinte, qui contient déjà toutes les métriques", 0,
                      "Le tableau d'astreinte répond à « est-ce que ça marche maintenant ? », à la minute. Le directeur veut des tendances et des engagements : il sera noyé.", "n2"),
                choix("J'ajoute toutes les métriques disponibles, il fera le tri", 0,
                      "« Tout » ne se lit pas. Au-delà d'une quinzaine de panneaux, plus personne ne regarde rien, et la seule question utile reste sans réponse.", "n2"),
            ]),
            "n2": (r"""
            Il veut savoir chaque semaine si les clients ont été bien servis, et ce que les incidents ont coûté. Que mettez-vous en première ligne ?
            """, [
                choix("La disponibilité de la semaine face au SLO de 99,5 %, le budget d'erreurs consommé et le taux de transactions acceptées", 2,
                      "Trois chiffres, chacun avec son objectif : la qualité de service, sa marge, et l'effet sur l'activité. C'est lisible en cinq secondes.", "n3"),
                choix("Le processeur et la mémoire de chaque service", 0,
                      "Ce sont des causes techniques, utiles à l'enquête, pas des résultats pour un comité de direction.", "n3"),
                choix("Le nombre total de requêtes traitées depuis le début de l'année", 1,
                      "Un volume peut figurer dans un rapport, mais rapporté à une période et comparé à la précédente. Seul, c'est un indicateur de vanité.", "n3"),
            ]),
            "n3": (r"""
            Pour la période, il hésite : « Mettez les dernières 15 minutes, comme l'astreinte. »
            """, [
                choix("Je propose la semaine écoulée, comparée à la précédente, avec un lien vers le tableau d'astreinte pour le temps réel", 2,
                      "La période suit l'usage : un comité hebdomadaire lit une semaine. Le lien permet de descendre au détail sans tout mélanger.", "fin"),
                choix("Je mets 15 minutes, c'est sa demande", 0,
                      "Le lundi matin, les 15 dernières minutes ne disent rien de la semaine. Reformuler le besoin fait partie du travail.", "fin"),
                choix("Je mets 24 heures, c'est un compromis", 1,
                      "C'est mieux que 15 minutes, mais une journée ne permet ni de comparer les semaines ni de voir un incident du mercredi.", "fin"),
            ]),
        }, [
            (6, 3, "Excellent : public, question et période d'abord, puis peu d'indicateurs, chacun avec son objectif."),
            (3, 2, "Bonne intuition, mais certains choix serviraient l'astreinte plutôt que la direction. Revoyez la leçon « Concevoir un tableau de bord »."),
            (0, 1, "Un tableau de bord commence par une question et un public. Reprenez la leçon « Concevoir un tableau de bord »."),
        ]),
        quiz("quiz-m3", "Quiz du module 3", 8, [
            question("q1", "Que mesure la lettre « D » de la méthode RED ?", [
                ("La durée des requêtes, en centiles", True), ("Le nombre de déploiements", False), ("La disponibilité", False), ("Le débit du disque", False)],
                "RED : Rate (débit), Errors (erreurs), Duration (durée).", refs=["red-method"]),
            question("q2", "Le SLO de l'api-gateway est de 99,5 % de requêtes sans erreur 5xx. Sur une journée de 80 000 requêtes, quel est le budget d'erreurs ?", [
                ("400 erreurs", True), ("40 erreurs", False), ("4 000 erreurs", False), ("995 erreurs", False)],
                "0,5 % de 80 000 = 400 erreurs.", refs=["sre-slo"]),
            question("q3", "La disponibilité constatée est de 99,7 % pour un SLO de 99,5 %. Quelle part du budget d'erreurs a été consommée ?", [
                ("60 %", True), ("30 %", False), ("0,2 %", False), ("140 %", False)],
                "Taux d'échec 0,3 % ; budget 0,5 % ; consommation 0,3 / 0,5 = 60 %."),
            question("q4", "Comment calculer le taux d'erreurs de la plateforme à partir de ses quatre services ?", [
                ("Somme des erreurs de tous les services ÷ somme de leurs requêtes", True),
                ("Moyenne des taux d'erreurs des quatre services", False),
                ("Taux d'erreurs le plus élevé des quatre", False)],
                "Un ratio se recalcule toujours à partir des totaux. La moyenne des taux donnerait autant de poids à un service peu sollicité qu'au plus chargé."),
            question("q5", "Lesquelles de ces alertes sont fondées sur un symptôme ?", [
                ("Taux d'erreurs 5xx de l'api-gateway supérieur à 5 % pendant 2 minutes", True),
                ("Latence P95 supérieure à 1 seconde pendant 5 minutes", True),
                ("Processeur de payment-service supérieur à 80 %", False),
                ("Mémoire de customer-service supérieure à 70 %", False)],
                "Erreurs et latence sont ce que vivent les utilisateurs. Le processeur et la mémoire sont des causes possibles, à observer sur un tableau de bord.", refs=["sre-monitoring"]),
            vrai_faux("q6", "Afficher `lab_http_requests_total` tel quel sur une courbe montre l'évolution du trafic.", False,
                "C'est un compteur : il ne fait que croître. Il faut afficher son débit (`rate`) ou sa hausse sur une période (`increase`).", refs=["prometheus-types"]),
            question("q7", "À quoi sert la durée de maintien (*pending period*, *for*) d'une règle d'alerte ?", [
                ("À ne déclencher que si la condition dure, pour ignorer les pics isolés", True),
                ("À retarder l'envoi de toutes les notifications d'une heure", False),
                ("À désactiver l'alerte pendant une maintenance", False)],
                "La condition doit rester vraie pendant toute la durée de maintien. Pour une maintenance prévue, on utilise un silence."),
            question("q8", "Pourquoi garder le même `uid` à un tableau de bord Grafana d'une version à l'autre ?", [
                ("Les liens et les favoris qui y mènent continuent de fonctionner", True),
                ("Grafana refuse d'importer un tableau de bord sans uid", False),
                ("Le uid fixe la période affichée", False)],
                "Un nouvel uid crée un autre tableau de bord : les liens vers l'ancien sont cassés. Même principe pour l'`id` des objets Kibana.", refs=["grafana-provisioning"]),
        ]),
    ],
)
