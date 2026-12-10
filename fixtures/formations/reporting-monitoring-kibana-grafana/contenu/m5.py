"""Module 5 : Grafana."""

from outils import (approfondir, association, choix, diapo, diaporama, encadre, etape, fiches, fichier_lab, lecon, module, pratique, question, quiz, references, scenario, solution, texte, vrai_faux)

AVANT_TP = r"""
- La branche Grafana du laboratoire tourne : `./lab.sh demarrer grafana`, puis `./lab.sh verifier` jusqu'à quatre « OK ».
- Grafana est ouvert sur http://localhost:3000 avec l'identifiant et le mot de passe écrits dans `.env` (par défaut `formation` / `formation-lab`).
- Les horaires des incidents sont sous la main : `./lab.sh attendu`.
- Le guide en images qui précède le TP montre chaque écran cité, avec des repères numérotés ; vous pouvez y revenir à tout moment depuis le sommaire du module.
"""

M5 = module(
    "m5-grafana",
    "Grafana",
    r"""
    Interroger, visualiser et alerter avec Grafana sur les métriques de Prometheus et les journaux de Loki : Explore, PromQL, LogQL, tableaux de bord et variables, règles d'alerte et notifications, puis provisioning par fichiers. Six unités, chacune avec sa démonstration commentée, et six travaux pratiques sur les incidents du laboratoire.
    """,
    [
        "Explorer métriques et journaux côte à côte dans Explore",
        "Écrire les requêtes PromQL essentielles : débit, taux d'erreurs, centiles, saturation",
        "Écrire des requêtes LogQL : filtrer, analyser le JSON, compter, calculer sur les journaux",
        "Construire un tableau de bord avec variables, unités, seuils et panneau de journaux",
        "Créer des règles d'alerte, les router vers un point de contact et les tester",
        "Déclarer tableaux de bord et alertes dans des fichiers chargés au démarrage",
    ],
    [
        # ---- Unité 1 -------------------------------------------------------
        lecon("gra-prise-en-main", "Prise en main : sources de données et Explore", 8, [
            texte(r"""
            Grafana n'interroge que ses sources de données (voir [[source de données]] dans le glossaire). Celles du laboratoire sont déclarées par fichier (`config/grafana/datasources.yaml`) :

            | Source | Type | Langage | Contenu |
            |---|---|---|---|
            | **Prometheus** (par défaut) | prometheus | [[PromQL]] | Les métriques des quatre services, job `lab` |
            | **Loki** | loki | [[LogQL]] | Les journaux : `{job="lab-app"}` et les événements : `{job="lab-events"}` |

            Elles apparaissent dans **Connections › Data sources** avec la mention *Provisioned* : on ne peut pas les modifier dans l'interface, seulement dans le fichier. C'est voulu : la configuration fait foi.

            ### Se repérer dans Grafana 13.4

            - **Dashboards** : les tableaux de bord, rangés par dossiers (le dossier *Laboratoire* contient « Santé du laboratoire ») ;
            - **Explore** : interroger une source sans construire de tableau de bord, pour enquêter ;
            - **Alerting** : **Alert rules**, **Notification configuration** (points de contact, politiques de notification, modèles), **Silences**, **Active notifications** ;
            - **Connections** : les sources de données.

            Le sélecteur de période et le bouton d'actualisation sont en haut à droite, comme dans Kibana.
            """),
            texte(r"""
            ### Explore

            Explore affiche un éditeur de requête et son résultat : courbes et tableau pour Prometheus, lignes de journal et histogramme pour Loki. Deux modes d'édition : **Builder** (on choisit la métrique, les étiquettes et les opérations dans des listes) et **Code** (on écrit la requête). Le Builder aide à découvrir ; le Code est plus rapide une fois le langage connu, et c'est lui que les corrigés utilisent.

            Le bouton **Split** ouvre un second volet, synchronisé sur la même période : les métriques à gauche, les journaux à droite, c'est la base de toute enquête dans Grafana.
            """),
            encadre("exemple", r"""
            1. **Explore**, source **Prometheus**, mode **Code**, période **Last 24 hours**. Requête : `up{job="lab"}`, puis **Run query**. Quatre séries à 1, une par service, sauf un creux à 0 pour `contract-service` : c'est INC-05 dans l'historique.
            2. **Split**. Dans le volet de droite, source **Loki**, requête :

            ```text
            {job="lab-app", service="api-gateway"} |= "unavailable"
            ```

            3. L'histogramme des journaux montre un bloc de lignes au même moment que le creux de `up` : « Upstream contract-service unavailable: connection refused ».
            4. Cliquer-glisser sur le creux, à gauche : les deux volets se resserrent ensemble sur le quart d'heure de l'incident.
            """, "Démonstration : voir INC-05 dans les métriques et dans les journaux"),
            approfondir("Pourquoi `up` est-il si précieux ?", r"""
            `up` n'est pas une métrique de l'application : Prometheus la crée lui-même pour chaque cible, à chaque lecture. Elle vaut 1 si la page `/metrics` a répondu, 0 sinon. C'est le signal d'indisponibilité le plus fiable, parce qu'il ne dépend pas de ce que l'application veut bien dire d'elle-même. Dans l'historique du laboratoire, `up` a été reconstitué par le générateur ; en direct, c'est bien Prometheus qui le calcule.
            """, ["prometheus-start"]),
            references("grafana-explore", "grafana-provisioning"),
        ]),
        diaporama("guide-explore", "Guide en images : Explore", 4, [
            diapo("gra-explore-prometheus", "1. Explore, avec une requête PromQL", r"""
            Explore de Grafana. Repère 1 : la source, Prometheus. Repère 2 : Builder ou Code, sur Code. Repère 3 : le champ de requête, sum by (service) (rate(lab_http_requests_total…)). Repère 4 : le bouton bleu d'exécution. Repère 5 : la période (horloge). Repère 6 : Split. Repère 7 : Add. Repère 8 : Query history. Dessous, quatre courbes, une par service, sur 24 heures.
            """, r"""
            Dans le menu de gauche, cliquez sur **Explore** (icône de boussole).

            - ① la **source** interrogée : cliquez et choisissez **Prometheus** (métriques) ou **Loki** (journaux) ;
            - ② **Code** : écrire la requête soi-même (**Builder** la construit avec des listes) ;
            - ③ le **champ de requête** : collez-y la requête du TP ;
            - ④ le bouton bleu (flèche circulaire) **exécute** la requête ; **Maj + Entrée** dans le champ fait de même ;
            - ⑤ la **période** : sur un écran étroit, Grafana n'affiche que l'horloge ; cliquez dessus pour choisir **Last 24 hours** ;
            - ⑥ **Split** ouvre un second volet à droite ;
            - ⑦ **Add** › **Add to dashboard** envoie la requête vers un tableau de bord ;
            - ⑧ **Query history** : les requêtes déjà lancées, que l'on peut marquer d'une étoile.

            Pour resserrer la période, cliquez-glissez horizontalement sur le graphique.
            """),
            diapo("gra-explore-split", "2. Deux volets : métriques à gauche, journaux à droite", r"""
            Explore en deux volets. À gauche, la source Prometheus (repère 1) et la requête up{job="lab"} : quatre séries à 1, avec un creux à 0 d'une des séries. À droite, la source Loki (repère 2) et la requête {job="lab-app", service="api-gateway"} |= "unavailable" (repère 3), avec l'histogramme « Logs volume » qui montre un bloc de lignes en rouge et la liste des lignes de journal. Repère 4 : le sélecteur de période du volet gauche, synchronisé avec celui de droite.
            """, r"""
            Après **Split**, chaque volet a sa propre source et sa propre requête :

            - ① à gauche, **Prometheus** ;
            - ② à droite, cliquez sur la liste des sources du nouveau volet et choisissez **Loki** (sur un écran étroit, la liste n'affiche que le logo de la source) ;
            - ③ la requête LogQL du volet droit ;
            - ④ les deux volets partagent la **même période** : un cliquer-glisser sur un graphique resserre les deux.

            Dans la liste des journaux (en bas à droite), cliquez sur une ligne pour afficher tous ses champs. la croix en haut du volet droit (infobulle *Close split pane*) referme le second volet.
            """),
        ], obligatoire=False),
        pratique("tp-gra-01-explorer", "TP-GRA-01 : explorer métriques et journaux", 15, r"""
        Prendre en main Explore : afficher le trafic et la disponibilité des services, retrouver INC-01 et INC-05 dans les métriques puis dans les journaux, et garder ses requêtes utiles.
        """, [
            etape("Le trafic des quatre services", r"""
            Diapositive 1 du guide en images :

            1. Menu de gauche › **Explore**.
            2. Liste des sources, en haut à gauche (repère ①) : **Prometheus**.
            3. À droite de l'éditeur, cliquez sur **Code** (repère ②).
            4. Période (repère ⑤) : **Last 24 hours**.
            5. Collez la requête dans le champ (repère ③), puis cliquez sur le bouton bleu (repère ④) :

            ```text
            sum by (service) (rate(lab_http_requests_total{environment="production"}[$__rate_interval]))
            ```
            """, r"""
            Quatre courbes en requêtes par seconde : l'`api-gateway` au-dessus (elle reçoit tout), puis `customer-service`, `contract-service` et `payment-service`. Le creux de la nuit et les pics de fin de matinée et d'après-midi sont nets.
            """),
            etape("Les erreurs serveur par service", r"""
            ```text
            sum by (service) (rate(lab_http_requests_total{environment="production", status=~"5.."}[$__rate_interval]))
            ```

            Remplacez la requête précédente dans le même champ, puis exécutez. Repérez le pic de `payment-service` (survolez la courbe : une infobulle donne l'heure et la valeur) et comparez son horaire avec INC-01 dans `./lab.sh attendu`.
            """),
            etape("Les journaux d'INC-01", r"""
            Diapositive 2 du guide en images : cliquez sur **Split** (repère ⑥ de la diapositive 1). Dans le nouveau volet de droite, choisissez la source **Loki**, cliquez sur **Code**, collez la requête et exécutez :

            ```text
            {job="lab-app", service="payment-service"} | json | status_code >= 500
            ```

            Resserrez la période sur le pic : dans le graphique de gauche, cliquez-glissez de part et d'autre du pic ; les deux volets suivent. Dans la liste des journaux à droite, cliquez sur une ligne : Grafana affiche tous ses champs JSON.
            """, r"""
            Les lignes portent le message « Unhandled exception while processing payment: NullPointerException in CardAuthorizer » ; l'histogramme des journaux a la même forme que le pic d'erreurs à gauche.
            """),
            etape("INC-05 dans les deux sources", r"""
            À gauche, `up{job="lab"}` ; à droite, `{job="lab-app", service="api-gateway"} |= "unavailable"`, sur 24 heures (période : **Last 24 hours**). Resserrez sur le creux de `contract-service` : c'est exactement l'écran de la diapositive 2.
            """, r"""
            Le creux de `up` dure 15 minutes, exactement la fenêtre d'INC-05 ; les journaux de la passerelle montrent des erreurs 502 pendant ce temps.
            """),
            etape("Garder ses requêtes", r"""
            1. Fermez le volet de droite : la croix en haut du volet (infobulle *Close split pane*).
            2. Cliquez sur **Query history** (repère ⑧) : vos requêtes y sont, de la plus récente à la plus ancienne. Marquez d'une étoile (☆) les deux plus utiles, puis refermez l'historique.
            3. Remettez la requête du trafic (étape 1) et exécutez-la.
            4. **Add** (repère ⑦) › **Add to dashboard**. Dans la fenêtre, gardez **New dashboard**, puis cliquez sur **Open dashboard** : Grafana ouvre un tableau de bord neuf avec ce panneau.
            5. Cliquez sur **Save** (en haut à droite). **Title** : « TP-GRA-01 — brouillon » ; **Folder** : **Laboratoire** ; puis **Save**.
            """),
        ], [
            "J'ai affiché le débit des quatre services en requêtes par seconde",
            "J'ai situé le pic d'erreurs d'INC-01 dans les métriques puis dans les journaux, en mode Split",
            "J'ai vu le creux de up pour contract-service pendant INC-05, et les 502 de la passerelle au même moment",
            "J'ai envoyé une requête d'Explore vers un nouveau tableau de bord",
        ], environnement=AVANT_TP, solution=solution("Pistes", r"""
        - **`No data`** : vérifiez la source choisie (une requête PromQL ne marche pas sur Loki, et inversement) et la période.
        - **Je ne trouve pas le sélecteur de période** : sur un écran étroit, Grafana le réduit à une horloge, à gauche de la flèche circulaire. Élargissez la fenêtre ou cliquez sur l'horloge.
        - **Le champ de requête n'accepte pas le collage** : vous êtes en mode **Builder**. Cliquez sur **Code**, à droite de l'éditeur.
        - **`parse error`** dans Loki : un sélecteur de flux `{…}` est obligatoire au début de toute requête LogQL, avec au moins une étiquette.
        - **Pourquoi `$__rate_interval` ?** C'est une variable de Grafana qui choisit une fenêtre adaptée à la période affichée et à l'intervalle de lecture de Prometheus. Elle évite les courbes vides ou hachées. Détails dans l'unité suivante.
        """, ["grafana-explore"]), refs=["grafana-explore"]),
        # ---- Unité 2 -------------------------------------------------------
        lecon("gra-promql", "PromQL : les requêtes essentielles", 12, [
            texte(r"""
            ### Sélectionner des séries

            ```text
            lab_http_requests_total{service="payment-service", status=~"5.."}
            ```

            Le nom de la métrique, puis des conditions sur chaque [[étiquette]] : `=` (égal), `!=` (différent), `=~` (expression régulière), `!~`. Le résultat est un **vecteur instantané** : la dernière valeur de chaque série.

            Avec une durée entre crochets, `[5m]`, on obtient un **vecteur sur une plage** : toutes les valeurs des 5 dernières minutes, pour chaque série. On ne l'affiche pas directement : on le passe à une fonction.

            ### Compteurs : `rate` et `increase`

            ```text
            rate(lab_http_requests_total[5m])        # par seconde, en moyenne sur 5 min
            increase(lab_http_requests_total[1h])    # hausse sur 1 heure
            ```

            `rate` donne un débit (requêtes par seconde), `increase` un nombre (requêtes en une heure) ; les deux gèrent la remise à zéro d'un [[compteur]] au redémarrage.

            ### Agréger

            ```text
            sum by (service) (rate(lab_http_requests_total[5m]))
            ```

            `sum`, `avg`, `max`, `min`, `count`, `topk(3, …)`, avec `by (étiquettes)` pour garder certaines dimensions, ou `without (étiquettes)` pour en retirer.
            """),
            texte(r"""
            ### Les quatre requêtes à savoir écrire

            | Indicateur | Requête |
            |---|---|
            | Débit | `sum by (service) (rate(lab_http_requests_total{environment="production"}[5m]))` |
            | Taux d'erreurs | `sum by (service) (rate(lab_http_requests_total{status=~"5.."}[5m])) / sum by (service) (rate(lab_http_requests_total[5m]))` |
            | Latence P95 | `histogram_quantile(0.95, sum by (service, le) (rate(lab_http_request_duration_seconds_bucket[5m])))` |
            | Saturation | `max by (service) (lab_db_connections_in_use / lab_db_connections_max)` |

            Pour le centile, on agrège les seaux de l'[[histogramme]] en gardant **toujours** l'étiquette `le` (la borne de chaque seau), puis `histogram_quantile` interpole le centile.

            ### Les variables de temps de Grafana

            - `$__rate_interval` : la fenêtre recommandée pour `rate` dans un panneau de courbes ; elle s'adapte à la période affichée.
            - `$__range` : toute la période affichée, pour une valeur unique (« disponibilité sur la période »).
            - `$__interval` : la largeur d'un point de la courbe.
            """),
            encadre("attention", r"""
            Une division entre deux vecteurs n'apparie que les séries qui ont **les mêmes étiquettes**. `sum by (service) (…) / sum by (service) (…)` fonctionne ; diviser `sum by (service, status) (…)` par `sum by (service) (…)` ne renvoie rien. En cas de résultat vide, regardez d'abord les étiquettes des deux côtés.
            """, "Le piège de la division"),
            encadre("exemple", r"""
            Objectif : la disponibilité de la passerelle sur les 24 dernières heures, comme le SLO.

            ```text
            1 - (
              sum(increase(lab_http_requests_total{service="api-gateway", environment="production", status=~"5.."}[24h]))
              /
              sum(increase(lab_http_requests_total{service="api-gateway", environment="production"}[24h]))
            )
            ```

            Dans Explore, en mode tableau (*Table*) ou avec le type de requête **Instant** (*Options › Type*), le résultat est une valeur unique, proche de la disponibilité de `./lab.sh attendu`. Les deux chiffres diffèrent légèrement : `increase` extrapole aux bords de la fenêtre, alors que le générateur compte exactement.
            """, "Démonstration : la disponibilité sur 24 heures"),
            approfondir("Pourquoi `histogram_quantile` et les journaux ne donnent-ils pas le même P95 ?", r"""
            Les journaux contiennent chaque durée exacte : le centile calculé dessus est exact (à l'approximation d'Elasticsearch ou de Loki près). L'histogramme, lui, ne sait que combien de requêtes sont tombées dans chaque seau (moins de 0,5 s, de 0,5 à 1 s, de 1 à 2,5 s…). `histogram_quantile` suppose les requêtes réparties uniformément dans le seau et interpole. Pendant INC-02, le P95 de `contract-service` tombe dans le seau de 1 à 2,5 s : l'interpolation donne environ 1,26 s, quand les journaux disent 1,03 s. Des seaux plus fins réduisent l'écart ; les histogrammes natifs de Prometheus le font automatiquement.
            """, ["prometheus-histograms"]),
            references("promql", "prometheus-histograms", "prometheus-types"),
        ]),
        pratique("tp-gra-02-promql", "TP-GRA-02 : diagnostiquer INC-02 et INC-03 avec PromQL", 20, r"""
        Utiliser PromQL pour mesurer la latence d'INC-02, la saturation d'INC-03 et le taux d'erreurs d'INC-01, puis comparer vos résultats aux chiffres de référence et à ceux de Kibana.
        """, [
            etape("INC-02 : la latence P95 par service", r"""
            **Explore**, Prometheus, **Last 24 hours** :

            ```text
            histogram_quantile(0.95,
              sum by (service, le) (rate(lab_http_request_duration_seconds_bucket{environment="production", service!="api-gateway"}[$__rate_interval])))
            ```

            Réglez l'unité du graphique si besoin : les valeurs sont en secondes.
            """, r"""
            Un plateau de `contract-service` au-dessus d'une seconde pendant l'heure d'INC-02, et un plateau de `customer-service` vers 2 secondes pendant INC-03 (les requêtes rejetées après 2 secondes d'attente).
            """),
            etape("INC-02 : un seul chiffre pour l'incident", r"""
            Resserrez la période sur la fenêtre exacte d'INC-02, passez la requête en **Instant**, et calculez le P95 sur toute la fenêtre (une heure) :

            ```text
            histogram_quantile(0.95,
              sum by (le) (increase(lab_http_request_duration_seconds_bucket{environment="production", service="contract-service"}[1h])))
            ```
            """, r"""
            Environ 1,2 à 1,3 s, contre environ 1,0 s dans `./lab.sh attendu INC-02` (calculé sur les durées exactes). L'écart vient de l'interpolation dans le seau de 1 à 2,5 s (voir « Approfondir » de la leçon).
            """),
            etape("INC-03 : la saturation du pool de connexions", r"""
            ```text
            max by (service) (lab_db_connections_in_use{environment="production"} / lab_db_connections_max{environment="production"})
            ```

            Ajoutez, en seconde requête (**Add query**), le débit des erreurs 503 de `customer-service` :

            ```text
            sum(rate(lab_http_requests_total{service="customer-service", status="503"}[$__rate_interval]))
            ```
            """, r"""
            La courbe de `customer-service` monte à 100 % (50 connexions sur 50) pendant INC-03, exactement quand les 503 apparaissent : la saturation (USE) explique les erreurs (RED).
            """),
            etape("INC-01 : compter les erreurs comme Kibana", r"""
            Sur la fenêtre d'INC-01, en **Instant** :

            ```text
            sum(increase(lab_http_requests_total{service="payment-service", environment="production", status="500"}[30m]))
            ```
            """, r"""
            Un nombre à virgule (par exemple 26,4) très proche du nombre entier compté par Kibana et par `./lab.sh attendu` (27). `increase` extrapole aux bords de la fenêtre : le résultat n'est jamais tout à fait entier.
            """),
            etape("La disponibilité et le budget d'erreurs sur 24 heures", r"""
            Revenez à **Last 24 hours**, en **Instant** :

            ```text
            (
              sum(increase(lab_http_requests_total{service="api-gateway", environment="production", status=~"5.."}[24h]))
              /
              sum(increase(lab_http_requests_total{service="api-gateway", environment="production"}[24h]))
            ) / (1 - 0.995)
            ```
            """, r"""
            Une valeur supérieure à 3 : plus de 300 % du budget d'erreurs de la journée consommé, comme l'indique la ligne « SLO api-gateway » de `./lab.sh attendu`.
            """),
        ], [
            "J'ai affiché le P95 par service et identifié les plateaux d'INC-02 et d'INC-03",
            "J'ai calculé un P95 unique pour la fenêtre d'INC-02 et expliqué l'écart avec les journaux",
            "J'ai montré que la saturation du pool coïncide avec les erreurs 503 de customer-service",
            "Mon nombre d'erreurs 500 d'INC-01 dans Prometheus est proche de celui de Kibana",
            "J'ai calculé la consommation du budget d'erreurs sur 24 heures",
        ], environnement=AVANT_TP, solution=solution("Corrigé et pistes", r"""
        - **Résultat vide pour `histogram_quantile`** : l'étiquette `le` manque dans le `sum by`. Elle est obligatoire.
        - **Valeurs bizarres en mode Instant** : une requête instantanée se calcule à la fin de la période ; pour la fenêtre d'un incident, la fin de la période doit être la fin de l'incident, et la durée entre crochets sa durée.
        - **`[$__rate_interval]` en mode Instant** donne la fenêtre d'un seul point : préférez une durée explicite (`[1h]`) ou `[$__range]`.
        - **Pourquoi `max by (service)` pour le pool ?** Les deux métriques ont les mêmes étiquettes (service, environnement, instance) : la division s'apparie ; `max by` ne garde que la dimension utile à la lecture.
        """, ["promql"]), refs=["promql", "prometheus-histograms"]),
        # ---- Unité 3 -------------------------------------------------------
        lecon("gra-logql", "LogQL : interroger les journaux dans Loki", 10, [
            texte(r"""
            Une requête [[LogQL]] commence **toujours** par un sélecteur de [[flux]], entre accolades, sur les étiquettes indexées. Dans le laboratoire, Alloy n'en pose que trois : `job`, `service`, `environment`.

            ```text
            {job="lab-app", service="payment-service", environment="production"}
            ```

            Puis on enchaîne, avec des tubes :

            | Étape | Syntaxe | Exemple |
            |---|---|---|
            | Filtre de ligne | `\|=`, `!=`, `\|~`, `!~` | `\|= "exhausted"` (la ligne contient le texte) |
            | Analyseur | `\| json`, `\| logfmt`, `\| pattern` | `\| json` transforme chaque champ JSON en étiquette temporaire |
            | Filtre d'étiquette | `\| champ op valeur` | `\| status_code >= 500`, `\| level = "error"` |
            | Mise en forme | `\| line_format` | `\| line_format "{{.status_code}} {{.message}}"` |

            Les filtres de ligne sont les plus rapides : placez-les avant l'analyseur quand c'est possible.
            """),
            texte(r"""
            ### Des journaux aux métriques

            LogQL calcule aussi des séries à partir des lignes :

            ```text
            sum by (service) (count_over_time({job="lab-app"} | json | status_code >= 500 [5m]))
            sum by (service) (rate({job="lab-app"} |= "exhausted" [5m]))
            topk(3, sum by (message) (count_over_time({job="lab-app"} | json | status_code >= 500 [30m])))
            quantile_over_time(0.95, {job="lab-app", service="contract-service"} | json | unwrap duration_ms [5m]) by (service)
            ```

            - `count_over_time` compte les lignes sur la fenêtre, `rate` les compte par seconde ;
            - `unwrap champ` prend la valeur numérique d'un champ pour calculer dessus (`quantile_over_time`, `avg_over_time`, `sum_over_time`, `max_over_time`).
            """),
            encadre("a_retenir", r"""
            Peu d'étiquettes, et à faible [[cardinalité]] : `service` et `environment` oui ; `trace_id`, `status_code` ou `transaction_id` non. Ces champs se filtrent **à la requête**, après `| json`. Une étiquette par identifiant créerait un flux par requête, et Loki s'effondrerait.
            """),
            encadre("exemple", r"""
            Objectif : la cause d'INC-01, sans connaître le message à l'avance.

            1. **Explore**, source **Loki**, mode **Code**, période resserrée sur INC-01.
            2. Requête de métrique :

            ```text
            topk(3, sum by (service, message) (count_over_time({job="lab-app", environment="production"} | json | status_code >= 500 and message != "Upstream response relayed" [30m])))
            ```

            3. En type **Instant**, le tableau donne le classement : en tête, `payment-service` avec « Unhandled exception while processing payment… », environ 27 lignes sur la demi-heure.
            4. On retire `topk` et l'agrégation pour revenir aux lignes elles-mêmes, et on ouvre l'une d'elles pour copier son `trace_id`.
            """, "Démonstration : la cause d'INC-01 en une requête"),
            approfondir("Les événements métier dans Loki", r"""
            Le flux `{job="lab-events"}` contient les mêmes événements que l'index `lab-events` d'Elasticsearch. Une requête comme `sum by (reason) (count_over_time({job="lab-events", environment="production"} | json | event_type="transaction_refusee" [1h]))` donne les refus par motif heure par heure. Loki n'est pas fait pour le reporting de long terme (il parcourt les lignes à chaque requête), mais il dépanne très bien pour une enquête, et Grafana peut afficher ces séries à côté des métriques de Prometheus.
            """, ["logql"]),
            references("logql", "loki-labels"),
        ]),
        pratique("tp-gra-03-logql", "TP-GRA-03 : enquêter avec LogQL (INC-01, INC-03, INC-04)", 20, r"""
        Utiliser LogQL pour trouver la cause d'INC-01, compter les rejets d'INC-03, mesurer une latence à partir des journaux, et reconstituer les refus métier d'INC-04 à partir des événements.
        """, [
            etape("INC-01 : les messages d'erreur les plus fréquents", r"""
            **Explore**, Loki, période resserrée sur INC-01, type **Instant** :

            ```text
            topk(3, sum by (service, message) (count_over_time({job="lab-app", environment="production"} | json | status_code >= 500 and message != "Upstream response relayed" [30m])))
            ```
            """, r"""
            En tête, `payment-service` et l'exception `NullPointerException in CardAuthorizer`, avec le même nombre que `./lab.sh attendu INC-01`.
            """),
            etape("INC-03 : les rejets, ligne par ligne puis en courbe", r"""
            Sur la fenêtre d'INC-03 :

            ```text
            {job="lab-app", service="customer-service"} |= "exhausted" | json | line_format "{{.status_code}} {{.duration_ms}} ms  {{.message}}"
            ```

            Puis la courbe, sur 24 heures, type **Range** :

            ```text
            sum by (service) (count_over_time({job="lab-app"} |= "exhausted" [5m]))
            ```
            """, r"""
            Des lignes « 503 2000… ms Database connection pool exhausted » ; la courbe n'a de valeurs que pendant INC-03.
            """),
            etape("La latence à partir des journaux", r"""
            Sur la fenêtre d'INC-02, type **Instant** :

            ```text
            quantile_over_time(0.95, {job="lab-app", service="contract-service", environment="production"} | json | unwrap duration_ms [1h]) by (service)
            ```

            Comparez avec le P95 du TP-GRA-02 (histogramme) et celui de `./lab.sh attendu INC-02`.
            """, r"""
            Environ 1 030 ms, comme `./lab.sh attendu` : les journaux donnent la valeur exacte, l'histogramme une approximation.
            """),
            etape("INC-04 : les refus par motif", r"""
            Sur la fenêtre d'INC-04, type **Instant**, avec la durée de la fenêtre entre crochets :

            ```text
            sum by (reason) (count_over_time({job="lab-events", environment="production"} | json | event_type="transaction_refusee" [2h]))
            ```
            """, r"""
            `score_risque_eleve` domine très largement, avec les mêmes nombres que `./lab.sh attendu INC-04` (ligne « Refus par motif »).
            """),
            etape("Suivre une transaction refusée", r"""
            Copiez un `transaction_id` refusé (requête précédente sans agrégation, une ligne ouverte), puis :

            ```text
            {job=~"lab-app|lab-events"} |= "TX-collez-ici-la-suite"
            ```
            """, r"""
            Les événements de la transaction (initiée, contrat créé, refusée) et les requêtes HTTP qui la portent (création du contrat, et paiement s'il a eu lieu), dans l'ordre chronologique.
            """),
        ], [
            "J'ai trouvé la cause d'INC-01 avec topk et count_over_time",
            "J'ai affiché les rejets d'INC-03 avec line_format, puis leur courbe",
            "J'ai calculé un P95 à partir des journaux avec unwrap et l'ai comparé à l'histogramme",
            "J'ai retrouvé les refus par motif d'INC-04 dans le flux des événements",
            "J'ai suivi une transaction par son identifiant dans les deux flux",
        ], environnement=AVANT_TP, solution=solution("Corrigé et pistes", r"""
        - **`queries require at least one regexp or equality matcher that does not have an empty-compatible value`** : le sélecteur `{…}` doit contenir au moins une condition qui ne peut pas être vide, par exemple `job="lab-app"`.
        - **`unwrap` renvoie une erreur de conversion** : le champ doit être numérique ; ajoutez `| __error__=""` pour écarter les lignes mal analysées.
        - **Requêtes lentes** : réduisez la période, commencez par un filtre de ligne (`|= "exhausted"`) avant `| json`.
        - **Le nombre de refus est un peu différent** : vérifiez que la durée entre crochets correspond exactement à la fenêtre et que la fin de période est la fin de l'incident.
        """, ["logql"]), refs=["logql"]),
        # ---- Unité 4 -------------------------------------------------------
        lecon("gra-tableaux-de-bord", "Tableaux de bord Grafana : panneaux, variables, mise en forme", 12, [
            texte(r"""
            ### Créer et modifier

            **Dashboards**, bouton bleu **New** en haut à droite, **New dashboard**. Grafana 13.4 ouvre un tableau de bord vide et, à droite, un volet **Add** : **Panel** pour un panneau, **Add row** ou **Add tab** pour regrouper, **Variable** pour ajouter une variable. Sur un tableau de bord existant, le bouton **Edit** (en haut à droite) passe en mode édition ; survolez un panneau, menu ⋮ › **Edit** (ou touche `e`) pour ouvrir l'éditeur du panneau.

            Un panneau neuf est vide : cliquez sur **Configure visualization** pour ouvrir l'**éditeur de panneau**. Il a trois zones : l'aperçu en haut à gauche, la requête en bas, et à droite le choix de la **visualisation** (onglet **All visualizations**), puis ses options. **Back** revient au tableau de bord ; **Save** l'enregistre.

            | Visualisation | Pour |
            |---|---|
            | **Time series** | Les courbes dans le temps |
            | **Stat** | Une valeur, avec couleur selon des seuils |
            | **Gauge**, **Bar gauge** | Une valeur face à un maximum |
            | **Bar chart** | Des catégories |
            | **Table** | Le détail, plusieurs colonnes |
            | **Logs** | Des lignes de journal (Loki) |
            | **Text** | Une consigne, un lien, en markdown |
            """),
            texte(r"""
            ### Les options qui font la lisibilité

            - **Standard options** : **Unit** (`percent (0.0-1.0)`, `seconds (s)`, `requests/sec (rps)`…), **Min**, **Max**, **Decimals**. Une unité bien choisie convertit et formate tout seule : 0,9843 devient « 98,43 % ».
            - **Thresholds** : des paliers de couleur ; en **Stat**, la couleur de fond suit le palier.
            - **Value mappings** : remplacer une valeur par un texte (`0` → « Injoignable »).
            - **Overrides** : un réglage qui ne vaut que pour une série (le service en panne en rouge, une série sur un second axe).
            - **Legend** : en tableau, avec les valeurs *Last*, *Max* ou *Mean* de chaque série.

            ### Les variables

            Une variable de type **Query** lit ses valeurs dans une source : `label_values(lab_http_requests_total, service)`. On l'utilise dans les requêtes sous la forme `$service`. Avec **Multi-value** et **Include All value**, on écrit le filtre en expression régulière : `service=~"$service"`.

            Dans Grafana 13.4, la requête d'une variable se saisit dans une fenêtre à part : volet **Add** › **Variable** › **Query** ; dans le volet, **Name** et **Label**, puis **Open variable editor** ; dans la fenêtre, **Target data source** : Prometheus, **Query type** : **Classic query**, la requête, **Run query** pour voir les valeurs trouvées, et **Apply**.

            Une variable rend un tableau de bord réutilisable : un seul tableau de bord pour les quatre services et les deux environnements, au lieu de huit copies.
            """),
            encadre("exemple", r"""
            1. **New dashboard**, volet **Add** › **Variable** › **Query**. **Name** : `environnement`. **Open variable editor** : **Target data source** Prometheus, **Query type** **Classic query**, requête `label_values(lab_http_requests_total, environment)`, **Run query** (deux valeurs : `production` et `staging`), **Apply**. Une liste « environnement » apparaît en haut du tableau de bord.
            2. Volet **Add** (bouton **+** en haut de la barre de droite, si le volet s'est refermé) › **Panel**, puis **Configure visualization**. Source **Prometheus**, **Code**, requête ci-dessous ; sous le champ, cliquez sur **Options** et choisissez **Type** : **Instant** :

            ```text
            1 - (sum(increase(lab_http_requests_total{service="api-gateway", environment="$environnement", status=~"5.."}[$__range]))
                 / sum(increase(lab_http_requests_total{service="api-gateway", environment="$environnement"}[$__range])))
            ```

            3. À droite, onglet **All visualizations**, tapez `Stat` dans la recherche et cliquez sur **Stat**. Les options s'affichent : la loupe (**Search options**) filtre la liste. **Unit** : `Percent (0.0-1.0)`, **Decimals** : 2. **Thresholds** : rouge par défaut, orange à 0.99, vert à 0.995. **Title** : « Disponibilité api-gateway ». **Description** : « Part des requêtes sans erreur 5xx. Objectif : 99,5 %. » **Back** pour revenir au tableau de bord.
            4. Changer la période : 1 heure en journée, la valeur passe au vert ; 24 heures, elle est rouge, à cause des incidents.
            5. **Save** (en haut à droite) › **Title**, **Folder** *Laboratoire*, **Save**.
            """, "Démonstration : la disponibilité avec seuils et variable"),
            approfondir("Pourquoi `$__range` et pas `24h` ?", r"""
            Avec `[$__range]`, la fenêtre suit le sélecteur de période : le même panneau donne la disponibilité de la dernière heure, du jour ou de la semaine. Avec `[24h]` écrit en dur, il afficherait toujours les 24 dernières heures, quelle que soit la période choisie, ce qui trompe le lecteur. Règle générale : dans un tableau de bord, une fenêtre de calcul se dérive de la période affichée ou s'écrit dans le titre (« sur 24 h glissantes »).
            """, ["grafana-variables"]),
            references("grafana-dashboards", "grafana-panels", "grafana-variables"),
        ]),
        diaporama("guide-tableau-de-bord-grafana", "Guide en images : construire un tableau de bord Grafana", 8, [
            diapo("gra-nouveau-tableau", "1. Un tableau de bord neuf", r"""
            Tableau de bord neuf dans Grafana 13.4 (« New dashboard »), menu principal replié. À droite, le volet « Add » avec : Panel (repère 1), Add row (repère 2), Add tab, Filter and Group by, Variable (repère 3), Annotation query, Link. En haut à droite, le bouton bleu Save (repère 4).
            """, r"""
            **Dashboards** › bouton **New** › **New dashboard** ouvre cet écran.

            - ① **Panel** : ajouter un panneau ;
            - ② **Add row** : une ligne repliable, pour regrouper des panneaux (« Niveau de service »…) ;
            - ③ **Variable** : ajouter une variable (liste en haut du tableau de bord) ;
            - ④ **Save** : enregistrer le tableau de bord (titre et dossier à la première fois).

            Si le volet **Add** se referme, rouvrez-le avec le bouton **+** en haut de la barre d'icônes de droite.
            """),
            diapo("gra-variable-type", "2. Variable : choisir le type", r"""
            Volet de droite « Choose variable type » : une liste de cartes, Global or folder variable, Query (repère 1), Custom, Textbox, Constant.
            """, r"""
            Après **Variable**, Grafana demande le type. ① Choisissez **Query** : les valeurs viennent d'une requête sur une source de données.
            """),
            diapo("gra-variable-reglages", "3. Variable : nom, libellé, sélection multiple", r"""
            Volet « Query variable ». Repère 1 : le champ Name, rempli avec « service ». Repère 2 : le champ Label, rempli avec « Service ». Repère 3 : le bouton bleu « Open variable editor », dans Query options. Repère 4 : l'interrupteur Multi-value. Repère 5 : l'interrupteur Include All value, dans Selection options.
            """, r"""
            - ① **Name** : le nom utilisé dans les requêtes (`service`, puis `$service`) ;
            - ② **Label** : le libellé affiché au-dessus de la liste (« Service ») ;
            - ③ **Open variable editor** : ouvre la fenêtre de la requête (diapositive suivante) ;
            - ④ **Multi-value** : autoriser plusieurs valeurs à la fois ;
            - ⑤ **Include All value** : ajouter le choix « All ».

            Pour la variable `environnement`, laissez ④ et ⑤ désactivés.
            """),
            diapo("gra-variable-requete", "4. Variable : la requête", r"""
            Fenêtre « Query variable: service ». En haut, « Preview of values » avec quatre valeurs : api-gateway, contract-service, customer-service, payment-service, et le bouton Run query (repère 4). Dessous : Target data source sur Prometheus (repère 1), Query type sur « Classic query » (repère 2), et le champ Classic Query qui contient label_values(lab_http_requests_total, service) (repère 3). En bas à droite, le bouton Apply (repère 5).
            """, r"""
            - ① **Target data source** : **Prometheus** ;
            - ② **Query type** : choisissez **Classic query** dans la liste ;
            - ③ tapez la requête, par exemple `label_values(lab_http_requests_total, service)` ;
            - ④ **Run query** : la zone **Preview of values** affiche les valeurs trouvées ; une liste vide signale une faute de frappe ;
            - ⑤ **Apply** : la variable est créée et sa liste apparaît en haut du tableau de bord.
            """),
            diapo("gra-panneau-vide", "5. Un panneau neuf", r"""
            Tableau de bord en édition avec un panneau « New panel » vide qui affiche « No visualization configured » et le bouton « Configure visualization » (repère 1). À droite, le volet « Panel » avec le champ Title (repère 2).
            """, r"""
            Après **Panel**, un panneau vide apparaît.

            - ① **Configure visualization** ouvre l'éditeur du panneau (diapositive suivante) ;
            - ② **Title** : le titre du panneau, modifiable ici ou dans l'éditeur.
            """),
            diapo("gra-editeur-requete", "6. L'éditeur de panneau : la requête", r"""
            Éditeur de panneau (« Edit panel »). En bas, la requête : source Prometheus (repère 1), Builder ou Code, sur Code (repère 2), la requête sum by (service) (rate(…)) (repère 3), la ligne Options repliée, avec Type: Range (repère 4). À droite, l'onglet All visualizations (repère 5). En haut à droite : Save (repère 7), Discard et Back (repère 6). En haut à gauche, l'aperçu.
            """, r"""
            - ① la **source** du panneau ;
            - ② **Code**, pour coller la requête ;
            - ③ le **champ de requête** ; **Run queries** (à gauche de **Builder**) l'exécute ;
            - ④ **Options** : cliquez pour déplier ; **Type** : **Range** pour une courbe, **Instant** pour une valeur unique (panneaux **Stat**), **Legend** : **Custom** pour écrire `{{service}}` ; **Min interval** est dans **Query options**, au-dessus ;
            - ⑤ **All visualizations** : choisir le type de panneau (diapositive suivante) ;
            - ⑥ **Back** : revenir au tableau de bord, en gardant les modifications ;
            - ⑦ **Save** : enregistrer tout le tableau de bord.
            """),
            diapo("gra-editeur-options", "7. L'éditeur de panneau : visualisation et options", r"""
            Éditeur de panneau après le choix de la visualisation Stat. En haut du volet de droite, « Stat » et le lien Change (repère 1), puis la loupe « Search options » (repère 2), où l'on a tapé « Unit ». Repère 3 : l'option Unit, dans Standard options. L'aperçu affiche « No data », la requête n'étant pas encore saisie.
            """, r"""
            Dans **All visualizations**, tapez le nom (`Stat`, `Time series`, `Logs`…) et cliquez sur la carte.

            - ① la visualisation choisie ; **Change** pour en prendre une autre ;
            - ② la **loupe** (**Search options**) : tapez le nom d'une option pour la trouver sans faire défiler (`Unit`, `Decimals`, `Thresholds`, `Min`, `Max`, `Legend`…) ;
            - ③ **Unit** : cliquez dans la liste et tapez `percent`, `seconds` ou `requests` pour filtrer.

            Les seuils sont dans **Thresholds** : **+ Add threshold**, puis la valeur et la couleur de chaque palier.
            """),
            diapo("gra-import", "8. Importer un tableau de bord", r"""
            Page « Import dashboard » de Grafana. Repère 1 : la zone « Upload dashboard JSON file », pour déposer un fichier. Repère 2 : la grande zone de texte « Import via dashboard JSON model », pour coller le contenu. Repère 3 : le bouton Load.
            """, r"""
            **Dashboards** › bouton **New** › **Import**.

            - ① **Upload dashboard JSON file** : cliquez et choisissez le fichier téléchargé (ou glissez-le sur la zone) ;
            - ② ou collez son contenu dans la zone de texte, puis ③ **Load**.

            L'écran suivant demande le **Folder** (choisissez **Laboratoire**), puis **Import**.
            """),
        ], obligatoire=False),
        pratique("tp-gra-04-tableau-de-bord", "TP-GRA-04 : le tableau de bord de la plateforme", 30, r"""
        Construire dans Grafana le tableau de bord « Plateforme transactionnelle » : variables d'environnement et de service, indicateurs de niveau de service, courbes RED, saturation, transactions et journaux d'erreur. Puis le comparer au tableau de bord de référence, construit sur les mêmes principes que celui de Kibana.
        """, [
            etape("Les variables", r"""
            Le guide en images qui précède ce TP montre chaque écran (diapositives 1 à 4).

            1. **Dashboards** › bouton **New** (en haut à droite) › **New dashboard**.
            2. Dans le volet **Add** de droite : **Variable** › **Query**.
            3. **Name** `environnement`, **Label** `Environnement`. Cliquez sur **Open variable editor**.
            4. Dans la fenêtre : **Target data source** **Prometheus**, **Query type** **Classic query**, requête `label_values(lab_http_requests_total, environment)`, **Run query** (deux valeurs), **Apply**.
            5. Recommencez pour la seconde variable (volet **Add** › **Variable** › **Query**) : **Name** `service`, **Label** `Service`, requête `label_values(lab_http_requests_total, service)`, et activez **Multi-value** et **Include All value** dans **Selection options**.
            6. En haut du tableau de bord, choisissez `production` dans la liste **Environnement** et **All** dans **Service**.
            """, r"""
            Deux listes en haut du tableau de bord : **Environnement** (`production`, `staging`) et **Service** (**All** et les quatre services, plusieurs cochables à la fois).
            """),
            etape("Ligne 1 : le niveau de service", r"""
            Volet **Add** › **Add row** : une ligne « New row » apparaît et le volet de droite affiche ses réglages ; dans **Title**, tapez « Niveau de service ». Puis, pour chacun des quatre panneaux ci-dessous : bouton **Add panel** dans la ligne, puis **Configure visualization** ; source **Prometheus**, **Code**, la requête ; **Options** › **Type** : **Instant** ; visualisation **Stat** ; **Title**, **Unit** et **Thresholds** comme indiqué ; **Back**. Diapositives 5 à 7 du guide en images.

            - « Disponibilité api-gateway » : la requête de la démonstration, unité `Percent (0.0-1.0)`, seuils 0,99 et 0,995 ;
            - « Budget d'erreurs consommé » : le taux d'erreurs divisé par `(1 - 0.995)`, unité `Percent (0.0-1.0)`, seuils vert, orange à 0,75, rouge à 1 ;
            - « Latence P95 (api-gateway) » : `histogram_quantile(0.95, sum by (le) (increase(lab_http_request_duration_seconds_bucket{service="api-gateway", environment="$environnement"}[$__range])))`, unité `seconds (s)` ;
            - « Services joignables » : `sum(up{job="lab"})`, rouge sous 4.
            """, r"""
            Sur 24 heures : disponibilité et budget en rouge (plus de 300 % consommés), P95 autour de 0,25 s, 4 services joignables.
            """),
            etape("Ligne 2 : trafic, erreurs, latence", r"""
            Ajoutez une seconde ligne (volet **Add** › **Add row**, **Title** « Trafic, erreurs, latence »), puis, avec son bouton **Add panel**, trois panneaux **Time series** (visualisation par défaut), en **Type** **Range**, filtrés par `environment="$environnement", service=~"$service"` (remplacez `{…}` dans les requêtes par ce filtre). La légende `{{service}}` se règle dans **Options** › **Legend** › **Custom**, sous la requête :

            - « Requêtes par seconde » : `sum by (service) (rate(lab_http_requests_total{…}[$__rate_interval]))`, unité `requests/sec (rps)`, légende `{{service}}` ;
            - « Taux d'erreurs 5xx » : `sum by (service) (rate(lab_http_requests_total{environment="$environnement", service=~"$service", status=~"5.."}[$__rate_interval])) / sum by (service) (rate(lab_http_requests_total{environment="$environnement", service=~"$service"}[$__rate_interval]))`, unité `Percent (0.0-1.0)`, seuil rouge à 0,05 affiché en ligne (**Thresholds** : valeur `0.05` en rouge, puis **Show thresholds** : *As lines*) ;
            - « Latence P95 » : `histogram_quantile(0.95, sum by (service, le) (rate(lab_http_request_duration_seconds_bucket{…}[$__rate_interval])))`, unité `seconds (s)`.
            """),
            etape("Ligne 3 : ressources et métier", r"""
            - « Connexions à la base utilisées / taille du pool » : `max by (service) (lab_db_connections_in_use{…} / lab_db_connections_max{…})`, **Min** 0, **Max** 1 ;
            - « Transactions terminées, par issue » : `sum by (outcome, reason) (increase(lab_business_transactions_total{environment="$environnement"}[$__interval]))`, options **Graph styles** › **Style** : **Bars** et **Stack series** : **Normal** (cherchez `Style` et `Stack` avec la loupe), et dans **Query options**, au-dessus de la requête, **Min interval** `15m`.
            """),
            etape("Ligne 4 : les journaux d'erreur", r"""
            Un panneau de visualisation **Logs**, source **Loki** (liste des sources, en haut de la requête) :

            ```text
            {job="lab-app", environment="$environnement", service=~"$service"} | json | level="error"
            ```

            Options (loupe **Search options**) : **Time** activé, **Wrap lines** activé, **Order** : *Newest first*.
            """),
            etape("Enregistrer, puis comparer avec la référence", r"""
            **Save** (en haut à droite) : **Title** « TP-GRA-04 — Plateforme transactionnelle », **Folder** **Laboratoire**, **Save**. Puis **Exit edit** pour quitter le mode édition.

            Téléchargez `solutions/grafana/plateforme-transactionnelle.json` (bouton de téléchargement du fichier, ci-dessus). **Dashboards** › **New** › **Import** (diapositive 8 du guide) : **Upload dashboard JSON file**, choisissez le fichier, **Folder** *Laboratoire*, **Import**. Comparez les deux tableaux de bord panneau par panneau, et choisissez `payment-service` dans la variable *Service* sur les deux.
            """, r"""
            Les valeurs concordent. La disponibilité de Grafana et celle du tableau de bord Kibana (TP-KIB-03) diffèrent de quelques centièmes de point : échantillons de 30 secondes et extrapolation d'un côté, comptage exact des documents de l'autre.
            """),
        ], [
            "Mon tableau de bord a les variables environnement et service, et tous ses panneaux les utilisent",
            "Les indicateurs de niveau de service affichent unités et seuils, et changent avec la période",
            "Les courbes montrent les incidents INC-01, INC-02, INC-03 et INC-05",
            "Le panneau de journaux affiche les erreurs du service choisi",
            "J'ai importé le tableau de bord de référence et comparé les valeurs",
        ], environnement=AVANT_TP, fichiers=[
            fichier_lab("solutions/grafana/plateforme-transactionnelle.json", "json", "Corrigé : le tableau de bord de référence, à importer (Dashboards › New › Import)"),
        ], solution=solution("Corrigé et pistes", r"""
        - **Une variable reste vide** : vérifiez la source de la variable (Prometheus) et cliquez sur **Run query** dans son éditeur pour voir les valeurs trouvées.
        - **`service=~"$service"` ne filtre rien avec « All »** : c'est normal, *All* vaut l'ensemble des valeurs. Pour que *All* devienne `.*` (requête plus courte), renseignez **Custom all value** : `.*`, sous **Include All value**.
        - **La variable ne propose rien** : dans la fenêtre de la variable, **Query type** doit être **Classic query** pour une requête `label_values(…)`.
        - **Un panneau Stat affiche une courbe ou « No data » sur 24 heures** : vérifiez **Options** › **Type** : **Instant** sous la requête.
        - **Le panneau Stat affiche plusieurs valeurs** : la requête renvoie plusieurs séries (un `by` oublié ou de trop). Une valeur de synthèse se calcule avec `sum(…)` sans `by`.
        - **Import refusé, « dashboard with the same uid already exists »** : la référence a déjà été importée ; choisissez **Import (Overwrite)** ou changez l'uid dans l'écran d'import.
        - Le corrigé est volontairement proche du tableau de bord Kibana de référence : mêmes indicateurs, même ordre, pour comparer les deux outils au module 6.
        """, ["grafana-dashboards", "grafana-variables"]), refs=["grafana-dashboards", "grafana-variables", "grafana-panels"]),
        # ---- Unité 5 -------------------------------------------------------
        lecon("gra-alertes", "Alertes Grafana : règles, points de contact, politiques", 12, [
            texte(r"""
            Grafana évalue lui-même des règles d'alerte sur n'importe quelle source, et gère leurs notifications.

            | Objet | Rôle | Dans le laboratoire |
            |---|---|---|
            | **Règle d'alerte** | Une requête, une condition, une durée de maintien, des étiquettes | « Service injoignable » : `up == 0` pendant 1 minute |
            | **Groupe d'évaluation** | Un ensemble de règles évaluées au même rythme | `disponibilite`, toutes les minutes |
            | **[[point de contact]]** | Une destination de notification | « Laboratoire (webhook) », déclaré par fichier |
            | **Politique de notification** | L'aiguillage des alertes vers les points de contact, selon leurs étiquettes, avec regroupement et répétition | Tout vers le webhook, regroupé par nom d'alerte |
            | **Silence** | Faire taire des alertes pendant une période | Une maintenance de `contract-service` |

            ### Les états d'une règle

            *Normal* → *Pending* (la condition est vraie, la durée de maintien court) → *Firing* (notification envoyée) → *Recovering* → *Normal*. Deux réglages évitent les mauvaises surprises : le comportement en l'absence de données (**No data**) et en cas d'erreur de requête (**Error**), à choisir pour chaque règle.
            """),
            texte(r"""
            ### Créer une règle

            Menu de gauche **Alerting** › **Alert rules** › bouton bleu **New alert rule**. Le formulaire est une seule longue page, en six parties numérotées, qu'on remplit de haut en bas :

            1. **Nom** de la règle ;
            2. **Requête** (source, requête PromQL ou LogQL) et **condition** : *WHEN QUERY IS ABOVE* (ou *BELOW*) un seuil. Le mode avancé (*Advanced options*) expose les expressions intermédiaires : **Reduce** (ramener une série à une valeur), **Math**, **Threshold** ;
            3. **Dossier** et **étiquettes** (`severite=critique`) : les étiquettes servent à l'aiguillage ;
            4. **Groupe d'évaluation** (fréquence) et **Pending period** (durée de maintien) ;
            5. **Notifications** : point de contact direct, ou politiques de notification ;
            6. **Résumé et description** (annotations), qui peuvent reprendre les étiquettes : `{{ $labels.service }} ne répond plus`, et un lien vers le tableau de bord.

            Chaque série renvoyée par la requête devient une **instance** d'alerte : une règle sur `up{job="lab"}` surveille les quatre services d'un coup, et notifie pour celui qui tombe.
            """),
            encadre("exemple", r"""
            1. **New alert rule**, nom « Service injoignable ».
            2. Source Prometheus, requête `up{job="lab"}`. Condition : *WHEN QUERY IS BELOW* `1`. **Preview alert rule condition** : quatre instances, toutes *Normal*.
            3. **New folder** « Alertes du laboratoire » ; étiquette `severite` = `critique`.
            4. **New evaluation group** « disponibilite », intervalle `1m` ; **Pending period** `1m`.
            5. Notifications : point de contact « Laboratoire (webhook) ».
            6. Résumé : `{{ $labels.service }} ne répond plus à Prometheus`. **Save**, en bas de la page.
            7. `./lab.sh scenario INC-05` : l'instance `contract-service` passe en *Pending*, puis en *Firing* une minute plus tard. Environ 30 secondes après, `./lab.sh notifications` affiche la notification reçue par le webhook, avec ses étiquettes et son résumé.
            """, "Démonstration : alerter sur un service injoignable"),
            approfondir("Alertes Grafana ou alertes Prometheus ?", r"""
            Prometheus a son propre moteur de règles (fichiers YAML de règles) et son gestionnaire de notifications, Alertmanager. Grafana sait les afficher (*Data source-managed rules*) et propose ses propres règles (*Grafana-managed*), qui peuvent interroger n'importe quelle source, y compris Loki ou Elasticsearch, et combiner plusieurs requêtes. Les deux se valent pour Prometheus ; Grafana a l'avantage d'un seul endroit pour toutes les sources, Prometheus celui de fonctionner même si Grafana est arrêté. Les grandes organisations gardent souvent les règles critiques au plus près des données.
            """, ["grafana-alerting"]),
            references("grafana-alerting"),
        ]),
        diaporama("guide-alertes-grafana", "Guide en images : créer une règle d'alerte et un silence", 6, [
            diapo("gra-regles", "1. La liste des règles", r"""
            Page « Alert rules » de Grafana. En haut à droite, le bouton bleu New alert rule (repère 1) et le menu More (repère 2). Dessous, la liste : la règle « Service injoignable » (repère 3), en rouge (Firing), étiquetée Provisioned, dans « Alertes du laboratoire › disponibilite », puis « Passerelle : taux d'erreurs 5xx », en orange (Pending).
            """, r"""
            Menu de gauche **Alerting** › **Alert rules**.

            - ① **New alert rule** : créer une règle ;
            - ② **More** › **Export all Grafana rules** : exporter toutes les règles (TP-GRA-06) ;
            - ③ une règle : son nom, son état (cercle rouge *Firing*, orange *Pending*, vert *Normal*), son dossier et son groupe. Cliquez sur le nom pour voir ses instances (une par service).

            La page ne se met pas à jour seule : rafraîchissez-la (touche F5) pour suivre les changements d'état. Cet écran a été pris pendant INC-05, avec les règles du corrigé.
            """),
            diapo("gra-regle-requete", "2. Nom, requête et condition", r"""
            Haut du formulaire « New alert rule ». Partie 1 : le champ Name, rempli avec « Service injoignable » (repère 1). Partie 2 : la source Prometheus (repère 2), le choix Builder ou Code (repère 3), la requête up{job="lab"} (repère 4), le bloc Alert condition « WHEN QUERY IS ABOVE 0 » (repère 5) et le bouton Preview alert rule condition (repère 6). Dessous, le début de la partie 3, Add folder and labels.
            """, r"""
            - ① **Name** : le nom de la règle ;
            - ② la **source** : Prometheus ;
            - ③ **Code**, pour coller la requête ;
            - ④ la **requête** ;
            - ⑤ **Alert condition** : cliquez sur **IS ABOVE** pour choisir **IS BELOW** si besoin, puis tapez le seuil dans la case à droite ;
            - ⑥ **Preview alert rule condition** : évalue tout de suite la règle et affiche chaque instance avec son état (*Normal* ou *Firing*).
            """),
            diapo("gra-regle-dossier", "3. Dossier, étiquettes, évaluation", r"""
            Parties 3 et 4 du formulaire. Partie 3 « Add folder and labels » : la liste Select folder (repère 1), le bouton New folder (repère 2), le bouton Add labels (repère 3). Partie 4 « Set evaluation behavior » : la liste Select an evaluation group (repère 4), le bouton New evaluation group (repère 5), le champ Pending period, à 1m (repère 6).
            """, r"""
            - ① **Folder** : le dossier de la règle ; ② **New folder** le crée (« Alertes du laboratoire ») s'il n'existe pas encore ;
            - ③ **Add labels** : ouvre le volet **Edit labels** ; dans la première case, tapez `severite` puis Entrée, dans la seconde `critique` puis Entrée, et **Save** ;
            - ④ **Evaluation group** : le groupe, donc le rythme d'évaluation ; ⑤ **New evaluation group** le crée (**Evaluation group name** `disponibilite`, **Evaluation interval** `1m`, **Create**). Ce bouton reste grisé tant qu'aucun dossier n'est choisi en ① ;
            - ⑥ **Pending period** : la durée pendant laquelle la condition doit rester vraie avant de passer en *Firing*.
            """),
            diapo("gra-regle-notification", "4. Notification, message, enregistrement", r"""
            Parties 5 et 6 du formulaire. Partie 5 « Configure notifications » : la liste Contact point, vide (repère 1), et le lien View or create contact points. Partie 6 « Configure notification message » : le champ Summary (optional) (repère 2), puis Description et Runbook URL. Tout en bas, le bouton bleu Save (repère 3) et Cancel.
            """, r"""
            - ① **Contact point** : choisissez « Laboratoire (webhook) » dans la liste ;
            - ② **Summary** : le résumé envoyé dans la notification ; il peut reprendre les étiquettes, par exemple `{{ $labels.service }} ne répond plus` ;
            - ③ **Save**, tout en bas : la règle est créée et Grafana revient à la liste.

            **Description** et **Runbook URL** (lien vers la procédure d'exploitation) sont facultatifs.
            """),
            diapo("gra-silence", "5. Poser un silence", r"""
            Page « Silence alert rule ». Repère 1 : Silence start and end, avec les dates de début et de fin. Repère 2 : Duration, à 2h. Repère 3 : Matching labels, avec trois champs Label, Operator (=) et Value, et le bouton Add matcher. Repère 4 : Comment. Repère 5 : le bouton bleu Save silence.
            """, r"""
            Menu **Alerting** › **Silences** › **New silence**.

            - ① **Silence start and end** : début et fin ; ② ou **Duration** : tapez `30m` ;
            - ③ **Matching labels** : **Label** `service`, **Operator** `=`, **Value** `contract-service` ; **Add matcher** pour une condition de plus ;
            - ④ **Comment** : pourquoi ce silence (« Maintenance simulée ») ;
            - ⑤ **Save silence**.

            Pour lever un silence avant son terme : **Alerting** › **Silences**, bouton **Unsilence** sur sa ligne.
            """),
        ], obligatoire=False),
        pratique("tp-gra-05-alertes", "TP-GRA-05 : alerter sur INC-05 et sur le taux d'erreurs", 20, r"""
        Créer deux règles d'alerte (indisponibilité d'un service, taux d'erreurs de la passerelle), les déclencher en rejouant INC-05 et INC-01, suivre leurs états, recevoir les notifications et poser un silence.
        """, [
            etape("Règle 1 : service injoignable", r"""
            Le guide en images qui précède ce TP montre chaque partie du formulaire.

            1. Menu **Alerting** › **Alert rules** › **New alert rule**.
            2. **Name** : « Service injoignable ».
            3. Source **Prometheus**, **Code**, requête `up{job="lab"}`. **Alert condition** : cliquez sur **IS ABOVE**, choisissez **IS BELOW**, tapez `1`. Cliquez sur **Preview alert rule condition** : quatre instances *Normal*.
            4. **New folder** : « Alertes du laboratoire », **Create** (si le dossier existe déjà, choisissez-le dans **Select folder**). **Add labels** : tapez `severite` puis Entrée dans la première case, `critique` puis Entrée dans la seconde, **Save**.
            5. **New evaluation group** : **Evaluation group name** `disponibilite`, **Evaluation interval** `1m`, **Create**. **Pending period** : `1m`.
            6. **Contact point** : « Laboratoire (webhook) ».
            7. **Summary** : `{{ $labels.service }} ne répond plus à Prometheus`.
            8. **Save**, tout en bas.
            """, r"""
            La règle apparaît dans la liste, dans « Alertes du laboratoire › disponibilite », à l'état *Normal* (cercle vert).
            """),
            etape("Règle 2 : taux d'erreurs de la passerelle", r"""
            **New alert rule**, **Name** « Passerelle : taux d'erreurs 5xx ». Source **Prometheus**, **Code**, requête :

            ```text
            sum(rate(lab_http_requests_total{service="api-gateway", environment="production", status=~"5.."}[5m]))
            /
            sum(rate(lab_http_requests_total{service="api-gateway", environment="production"}[5m]))
            ```

            **Alert condition** : *IS ABOVE* `0.02` (2 %). **Folder** : « Alertes du laboratoire » (choisissez-le dans la liste) ; étiquette `severite` = `majeure` ; **New evaluation group** `niveau-de-service`, intervalle `1m` ; **Pending period** `2m` ; **Contact point** « Laboratoire (webhook) » ; **Summary** : `Taux d'erreurs 5xx de la passerelle : {{ humanizePercentage $values.A.Value }}`. **Save**.
            """, r"""
            L'aperçu (*Preview*) donne une valeur sous 1 % en temps normal : la règle est *Normal*.
            """),
            etape("Rejouer INC-05", r"""
            ```bash
            ./lab.sh scenario INC-05
            ```

            Suivez **Alerting › Alert rules** en rafraîchissant la page (F5) toutes les 30 secondes ; cliquez sur « Service injoignable » pour voir ses quatre instances. Dans le terminal :

            ```bash
            ./lab.sh notifications
            ```
            """, r"""
            « Service injoignable » : instance `contract-service` en *Pending*, puis *Firing* après une minute ; la notification arrive environ 30 secondes plus tard. La règle 2 s'active aussi : la passerelle renvoie des 502 pour tout ce qui concerne `contract-service`.
            """),
            etape("Poser un silence", r"""
            Diapositive 5 du guide en images : **Alerting** › **Silences** › **New silence**. **Duration** `30m` ; **Matching labels** : **Label** `service`, **Operator** `=`, **Value** `contract-service` ; **Comment** « Maintenance simulée » ; **Save silence**.

            Les alertes restent *Firing* dans la liste des règles, mais plus aucune notification n'est envoyée pour ce service (`./lab.sh notifications` n'affiche rien de nouveau). À la fin de l'étape, levez le silence : **Alerting** › **Silences**, **Unsilence** sur sa ligne.
            """),
            etape("Rejouer INC-01", r"""
            ```bash
            ./lab.sh scenario NORMAL
            ```

            Attendez le retour à *Normal* des deux règles (quelques minutes), puis :

            ```bash
            ./lab.sh scenario INC-01
            ```
            """, r"""
            Seule la règle 2 se déclenche : 5 à 6 % d'erreurs à la passerelle (un quart des paiements échouent). « Service injoignable » reste *Normal* : tous les services répondent. Une notification de résolution (`"statut": "resolved"`) suit le retour à `NORMAL`.
            """),
            etape("Revenir à la normale", r"""
            ```bash
            ./lab.sh scenario NORMAL
            ./lab.sh notifications
            ```
            """),
        ], [
            "La règle « Service injoignable » est passée par Pending puis Firing pendant INC-05",
            "J'ai lu la notification reçue par le webhook avec ./lab.sh notifications",
            "Un silence a bloqué les notifications de contract-service sans changer l'état des règles",
            "Seule la règle du taux d'erreurs s'est déclenchée pendant INC-01",
            "Le laboratoire est revenu au scénario NORMAL et j'ai vu les notifications de résolution",
        ], environnement=AVANT_TP, solution=solution("Corrigé et pistes", r"""
        - **Aucune notification** : la politique de notification par défaut du laboratoire envoie tout vers « Laboratoire (webhook) », avec 30 secondes d'attente de regroupement. Vérifiez **Notification configuration › Notification policies** et le point de contact choisi dans la règle.
        - **La règle 2 ne se déclenche pas pendant INC-01** : la fenêtre de `rate` est de 5 minutes, puis la durée de maintien de 2 minutes ; comptez 5 à 7 minutes. La nuit, le faible trafic rend le taux plus irrégulier.
        - **Variante INC-06** : `./lab.sh scenario INC-06` fait monter les erreurs de la passerelle progressivement, de 0,3 % à plus de 4 % en 30 minutes. La règle 2 se déclenche au bout d'une vingtaine de minutes : c'est l'intérêt d'une alerte sur la vitesse de consommation du budget, plus précoce qu'un seuil fixe.
        - Le corrigé des deux règles, au format de provisioning, est fourni dans le TP suivant.
        """, ["grafana-alerting"]), refs=["grafana-alerting"]),
        # ---- Unité 6 -------------------------------------------------------
        lecon("gra-provisioning", "Grafana as code : le provisioning", 8, [
            texte(r"""
            Le [[provisioning]] déclare la configuration de Grafana dans des fichiers lus au démarrage. Dans le laboratoire :

            | Fichier | Monté dans Grafana | Contenu |
            |---|---|---|
            | `config/grafana/datasources.yaml` | `provisioning/datasources/` | Les sources Prometheus et Loki, avec des `uid` fixes |
            | `config/grafana/dashboards.yaml` | `provisioning/dashboards/` | Un fournisseur qui charge les JSON du dossier `dashboards/` dans le dossier *Laboratoire*, et le relit toutes les 30 secondes |
            | `config/grafana/dashboards/*.json` | `/var/lib/grafana/dashboards` | Les tableaux de bord |
            | `config/grafana/alerting/*.yaml` | `provisioning/alerting/` | Points de contact, politiques, règles d'alerte |

            ### Exporter depuis l'interface

            - **Un tableau de bord** : bouton d'export (icône de téléchargement, dans la barre d'icônes à droite du tableau de bord) › **Export as code** › **Advanced options** : modèle **Classic** › **Download file**, en bas du volet. Le modèle *Classic* est le JSON que le fournisseur de fichiers du laboratoire lit. Grafana 13 avertit alors « This dashboard uses the V2 schema… » : c'est sans conséquence pour nos tableaux de bord, qui n'utilisent ni onglets ni affichage conditionnel.
            - **Des règles d'alerte** : **Alerting › Alert rules › More › Export all Grafana rules**, onglet **YAML** › **Download** : le fichier est directement au format de provisioning.
            """),
            encadre("a_retenir", r"""
            Les objets chargés par fichier sont marqués *Provisioned*. Une modification faite dans l'interface sur un tableau de bord provisionné est **écrasée** au prochain rechargement du fichier : le fichier fait foi. On modifie dans l'interface pour concevoir, puis on réexporte vers le fichier.
            """),
            approfondir("Les sources : des `uid` fixes, toujours", r"""
            Un tableau de bord désigne ses sources par leur `uid` (`lab-prometheus`, `lab-loki`). Si chaque installation de Grafana crée ses sources à la main, leurs `uid` sont aléatoires et les tableaux de bord exportés d'une instance ne fonctionnent pas sur l'autre. Déclarer les sources par fichier, avec des `uid` fixes, rend les tableaux de bord portables d'un environnement à l'autre (développement, recette, production).
            """, ["grafana-provisioning"]),
            references("grafana-provisioning"),
        ]),
        diaporama("guide-export-grafana", "Guide en images : exporter un tableau de bord et des règles", 3, [
            diapo("gra-export-menu", "1. Le bouton d'export d'un tableau de bord", r"""
            Tableau de bord « Santé du laboratoire » ouvert. Dans la barre d'icônes verticale, à droite, l'icône d'export (une flèche vers le bas dans un plateau, repère 1) a ouvert un menu à deux entrées : Export as code (repère 2) et Export as image.
            """, r"""
            Le tableau de bord ouvert (pas en mode édition) :

            - ① l'icône d'**export**, la première de la barre d'icônes de droite ;
            - ② **Export as code** ouvre le volet d'export (diapositive suivante).
            """),
            diapo("gra-export-code", "2. Exporter au modèle Classic", r"""
            Volet « Export dashboard ». Repère 1 : Advanced options, déplié. Repère 2 : Model, avec deux choix, Classic (sélectionné) et V2 Resource. Repère 3 : un avertissement sur fond orange, « This dashboard uses the V2 schema. Features like tabs and conditional rendering cannot be represented in the classic format and may be lost. »
            """, r"""
            - ① cliquez sur **Advanced options** pour déplier ;
            - ② **Model** : **Classic** ;
            - ③ l'avertissement est attendu : nos tableaux de bord n'ont ni onglets ni affichage conditionnel, rien n'est perdu.

            Faites défiler le volet jusqu'en bas : **Download file** télécharge le JSON. Renommez-le ensuite comme le demande le TP.
            """),
            diapo("gra-regles-export", "3. Exporter les règles d'alerte", r"""
            Volet « Export » des règles d'alerte, avec trois onglets : JSON, YAML (repère 1, sélectionné) et Terraform (HCL). Un encadré bleu indique « YAML format is only valid for File Provisioning ». Dessous, le début du fichier : apiVersion: 1, groups:, orgId: 1, name: disponibilite, folder: Alertes du laboratoire, interval: 1m.
            """, r"""
            **Alerting** › **Alert rules** › **More** › **Export all Grafana rules**.

            - ① onglet **YAML** : le format de provisioning.

            Les boutons **Copy code** et **Download** sont en bas du volet.
            """),
        ], obligatoire=False),
        pratique("tp-gra-06-as-code", "TP-GRA-06 : tableau de bord et alertes dans des fichiers", 15, r"""
        Passer votre tableau de bord et vos règles d'alerte en configuration as code : les exporter dans les dossiers provisionnés, effacer Grafana, et constater qu'ils reviennent seuls.
        """, [
            etape("Exporter le tableau de bord", r"""
            1. Ouvrez « TP-GRA-04 — Plateforme transactionnelle » (**Dashboards** › dossier **Laboratoire**).
            2. Icône d'export, en haut de la barre d'icônes de droite › **Export as code** (diapositive 1 du guide).
            3. **Advanced options** › **Model** : **Classic** (diapositive 2). L'avertissement « V2 schema » est attendu.
            4. En bas du volet : **Download file**.
            5. Déplacez le fichier téléchargé (il est dans votre dossier de téléchargements) vers le dossier du laboratoire, sous le nom `config/grafana/dashboards/plateforme-tp.json`.

            Ouvrez le fichier : repérez `"uid"` en haut, puis `"templating"` (les variables) et `"panels"`.
            """),
            etape("Exporter les règles d'alerte", r"""
            **Alerting** › **Alert rules** › **More** › **Export all Grafana rules**, onglet **YAML**, **Download** en bas du volet (diapositive 3 du guide). Déplacez le fichier téléchargé vers `config/grafana/alerting/regles.yaml`, dans le dossier du laboratoire.
            """),
            etape("Effacer Grafana", r"""
            ```bash
            ./lab.sh reinitialiser grafana
            ```

            Le volume de Grafana est supprimé : tout ce qui n'était que dans sa base disparaît. Rouvrez http://localhost:3000 (nouvelle connexion).
            """, r"""
            Le dossier *Laboratoire* contient « Santé du laboratoire » **et** votre tableau de bord, marqué *Provisioned*. Les deux règles sont de retour dans **Alert rules**, avec le point de contact. Le brouillon du TP-GRA-01 et la référence importée au TP-GRA-04, qui n'étaient pas dans des fichiers, ont disparu.
            """),
            etape("Modifier par le fichier", r"""
            Dans `config/grafana/dashboards/plateforme-tp.json`, changez le titre (`"title"`) en « Plateforme transactionnelle (fichier) ». Attendez 30 secondes, puis rafraîchissez la liste des tableaux de bord.
            """, r"""
            Le titre change sans redémarrage : le fournisseur relit le dossier toutes les 30 secondes.
            """),
            etape("Comparer avec le corrigé des règles", r"""
            Ouvrez `solutions/grafana/regles-alertes.yaml` (ci-dessus) et comparez-le à votre `regles.yaml` : même structure (`groups`, `rules`, `data`, `condition`, `for`, `labels`, `annotations`), seuls les identifiants diffèrent. Pour l'utiliser à la place du vôtre, copiez-le dans `config/grafana/alerting/` (et retirez le vôtre pour éviter les doublons), puis `./lab.sh reinitialiser grafana`.
            """),
        ], [
            "Mon tableau de bord, exporté en modèle Classic, est dans config/grafana/dashboards",
            "Mes règles d'alerte, exportées en YAML, sont dans config/grafana/alerting",
            "Après ./lab.sh reinitialiser grafana, tableau de bord et règles sont revenus seuls",
            "Une modification du fichier JSON s'est appliquée sans redémarrage",
        ], environnement=AVANT_TP + "\n- Le tableau de bord du TP-GRA-04 et les règles du TP-GRA-05.", fichiers=[
            fichier_lab("solutions/grafana/regles-alertes.yaml", "yaml", "Corrigé : les deux règles d'alerte des TP, au format de provisioning"),
        ], solution=solution("Pistes", r"""
        - **Le tableau de bord n'apparaît pas** : `docker compose logs grafana | grep -i provisioning` affiche la cause. Le plus souvent, un export en modèle *V2 Resource* au lieu de *Classic*, ou deux fichiers avec le même `uid`.
        - **Les règles n'apparaissent pas** : le fichier doit être au format YAML de provisioning (`apiVersion: 1`, `groups:`), et le dossier de la règle est créé s'il n'existe pas.
        - **« Cannot save provisioned dashboard »** : un tableau de bord provisionné se modifie dans le fichier. Le laboratoire autorise les modifications dans l'interface (`allowUiUpdates: true`) pour concevoir, mais elles sont perdues au prochain changement du fichier.
        - **Versionner** : comme pour Kibana, `git add config/grafana && git commit` ; un collègue relit ensuite le diff du JSON avant de l'appliquer.
        """, ["grafana-provisioning"]), refs=["grafana-provisioning"]),
        scenario("gra-astreinte-inc06", "Astreinte : une dégradation qui s'installe", 6, r"""
        Mardi, 14 h. Aucune alerte n'a sonné, mais le support signale « quelques échecs de souscription depuis le début de l'après-midi ». Vous ouvrez le tableau de bord de la plateforme dans Grafana.
        """, "n1", {
            "n1": (r"""
            Le panneau « Disponibilité » affiche 99,2 % sur les 24 dernières heures. Que regardez-vous ?
            """, [
                choix("Je réduis la période à la dernière heure et regarde la courbe du taux d'erreurs 5xx de la passerelle", 2,
                      "Sur une heure, la disponibilité tombe à 97 % ; la courbe monte lentement depuis 12 h 30, de 0,3 % à près de 3 %. Une moyenne sur 24 heures masquait la tendance.", "n2"),
                choix("99,2 % est proche de l'objectif, je réponds au support que tout va bien", 0,
                      "99,2 % sur 24 heures, c'est déjà sous l'objectif de 99,5 %, et une moyenne longue masque une dégradation récente.", "n2"),
                choix("Je redémarre l'api-gateway par précaution", 0,
                      "Agir sans diagnostic peut aggraver la situation et efface des indices.", "n2"),
            ]),
            "n2": (r"""
            Les erreurs sont des 502 « connection reset by peer », réparties sur les trois services en aval. Que faites-vous ?
            """, [
                choix("Je calcule la vitesse de consommation du budget d'erreurs et je préviens l'équipe réseau, avec la requête et la courbe", 2,
                      "À 3 % d'erreurs pour 0,5 % autorisé, la vitesse est de 6 : le budget du jour sera épuisé en 4 heures. Le motif (réinitialisations sur tous les services) oriente vers la passerelle ou le réseau.", "n3"),
                choix("J'ouvre un ticket pour chacun des trois services", 1,
                      "Les trois sont touchés de la même façon : la cause est probablement commune, en amont. Trois tickets dispersent l'enquête.", "n3"),
                choix("J'attends que le taux dépasse 5 %, le seuil de l'alerte", 0,
                      "Le seuil fixe n'est pas atteint, mais le budget fond. C'est exactement ce qu'une alerte sur la vitesse de consommation détecterait.", "n3"),
            ]),
            "n3": (r"""
            L'incident est corrigé à 14 h 40. Quelle amélioration proposez-vous ?
            """, [
                choix("Une alerte sur la vitesse de consommation du budget d'erreurs, sur deux fenêtres (1 heure et 5 minutes)", 2,
                      "Elle se serait déclenchée vers 13 h 15, bien avant les appels du support, sans sonner pour un pic isolé.", "fin"),
                choix("Baisser le seuil de l'alerte à 0,5 % d'erreurs sur 1 minute", 0,
                      "Ce seuil sonnerait à chaque pic de bruit de fond : c'est la voie directe vers la fatigue d'alerte.", "fin"),
                choix("Ajouter un panneau « Disponibilité sur la dernière heure » au tableau de bord", 1,
                      "Utile pour la lecture, mais il faut quelqu'un devant l'écran. L'alerte reste nécessaire.", "fin"),
            ]),
        }, [
            (6, 3, "Excellente lecture : tendance, budget, cause commune, et une alerte qui aurait prévenu plus tôt."),
            (3, 2, "Bon diagnostic, mais une partie des choix aurait retardé la détection ou dispersé l'enquête."),
            (0, 1, "Une moyenne longue masque les dégradations lentes. Reprenez les leçons SLO et alertes du module 3."),
        ]),
        fiches("fiches-m5", "Fiches de révision Grafana", 4, [
            ("PromQL : débit par service", "`sum by (service) (rate(lab_http_requests_total[$__rate_interval]))`"),
            ("PromQL : taux d'erreurs", "`sum by (service) (rate(…{status=~\"5..\"}[5m])) / sum by (service) (rate(…[5m]))`"),
            ("PromQL : P95", "`histogram_quantile(0.95, sum by (service, le) (rate(…_bucket[5m])))` : garder `le`."),
            ("LogQL : erreurs d'un service", "`{job=\"lab-app\", service=\"payment-service\"} | json | status_code >= 500`"),
            ("LogQL : compter", "`sum by (service) (count_over_time({job=\"lab-app\"} |= \"exhausted\" [5m]))`"),
            ("LogQL : centile sur les journaux", "`quantile_over_time(0.95, {…} | json | unwrap duration_ms [5m]) by (service)`"),
            ("`$__rate_interval`, `$__range`", "Fenêtre adaptée aux courbes ; toute la période affichée, pour une valeur unique."),
            ("Variable multi-valeurs", "`label_values(métrique, étiquette)` ; dans la requête : `étiquette=~\"$variable\"`."),
            ("Règle d'alerte", "Requête + condition + pending period + étiquettes ; une instance par série renvoyée."),
            ("Provisioning", "Fichiers lus au démarrage : sources, tableaux de bord (modèle Classic), alertes. Le fichier fait foi."),
        ]),
        quiz("quiz-m5", "Quiz du module 5", 10, [
            question("q1", "Pourquoi n'affiche-t-on jamais `lab_http_requests_total` sans fonction ?", [
                ("C'est un compteur : il ne fait que croître, il faut son débit ou sa hausse", True),
                ("Prometheus refuse de l'afficher", False),
                ("Il est exprimé en octets", False)],
                "`rate()` donne le débit par seconde, `increase()` la hausse sur une fenêtre.", refs=["prometheus-types"]),
            question("q2", "Quelle requête donne la latence P95 par service ?", [
                ("`histogram_quantile(0.95, sum by (service, le) (rate(lab_http_request_duration_seconds_bucket[5m])))`", True),
                ("`histogram_quantile(0.95, sum by (service) (rate(lab_http_request_duration_seconds_bucket[5m])))`", False),
                ("`avg by (service) (lab_http_request_duration_seconds_sum) * 0.95`", False)],
                "Il faut agréger les seaux en gardant l'étiquette `le`, sinon `histogram_quantile` ne peut rien calculer.", refs=["prometheus-histograms"]),
            question("q3", "Que fait `[$__range]` dans une requête de panneau Stat ?", [
                ("Il calcule sur toute la période affichée par le sélecteur", True),
                ("Il calcule sur les 5 dernières minutes", False),
                ("Il choisit la fenêtre adaptée au tracé d'une courbe", False)],
                "`$__range` est la durée de la période affichée ; `$__rate_interval` est fait pour les courbes.", refs=["grafana-variables"]),
            question("q4", "Pourquoi ne pas faire de `trace_id` une étiquette Loki ?", [
                ("Chaque valeur créerait un flux : la cardinalité exploserait", True),
                ("Loki n'accepte pas les chiffres hexadécimaux", False),
                ("Les étiquettes sont limitées à trois", False)],
                "Les identifiants se filtrent à la requête, après `| json`. Les étiquettes doivent rester peu nombreuses et à faible cardinalité.", refs=["loki-labels"]),
            question("q5", "Quelles requêtes LogQL sont valides ?", [
                ("`{job=\"lab-app\"} |= \"exhausted\"`", True),
                ("`{job=\"lab-app\"} | json | status_code >= 500`", True),
                ("`|= \"exhausted\"`", False),
                ("`{} | json`", False)],
                "Toute requête LogQL commence par un sélecteur de flux avec au moins une condition non vide.", refs=["logql"]),
            vrai_faux("q6", "Une règle d'alerte sur `up{job=\"lab\"}` crée une instance d'alerte par service.", True,
                "Chaque série renvoyée devient une instance : la règle surveille les quatre services et notifie pour celui qui tombe.", refs=["grafana-alerting"]),
            question("q7", "À quoi sert un silence dans Grafana ?", [
                ("À bloquer les notifications des alertes qui correspondent à ses étiquettes, pendant une période", True),
                ("À désactiver définitivement une règle", False),
                ("À masquer un panneau d'un tableau de bord", False)],
                "Les règles continuent d'être évaluées et de changer d'état ; seules les notifications sont retenues.", refs=["grafana-alerting"]),
            question("q8", "Vous modifiez dans l'interface un tableau de bord chargé depuis un fichier. Que se passe-t-il au prochain rechargement du fichier ?", [
                ("La modification est écrasée par le contenu du fichier", True),
                ("Le fichier est mis à jour automatiquement", False),
                ("Grafana crée une copie du tableau de bord", False)],
                "Le fichier fait foi. On conçoit dans l'interface, puis on réexporte vers le fichier.", refs=["grafana-provisioning"]),
            question("q9", "Pour qu'un tableau de bord exporté fonctionne dans une autre instance de Grafana, que faut-il ?", [
                ("Que ses sources de données y aient les mêmes uid", True), ("Que l'instance ait la même adresse", False), ("Que le tableau de bord soit en lecture seule", False)],
                "Les panneaux désignent leurs sources par uid : des sources déclarées par fichier avec des uid fixes rendent les tableaux de bord portables.", refs=["grafana-provisioning"]),
            question("q10", "Quel modèle d'export choisir pour déposer un tableau de bord dans le dossier provisionné du laboratoire ?", [
                ("Classic, en JSON", True), ("V2 Resource, en YAML", False), ("Une capture PNG", False)],
                "Le fournisseur de fichiers du laboratoire lit le modèle Classic en JSON."),
        ], tirage=8),
    ],
)
