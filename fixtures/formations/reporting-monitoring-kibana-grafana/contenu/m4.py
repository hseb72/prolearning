"""Module 4 : Kibana."""

from outils import (approfondir, choix, diapo, diaporama, encadre, etape, fiches, fichier_lab, image, lecon, module, pratique, question, quiz, references, scenario, solution, texte, vrai_faux)

AVANT_TP = r"""
- La branche Kibana du laboratoire tourne : `./lab.sh demarrer kibana`, puis `./lab.sh verifier` jusqu'à « indexation OK ».
- Kibana est ouvert sur http://localhost:5601 avec l'identifiant et le mot de passe écrits dans `.env` (par défaut `formation` / `formation-lab`).
- Les horaires des incidents sont sous la main : `./lab.sh attendu`.
- Le guide en images qui précède le TP montre chaque écran cité, avec des repères numérotés ; vous pouvez y revenir à tout moment depuis le sommaire du module.
- Kibana 9.5 est en anglais : les noms de boutons et de menus sont écrits ici tels qu'ils apparaissent à l'écran.
"""

M4 = module(
    "m4-kibana",
    "Kibana",
    r"""
    Rechercher, analyser, visualiser et alerter avec Kibana sur les journaux et les événements de la plateforme : vues de données, Discover et KQL, ES|QL, Lens, tableaux de bord, règles d'alerte, puis export et réimport des objets. Six unités, chacune avec sa démonstration commentée, et cinq travaux pratiques sur les incidents du laboratoire.
    """,
    [
        "Créer des vues de données et explorer des journaux dans Discover avec KQL et des filtres",
        "Analyser des journaux avec ES|QL : filtrer, calculer, agréger, découper dans le temps",
        "Construire des visualisations Lens, formules comprises",
        "Assembler un tableau de bord lisible, avec des contrôles et une période enregistrée",
        "Créer une règle d'alerte avec une action et la tester sur un incident rejoué",
        "Exporter, réimporter et versionner les objets Kibana",
    ],
    [
        # ---- Unité 1 -------------------------------------------------------
        lecon("kib-prise-en-main", "Prise en main : index, mapping et vues de données", 8, [
            texte(r"""
            Kibana n'a pas de données à lui : il interroge Elasticsearch. Trois notions suffisent pour s'y retrouver.

            - Un **index** est un ensemble de documents JSON. Le laboratoire en remplit deux : `lab-logs` (les journaux applicatifs) et `lab-events` (les événements métier).
            - Le **mapping** fixe le type de chaque champ : `status_code` est un entier, `duration_ms` un nombre à virgule, `service` un mot-clé (*keyword*, valeur exacte, agrégeable), `message` un texte (découpé en mots pour la recherche, avec un sous-champ `message.keyword` pour les agrégations). Un champ mal typé ne s'agrège pas : un code HTTP stocké en texte ne permettrait pas d'écrire `status_code >= 500`.
            - Une **[[vue de données]]** (*data view*) dit à Kibana quels index interroger (`lab-logs*`, avec un joker) et quel champ porte le temps (`@timestamp`). Discover, Lens, les tableaux de bord et les règles d'alerte partent tous d'une vue de données.
            """),
            texte(r"""
            ### Se repérer dans Kibana 9.5

            Le menu principal (icône ☰ en haut à gauche) regroupe :

            - **Analytics** : **Discover** (explorer les documents), **Dashboards**, **Visualize library** (les visualisations enregistrées) ;
            - **Stack Management**, en bas du menu : **Data views** et **Saved objects** (section Kibana), **Rules** et **Connectors** (section Alerts and Insights), **Index Management** (section Data).

            Le **sélecteur de période**, en haut à droite de Discover et des tableaux de bord, s'applique à tout ce qui est affiché. Les dates sont affichées dans le fuseau du navigateur ; elles sont stockées en UTC.
            """),
            encadre("exemple", r"""
            1. Menu ☰ › **Stack Management** › **Data views** › **Create data view**.
            2. **Name** : `Journaux applicatifs (lab-logs)`. **Index pattern** : `lab-logs*`. À droite, Kibana liste l'index `lab-logs` qui correspond : le joker est bon.
            3. **Timestamp field** : `@timestamp` (proposé d'office, car c'est le seul champ de type date).
            4. **Save data view to Kibana**. La page de la vue liste ses 14 champs avec leur type : vérifiez que `status_code` et `duration_ms` sont bien des nombres.

            Pourquoi `lab-logs*` et pas `lab-logs` ? Pour qu'une future rotation des index (`lab-logs-2026.12`, `lab-logs-2027.01`) soit prise en compte sans toucher à la vue.
            """, "Démonstration : créer la vue de données des journaux"),
            approfondir("Vue de données et sécurité", r"""
            Une vue de données n'est pas une frontière de sécurité : elle ne fait que désigner des index. Ce qu'un utilisateur a le droit de lire se règle dans Elasticsearch, par des rôles qui accordent la lecture sur des index (voire sur certains champs ou documents). Le compte `formation` du laboratoire est super-utilisateur pour simplifier ; en production, un compte d'exploitation n'a que la lecture sur les index qui le concernent, et les objets Kibana se rangent par **espaces** (*spaces*), un par équipe par exemple.
            """, ["kibana-data-views"]),
            references("kibana-data-views", "kibana-docker"),
        ]),
        lecon("kib-discover-kql", "Discover et KQL : trouver les bons documents", 10, [
            texte(r"""
            **Discover** affiche les documents de la vue de données sur la période choisie, du plus récent au plus ancien, avec un histogramme du nombre de documents dans le temps.

            | Zone | Usage |
            |---|---|
            | Barre de requête | Une requête **[[KQL]]** (*Filter your data using KQL syntax*) |
            | Bouton ⊕ à gauche de la barre | Ajouter un **filtre** (une pastille), qu'on peut désactiver, inverser, épingler |
            | Liste des champs, à gauche | Un clic sur un champ affiche ses valeurs les plus fréquentes, avec ⊕ et ⊖ pour filtrer |
            | Histogramme | Cliquer-glisser sur une zone resserre la période ; le menu *No breakdown* découpe les barres par un champ |
            | Tableau | *Add field as column* sur un champ en fait une colonne ; l'icône ↗ d'une ligne ouvre le document complet |
            | Onglet *Field statistics* | Distribution de chaque champ sur la période |
            """),
            texte(r"""
            ### L'essentiel de KQL

            ```text
            service : "payment-service"
            status_code >= 500
            service : "payment-service" and status_code >= 500
            service : ("contract-service" or "customer-service")
            not level : "info"
            message : "exhausted"
            error_type : *
            ```

            - `champ : valeur` cherche une valeur ; sur un champ texte comme `message`, un mot suffit (`message : exhausted`), entre guillemets pour une expression exacte.
            - `and`, `or`, `not` et les parenthèses combinent les conditions ; `<`, `<=`, `>`, `>=` comparent nombres et dates.
            - `champ : *` garde les documents où le champ existe.
            - Le joker `*` fonctionne dans une valeur (`route : /api/payments*`).
            """),
            encadre("a_retenir", r"""
            Une **requête KQL** et des **filtres** se combinent : la requête est vite écrite et partageable en texte, les filtres se manipulent à la souris et s'épinglent d'une application à l'autre. Les deux sont enregistrés avec une session Discover ou un tableau de bord.
            """),
            encadre("exemple", r"""
            1. Discover, vue **Journaux applicatifs (lab-logs)**, période **Last 24 hours**.
            2. Requête : `environment : "production" and status_code >= 500`. L'histogramme montre des pics : chacun est un incident candidat.
            3. **No breakdown** › `service` : les barres se colorent par service. Le premier pic de l'historique est surtout `payment-service` et `api-gateway`.
            4. Cliquer-glisser sur ce pic : la période se resserre sur une demi-heure environ.
            5. Champ `message`, dans la liste de gauche : la valeur dominante est « Unhandled exception while processing payment… ». ⊕ la transforme en filtre.
            6. Ajouter les colonnes `service`, `status_code`, `message`, `trace_id`. Ouvrir un document (↗), copier son `trace_id`, puis remplacer la requête par `trace_id : "<la valeur copiée>"` : on voit les deux lignes de la requête, celle de `payment-service` et celle de l'`api-gateway` qui a relayé l'erreur.
            7. **Save** › nommer la session « INC-01 — erreurs de paiement ». Elle garde la requête, les filtres, les colonnes et le tri ; la période, elle, n'est pas enregistrée.
            """, "Démonstration : isoler INC-01"),
            approfondir("KQL, Lucene, Query DSL : pourquoi trois langages ?", r"""
            Kibana a longtemps utilisé la syntaxe Lucene (`status_code:[500 TO 599]`), toujours disponible dans le menu de la barre de requête. KQL, plus lisible, l'a remplacée par défaut. Les deux sont traduits en **Query DSL**, le JSON qu'Elasticsearch reçoit réellement : le bouton *Inspect* d'un panneau ou de Discover montre cette requête et la réponse, utile pour comprendre un résultat surprenant. ES|QL, vu dans l'unité suivante, est un langage différent : il ne se contente pas de filtrer, il calcule.
            """, ["kibana-kql"]),
            references("kibana-discover", "kibana-kql"),
        ]),
        diaporama("guide-discover", "Guide en images : vues de données et Discover", 9, [
            diapo("kib-menu-gestion", "1. Ouvrir Stack Management", r"""
            Menu principal de Kibana, déroulé jusqu'en bas. Repère 1 : le titre du groupe Management. Dessous : Dev Tools, Workflows, Integrations, Fleet, Osquery, Stack Monitoring, Cloud Connect, puis Stack Management (repère 2) et Streams.
            """, r"""
            Cliquez sur ☰, en haut à gauche, puis faites défiler le menu jusqu'en bas.

            - ① le groupe **Management** ;
            - ② **Stack Management** : la page d'administration de Kibana (vues de données, objets enregistrés, règles, connecteurs).
            """),
            diapo("kib-vues-de-donnees", "2. La page Data Views", r"""
            Page Stack Management, colonne de gauche avec les sections Ingest, Data, Alerts and Insights, Cluster performance, Security et Kibana. Repère 1 : le lien Data Views, dans la section Kibana, en bas de la colonne. Au centre, la page vide « How do you want to explore your data? » avec deux cartes : Create a data view et son bouton Create data view (repère 2), et Query your data with ES|QL avec le bouton Try ES|QL.
            """, r"""
            - ① **Data Views**, tout en bas de la colonne de gauche (section **Kibana**) ;
            - ② **Create data view**. Quand une vue existe déjà, la page affiche la liste des vues et un bouton **Create data view** en haut à droite.

            La même colonne donne accès à **Rules** et **Connectors** (section *Alerts and Insights*) et à **Saved objects** (section *Kibana*), utilisés dans les TP suivants.
            """),
            diapo("kib-creer-vue", "3. Créer une vue de données", r"""
            Volet « Create data view ». À gauche : le champ Name, rempli avec « Journaux applicatifs (lab-logs) » (repère 1) ; le champ Index pattern, avec lab-logs* (repère 2) ; la liste Timestamp field, sur @timestamp (repère 3). À droite, un bandeau vert « Your index pattern matches 1 source » et la liste Matching sources, qui contient l'index lab-logs (repère 4). En bas, le bouton bleu Save data view to Kibana (repère 5).
            """, r"""
            - ① **Name** : le nom affiché partout dans Kibana ;
            - ② **Index pattern** : `lab-logs*` ;
            - ③ **Timestamp field** : `@timestamp`, proposé d'office ;
            - ④ à droite, la liste des index qui correspondent : si elle est vide, le motif est faux ou l'indexation n'a pas commencé (`./lab.sh verifier`) ;
            - ⑤ **Save data view to Kibana**.
            """),
            diapo("kib-discover", "4. Discover", r"""
            Discover. Repère 1 : la liste Data view, sur Journaux applicatifs (lab-logs). Repère 2 : la requête environment : "production" and status_code >= 500. Repère 3 : la période Last 24 hours. Repère 4 : Refresh. Repère 5 : No breakdown, au-dessus de l'histogramme à pics. Repère 6 : le nombre de documents, 1 591. Repère 7 : le champ service, à gauche. Repère 8 : la flèche d'ouverture de la première ligne.
            """, r"""
            Menu ☰ › **Discover**.

            - ① **Data view** : la vue interrogée. Par défaut, Discover ouvre « All logs » : choisissez votre vue ;
            - ② la **barre de requête** : tapez la requête KQL, puis Entrée ;
            - ③ la **période** (diapositive 8) ;
            - ④ **Refresh** relance la recherche ;
            - ⑤ **No breakdown** : choisissez un champ (`service`) pour colorer les barres par valeur ;
            - ⑥ le **nombre de documents** trouvés ;
            - ⑦ la **liste des champs** : cliquez sur un nom pour voir ses valeurs (diapositive 6) ;
            - ⑧ la **flèche** au début d'une ligne ouvre le document complet (diapositive 7).

            Cliquer-glisser sur l'histogramme resserre la période sur la zone choisie.
            """),
            diapo("kib-discover-barre", "5. Discover : ES|QL, ouvrir, enregistrer", r"""
            Haut de Discover, à droite. Repère 1 : le bouton Query in ES|QL. Repère 2 : le bouton ⋮ (trois points verticaux). Repère 3 : le bouton Save. À gauche, Share ; dessous, la période Last 24 hours et Refresh.
            """, r"""
            - ① **Query in ES|QL** : passe Discover en mode ES|QL (TP-KIB-02) ; **Switch to Classic** revient au mode KQL ;
            - ② **⋮** : un menu dont **Open**, pour rouvrir une session Discover enregistrée ;
            - ③ **Save** : enregistrer la session (requête, filtres, colonnes, tri) sous un nom.
            """),
            diapo("kib-discover-champ", "6. Les valeurs d'un champ", r"""
            Discover, liste des champs à gauche. Le champ message (repère 1) est sélectionné ; une fenêtre (repère 2) affiche son titre, trois icônes (ajouter en colonne, filtrer, modifier), une description, la rubrique Top values avec « Unhandled exception while processing payment: NullPointerException in CardAuthorizer » à 100 %, « Calculated from 66 records », et un bouton Visualize.
            """, r"""
            - ① cliquez sur le **nom d'un champ** dans la liste de gauche ;
            - ② la fenêtre montre ses **valeurs les plus fréquentes** (*Top values*). À droite de chaque valeur, ⊕ la transforme en filtre, ⊖ l'exclut. En haut, l'icône ⊕ ajoute le champ en **colonne** du tableau ; **Visualize** ouvre Lens.

            Pour ajouter une colonne sans ouvrir la fenêtre, survolez le champ : un bouton ⊕ apparaît à droite de son nom.
            """),
            diapo("kib-discover-document", "7. Ouvrir un document", r"""
            Discover avec, à droite, le volet « Document » ouvert. Repère 1 : la flèche de la première ligne du tableau, qui a ouvert le volet. Le volet a deux onglets, Table et JSON, une recherche, puis la liste Field / Value : _id, _index lab-logs, @timestamp, duration_ms 264.4, environment production, error_type UnhandledException, level error, message, route, service payment-service, status_code 500, et trace_id aa50874f1a30915ec36fafb905edf6c6 (repère 2).
            """, r"""
            - ① la **flèche** au début d'une ligne ouvre le volet **Document** ;
            - ② chaque champ et sa valeur, ici le `trace_id`. Sélectionnez la valeur à la souris et copiez-la (Ctrl+C, ou Cmd+C sur Mac).

            Survoler une ligne du volet affiche des boutons pour filtrer sur cette valeur ou ajouter le champ en colonne. La croix, en haut à droite du volet, le referme.
            """),
            diapo("kib-periode", "8. Choisir la période", r"""
            Discover, sélecteur de période ouvert. Le champ de période est devenu une zone de saisie contenant « -24h » ; dessous, une liste (repère 1) avec les onglets Presets et Recent, et les choix Today, Yesterday, Last 1 minute, Last 15 minutes, Last 30 minutes, Last 1 hour, Last 3 hours (repère 2), puis Calendar et Custom range (repère 3). En bas, le fuseau GMT+01:00 – Europe/Paris.
            """, r"""
            Cliquez sur la période (le texte à côté de l'icône de calendrier).

            - ① la zone devient modifiable : tapez une durée courte, comme `-24h` (24 heures) ou `-7d` (7 jours), puis Entrée ;
            - ② ou cliquez sur une période toute faite (*Presets*) ;
            - ③ **Custom range** : des dates de début et de fin précises, à la minute (fenêtre d'un incident).

            Les dates s'affichent dans le fuseau du navigateur.
            """),
        ], obligatoire=False),
        pratique("tp-kib-01-explorer", "TP-KIB-01 : explorer les journaux et reconstituer INC-01", 20, r"""
        Créer les deux vues de données du laboratoire, retrouver dans Discover l'incident INC-01 (hausse des erreurs 500 de `payment-service`), en décrire la fenêtre, le volume et la cause apparente, suivre une requête de bout en bout par son `trace_id` et enregistrer la session de recherche.
        """, [
            etape("Créer les deux vues de données", r"""
            Diapositives 1 à 3 du guide en images : menu ☰ › **Stack Management** (tout en bas du menu) › **Data Views** (en bas de la colonne de gauche) › **Create data view**. Remplissez **Name** et **Index pattern**, vérifiez **Timestamp field**, puis **Save data view to Kibana**. Deux fois :

            | Name | Index pattern | Timestamp field |
            |---|---|---|
            | `Journaux applicatifs (lab-logs)` | `lab-logs*` | `@timestamp` |
            | `Événements métier (lab-events)` | `lab-events*` | `@timestamp` |
            """, r"""
            La vue des journaux compte 14 champs, celle des événements 9. `status_code` est de type *number*, `service` de type *string* (keyword).
            """),
            etape("Repérer les incidents dans l'histogramme", r"""
            Diapositive 4 du guide en images. Menu ☰ › **Discover**. Dans la liste **Data view** (en haut à gauche), choisissez « Journaux applicatifs (lab-logs) ». Période : cliquez dessus, tapez `-24h`, Entrée. Dans la barre de requête, collez puis appuyez sur Entrée :

            ```text
            environment : "production" and status_code >= 500
            ```

            Cliquez sur **No breakdown**, au-dessus de l'histogramme, et choisissez `service` : les barres se colorent par service. Survolez une barre pour lire son heure et le détail par service. Comparez les pics avec la liste de `./lab.sh attendu`.
            """, r"""
            Plusieurs pics nets : celui d'INC-01 (`payment-service` et `api-gateway`), celui d'INC-03 (`customer-service`), et le plus haut, INC-05 (`api-gateway` seul). Un bruit de fond d'erreurs 500 isolées existe en dehors des incidents.
            """),
            etape("Isoler INC-01 et le chiffrer", r"""
            Resserrez la période sur la fenêtre d'INC-01 : cliquez-glissez sur le pic dans l'histogramme, ou, pour la précision, cliquez sur la période › **Custom range** et saisissez le début et la fin donnés par `./lab.sh attendu INC-01` (diapositive 8). Remplacez la requête par :

            ```text
            environment : "production" and status_code >= 500 and service : "payment-service"
            ```

            Relevez le nombre de documents (**Documents (N)**, au-dessus du tableau) et la valeur dominante du champ `message` : cliquez sur `message` dans la liste de gauche (diapositive 6).
            """, r"""
            Le nombre d'erreurs 500 de `payment-service` sur la fenêtre est celui que donne `./lab.sh attendu INC-01` (ligne « payment-service 500 », de l'ordre de 35). Le message est « Unhandled exception while processing payment: NullPointerException in CardAuthorizer ».
            """),
            etape("Suivre une requête de bout en bout", r"""
            Ajoutez les colonnes `service`, `status_code`, `message` et `trace_id` : survolez chaque champ dans la liste de gauche et cliquez sur le ⊕ qui apparaît. Ouvrez un document avec la flèche au début de sa ligne (diapositive 7) et copiez la valeur de son `trace_id`. Remettez la période à `-24h`, puis cherchez :

            ```text
            trace_id : "collez-ici-la-valeur"
            ```

            Recommencez avec le `transaction_id` du même document : choisissez la vue **Événements métier (lab-events)** dans la liste **Data view** et cherchez `transaction_id : "la-valeur"`.
            """, r"""
            Deux lignes de journal partagent le `trace_id` : celle de `payment-service` (500, le message d'exception) et celle de l'`api-gateway` (500, « Upstream response relayed »). Côté événements, la transaction compte `transaction_initiee`, `contrat_cree` puis `transaction_refusee` avec le motif `erreur_technique`.
            """),
            etape("Mesurer la part d'erreurs", r"""
            Toujours sur la fenêtre d'INC-01, remplacez la requête par `environment : "production" and service : "payment-service"`, sans condition sur le statut, et notez le nombre total de requêtes. Calculez la part d'erreurs 500.
            """, r"""
            Environ une requête sur quatre en erreur (25 %), contre moins de 0,5 % en temps normal : l'incident est net.
            """),
            etape("Enregistrer la session", r"""
            Revenez à la vue des journaux, remettez la requête de l'étape 3, gardez les colonnes, puis **Save** (en haut à droite, diapositive 5) : titre « TP-KIB-01 — INC-01 erreurs de paiement », **Save**. Pour vérifier, ouvrez un nouvel onglet Discover (bouton **+** à côté de l'onglet en cours), puis **⋮** › **Open** et choisissez la session : elle restitue requête et colonnes.
            """, r"""
            La session rouvre la requête, les colonnes et le tri. La période n'est pas restaurée : elle suit le sélecteur.
            """),
        ], [
            "Les vues de données lab-logs* et lab-events* existent, avec @timestamp comme champ de temps",
            "J'ai situé les pics d'INC-01, INC-03 et INC-05 sur l'histogramme des erreurs",
            "Mon nombre d'erreurs 500 de payment-service pendant INC-01 est celui de ./lab.sh attendu INC-01",
            "J'ai retrouvé les deux lignes de journal d'une même requête par son trace_id",
            "La session Discover « TP-KIB-01 » est enregistrée et se rouvre avec ses colonnes",
        ], environnement=AVANT_TP, solution=solution("Corrigé et pistes", r"""
        - **Aucun document** : vérifiez la vue choisie dans **Data view** (pas « All logs »), la période (les incidents sont dans les 24 dernières heures) et l'orthographe des valeurs ; KQL respecte la casse sur les champs *keyword* (`Payment-Service` ne trouve rien).
        - **La liste Data view ne propose pas mes vues** : elles n'ont pas été enregistrées (bouton **Save data view to Kibana** du volet de création). Retournez dans **Stack Management** › **Data Views**.
        - **Écart avec `./lab.sh attendu`** : les chiffres attendus portent sur l'environnement `production` et sur la fenêtre exacte de l'incident. Saisissez les dates de début et de fin dans le sélecteur (**Custom range**), à la minute.
        - **Pourquoi l'`api-gateway` compte-t-elle autant d'erreurs que `payment-service` ?** Elle relaie le statut du service appelé : chaque erreur apparaît deux fois, une par service traversé. Pour compter les erreurs « vues par les clients », on filtre sur `service : "api-gateway"` ; pour trouver leur origine, on exclut la passerelle.
        - **Requête de contrôle en ES|QL** (unité suivante) : `FROM lab-logs | WHERE service == "payment-service" AND status_code == 500 | STATS n = COUNT(*) BY message`.
        """), refs=["kibana-discover", "kibana-kql"]),
        # ---- Unité 2 -------------------------------------------------------
        lecon("kib-esql", "Analyser avec ES|QL", 10, [
            texte(r"""
            KQL filtre ; **[[ES|QL]]** calcule. Une requête ES|QL enchaîne des commandes séparées par des tubes `|`, chacune travaillant sur le résultat de la précédente :

            ```text
            FROM lab-logs
            | WHERE environment == "production" AND service != "api-gateway"
            | STATS requetes = COUNT(*),
                    erreurs = COUNT(*) WHERE status_code >= 500,
                    p95 = PERCENTILE(duration_ms, 95)
                 BY service
            | EVAL taux = ROUND(100.0 * erreurs / requetes, 2)
            | SORT taux DESC
            ```

            | Commande | Rôle |
            |---|---|
            | `FROM` | L'index (ou le motif d'index) à lire |
            | `WHERE` | Garder les lignes qui vérifient la condition (`==`, `!=`, `>=`, `AND`, `OR`, `LIKE`) |
            | `EVAL` | Calculer une nouvelle colonne |
            | `STATS … BY …` | Agréger (`COUNT`, `SUM`, `AVG`, `PERCENTILE`, `COUNT_DISTINCT`, `MAX`…) par groupe ; `WHERE` après une agrégation la restreint |
            | `BUCKET(@timestamp, 5 minutes)` | Découper le temps en tranches, dans un `BY` |
            | `SORT`, `LIMIT`, `KEEP` | Trier, limiter, choisir les colonnes |
            """),
            image("kib-esql", "Discover en mode ES|QL. En haut à gauche, le bouton bleu Search (repère 2) et la période Last 24 hours (repère 3) ; en haut à droite, Switch to Classic. Dessous, l'éditeur (repère 1) avec la fin de la requête : STATS … BY service, EVAL taux, SORT taux DESC. Résultat : un graphique en barres et trois groupes, customer-service (41 290 requêtes, 436 erreurs), payment-service (16 800, 66), contract-service (24 410, 69).",
                  "Discover en mode ES|QL : ① l'éditeur de requête, ② Search pour l'exécuter, ③ la période."),
            texte(r"""
            ### Dans Discover

            Le bouton **Query in ES|QL**, en haut de Discover, bascule en mode ES|QL : la barre accepte une requête complète, et le résultat s'affiche en tableau, avec une visualisation proposée automatiquement quand la requête agrège. Le sélecteur de période **s'applique** à la requête : inutile de filtrer `@timestamp` à la main. Pour revenir aux vues de données et à KQL, utilisez le même bouton.

            Différences à connaître avec KQL :

            - les chaînes se comparent avec `==` et des guillemets doubles ;
            - la casse des noms de champs compte, celle des commandes non ;
            - une requête sans `STATS` renvoie au plus 1 000 lignes par défaut ; ajoutez `LIMIT` pour en changer.
            """),
            encadre("exemple", r"""
            Objectif : voir l'évolution de la latence de `contract-service`, heure par heure, sur 24 heures.

            ```text
            FROM lab-logs
            | WHERE service == "contract-service" AND environment == "production"
            | STATS p95 = PERCENTILE(duration_ms, 95), requetes = COUNT(*)
                 BY heure = BUCKET(@timestamp, 1 hour)
            | SORT heure
            ```

            Discover propose une courbe de `p95` par heure : l'heure d'INC-02 dépasse nettement les autres (de l'ordre de 900 ms, contre 190 ms d'habitude). En remplaçant `1 hour` par `5 minutes` et en resserrant la période sur l'incident, on voit la latence monter en quelques minutes puis rester haute pendant une heure.
            """, "Démonstration : la latence de contract-service heure par heure"),
            encadre("attention", r"""
            Un centile calculé sur une tranche de 5 minutes la nuit repose sur quelques dizaines de requêtes : il varie beaucoup d'une tranche à l'autre. Affichez toujours le nombre de requêtes (`COUNT(*)`) à côté d'un centile pour juger de sa solidité.
            """),
            approfondir("ES|QL ou visualisations : quand utiliser quoi ?", r"""
            ES|QL est idéal pour l'enquête : une question, une requête, un résultat, sans rien construire. Pour un indicateur qu'on veut regarder tous les jours, une visualisation Lens sur un tableau de bord reste plus confortable. Les deux se rejoignent : Lens sait construire une visualisation à partir d'une requête ES|QL (*Visualization (query)* dans le menu d'ajout d'un tableau de bord), et une règle d'alerte peut reposer sur une requête ES|QL.
            """, ["esql"]),
            references("esql"),
        ]),
        pratique("tp-kib-02-analyser", "TP-KIB-02 : analyse temporelle et corrélation (INC-02, INC-03, INC-04)", 25, r"""
        Utiliser ES|QL pour chiffrer trois incidents : la latence d'INC-02, la saturation d'INC-03 et ses conséquences sur la passerelle, la baisse du taux d'acceptation d'INC-04. Comparer chaque résultat aux chiffres de référence.
        """, [
            etape("Le tableau de bord de la journée en une requête", r"""
            1. Discover › **Query in ES|QL** (en haut à droite, diapositive 5 du guide précédent). Un éditeur de requête remplace la barre KQL.
            2. Période : `-24h`.
            3. Effacez le contenu de l'éditeur (Ctrl+A puis Suppr), collez la requête, puis cliquez sur le bouton bleu **Search** (ou Ctrl+Entrée) :

            ```text
            FROM lab-logs
            | WHERE environment == "production" AND service != "api-gateway"
            | STATS requetes = COUNT(*),
                    erreurs = COUNT(*) WHERE status_code >= 500,
                    p95 = PERCENTILE(duration_ms, 95)
                 BY service
            | EVAL taux = ROUND(100.0 * erreurs / requetes, 2)
            | SORT taux DESC
            ```
            """, r"""
            Trois lignes, une par service métier. Les taux d'erreurs restent sous 1 % sur la journée : un incident de 30 minutes pèse peu sur 24 heures. Le P95 de `payment-service` est le plus élevé (de l'ordre de 340 ms).
            """),
            etape("INC-02 : la latence de contract-service", r"""
            Calculez le P95 par heure, puis par tranche de 5 minutes autour de l'incident :

            ```text
            FROM lab-logs
            | WHERE service == "contract-service" AND environment == "production"
            | STATS p95 = PERCENTILE(duration_ms, 95), requetes = COUNT(*)
                 BY tranche = BUCKET(@timestamp, 5 minutes)
            | SORT tranche
            ```

            Resserrez la période sur la fenêtre d'INC-02 (`./lab.sh attendu INC-02`), avec un quart d'heure de marge de chaque côté.
            """, r"""
            Le P95 passe d'environ 190 ms à plus d'une seconde en quelques minutes, puis reste élevé pendant l'heure de l'incident. Sur toute la fenêtre, le P95 de `contract-service` est proche de la valeur « Latence P95 » de `./lab.sh attendu INC-02`.
            """),
            etape("INC-02 : les conséquences pour les clients", r"""
            Les requêtes trop lentes sont coupées par la passerelle au bout de 3 secondes. Sur la fenêtre d'INC-02 :

            ```text
            FROM lab-logs
            | WHERE service == "api-gateway" AND upstream == "contract-service"
            | STATS requetes = COUNT(*), coupees = COUNT(*) WHERE status_code == 504
            ```
            """, r"""
            Quelques requêtes en 504 (*Upstream contract-service timed out after 3000 ms*) : une latence qui monte finit par produire des erreurs.
            """),
            etape("INC-03 : corréler la saturation et les erreurs", r"""
            Sur la fenêtre d'INC-03 :

            ```text
            FROM lab-logs
            | WHERE environment == "production" AND status_code == 503
            | STATS n = COUNT(*) BY service, message
            | SORT n DESC
            ```

            Puis prenez un `trace_id` d'une erreur 503 de `customer-service` et retrouvez la ligne de la passerelle :

            ```text
            FROM lab-logs
            | WHERE trace_id == "collez-ici-la-valeur"
            | KEEP @timestamp, service, status_code, duration_ms, message
            ```
            """, r"""
            Autant de 503 côté `customer-service` (« Database connection pool exhausted (50/50 in use)… ») que côté `api-gateway` : chaque rejet du service remonte au client. Les durées des requêtes rejetées sont d'environ 2 000 ms : le temps d'attente d'une connexion avant abandon.
            """),
            etape("INC-04 : le taux d'acceptation heure par heure", r"""
            Cette fois dans l'index des événements, sur 24 heures :

            ```text
            FROM lab-events
            | WHERE environment == "production"
            | STATS initiees = COUNT(*) WHERE event_type == "transaction_initiee",
                    acceptees = COUNT(*) WHERE event_type == "transaction_acceptee"
                 BY heure = BUCKET(@timestamp, 1 hour)
            | EVAL taux = ROUND(100.0 * acceptees / initiees, 1)
            | SORT taux ASC
            | LIMIT 5
            ```

            Puis, sur la fenêtre d'INC-04, la répartition des refus :

            ```text
            FROM lab-events
            | WHERE environment == "production" AND event_type == "transaction_refusee"
            | STATS refus = COUNT(*) BY reason
            | SORT refus DESC
            ```
            """, r"""
            Les heures d'INC-04 ont les taux les plus bas (autour de 60 %, contre plus de 85 % d'habitude). Les refus sont dominés par `score_risque_eleve`, comme l'indique `./lab.sh attendu INC-04` : c'est une règle métier, pas une panne technique.
            """),
            etape("Enregistrer l'analyse", r"""
            Enregistrez la dernière requête comme session Discover : « TP-KIB-02 — refus par motif ». Une session ES|QL s'enregistre comme une session classique et peut être ajoutée à un tableau de bord.
            """),
        ], [
            "J'ai obtenu le tableau requêtes, erreurs, P95 et taux par service sur 24 heures",
            "J'ai montré la hausse du P95 de contract-service pendant INC-02, par tranches de 5 minutes",
            "J'ai relié les 503 de customer-service à ceux de l'api-gateway pendant INC-03",
            "J'ai trouvé les heures au taux d'acceptation le plus bas et le motif de refus dominant pendant INC-04",
            "Mes chiffres concordent avec ceux de ./lab.sh attendu",
        ], environnement=AVANT_TP, solution=solution("Corrigé et pistes", r"""
        - **`Unknown column`** : la casse compte (`status_code`, pas `Status_Code`) ; les champs sont ceux du README du laboratoire.
        - **`STATS … WHERE` refusé** : cette forme demande ES|QL 8.16 ou plus. Sur une version plus ancienne : `EVAL erreur = CASE(status_code >= 500, 1, 0) | STATS erreurs = SUM(erreur), requetes = COUNT(*) BY service`.
        - **P95 légèrement différent de `./lab.sh attendu`** : Elasticsearch calcule les centiles avec un algorithme d'approximation (TDigest), et votre période peut déborder de quelques secondes. Un écart de quelques millisecondes est normal.
        - **Pourquoi 503 et pas 500 pendant INC-03 ?** 503 (*Service Unavailable*) signale un service qui refuse temporairement la charge, ici faute de connexion libre. C'est une information de diagnostic en soi.
        """, ["esql"]), refs=["esql"]),
        # ---- Unité 3 -------------------------------------------------------
        lecon("kib-lens", "Visualiser avec Lens", 10, [
            texte(r"""
            **[[Lens]]** est l'éditeur de visualisations de Kibana. On l'ouvre depuis un tableau de bord (**Add** › **Visualization**) ou depuis un champ de Discover (bouton **Visualize**).

            | Zone | Rôle |
            |---|---|
            | Liste des champs, à gauche | Glisser un champ dans l'espace de travail : Lens propose une visualisation |
            | Espace de travail, au centre | L'aperçu, et en dessous des suggestions d'autres types |
            | Panneau de configuration, à droite | Le type de graphique, et ses dimensions : **Horizontal axis**, **Vertical axis**, **Breakdown** |

            Chaque dimension se règle d'un clic : une fonction (*Count*, *Average*, *Percentile*, *Unique count*…), un champ, un libellé, un format (pourcentage, durée).
            """),
            texte(r"""
            ### Les formules

            La fonction **Formula** combine des agrégations, chacune pouvant porter son propre filtre KQL :

            ```text
            count(kql='status_code >= 500') / count()
            ```

            C'est le taux d'erreurs : le nombre de documents en erreur divisé par le nombre total, sur chaque tranche de temps. Réglez le format sur **Percent**. Autres exemples :

            ```text
            1 - count(kql='status_code >= 500') / count()
            percentile(duration_ms, percentile=95)
            count(kql='event_type : "transaction_acceptee"') / count(kql='event_type : "transaction_initiee"')
            ```

            ### Autres fonctions utiles

            - **Filters**, en dimension de découpage : des catégories définies par des requêtes KQL (« 2xx », « 4xx », « 5xx »), plus parlantes que les 10 valeurs de `status_code` ;
            - **Top values** : les N valeurs les plus fréquentes d'un champ, avec ou sans « Other » ;
            - **Reference lines** (calque à ajouter) : une ligne horizontale pour un seuil ou un objectif ;
            - l'intervalle de temps de l'axe horizontal, automatique par défaut, se fixe dans **@timestamp** › **Minimum interval**.
            """),
            encadre("exemple", r"""
            1. Discover › vue des journaux › champ `@timestamp` › **Visualize** : Lens s'ouvre sur un histogramme du nombre de documents.
            2. Requête en haut : `service : "api-gateway" and environment : "production"`.
            3. Type **Bar vertical stacked**. **Breakdown** › fonction **Filters** : trois filtres, libellés `2xx`, `4xx`, `5xx`, avec `status_code < 300`, `status_code >= 400 and status_code < 500` et `status_code >= 500`.
            4. Clic sur la dimension verticale › libellé « Requêtes ».
            5. Couleurs : vert, orange, rouge, dans la légende ou la dimension *Breakdown*.
            6. **Save** › « Requêtes par classe de statut », case **Add to library** cochée pour la réutiliser.

            On voit d'un coup d'œil les deux pics rouges d'INC-05 (le plus haut) et d'INC-06 (une montée lente), et la variation du trafic entre le jour et la nuit.
            """, "Démonstration : les requêtes par classe de statut"),
            approfondir("Visualisations « by value » et « by reference »", r"""
            Une visualisation créée dans un tableau de bord y est enregistrée **par valeur** : elle n'existe que là. Une visualisation enregistrée dans la **Visualize library** est **par référence** : plusieurs tableaux de bord la partagent, et la modifier les change tous. La bibliothèque convient aux indicateurs communs (le taux d'erreurs de référence) ; la valeur, aux panneaux propres à un tableau de bord. On passe de l'un à l'autre par le menu du panneau (*Save to library*, *Unlink from library*).
            """, ["kibana-lens"]),
            references("kibana-lens"),
        ]),
        # ---- Unité 4 -------------------------------------------------------
        lecon("kib-tableaux-de-bord", "Tableaux de bord Kibana", 10, [
            texte(r"""
            Un tableau de bord Kibana assemble des panneaux (visualisations Lens, sessions Discover, texte, liens) qui partagent la même **période**, la même **requête** et les mêmes **filtres**.

            Création : **Analytics › Dashboards › Create dashboard**. En mode édition, le bouton **Add** ouvre le panneau *Add to dashboard* :

            - **Visualization** (Lens), **Visualization (query)** (Lens sur une requête ES|QL) ;
            - **Discover session**, pour un tableau de documents ;
            - **Controls** : **Control** (une liste de valeurs ou une plage, pour filtrer tout le tableau de bord), **Time slider** ;
            - **Markdown text**, **Links** (vers un autre tableau de bord), **Collapsible section** (une section repliable).

            Les panneaux se déplacent et se redimensionnent à la souris. Chaque panneau a un menu (⋮) : modifier, dupliquer, *Inspect* (voir les données et la requête), *Explore in Discover*.
            """),
            texte(r"""
            ### Quatre réglages qui changent tout

            1. **Les contrôles** : une liste déroulante sur `service` et une sur `environment` évitent de dupliquer le tableau de bord par service. Le contrôle filtre tous les panneaux dont la vue de données contient le champ.
            2. **La période enregistrée** : à l'enregistrement, l'option **Store time with dashboard** fixe la période d'ouverture (24 dernières heures pour l'astreinte, 7 jours pour un rapport).
            3. **Les filtres épinglés** et la requête du tableau de bord s'appliquent à tous les panneaux, en plus de leurs filtres propres.
            4. **Le rafraîchissement automatique** (sélecteur de période › *Refresh every*) : utile sur un écran d'exploitation, inutile sur un rapport.

            ### Partager

            **Share** donne un lien (avec ou sans la période en cours). Avec la licence gratuite, on partage des liens et on exporte des données en CSV depuis Discover ; les rapports PDF et PNG planifiés relèvent des licences payantes.
            """),
            encadre("exemple", r"""
            1. **Create dashboard** › **Add** › **Visualization**. Type **Metric**, fonction **Formula** : `1 - count(kql='status_code >= 500') / count()`, format **Percent**, 2 décimales, libellé « Disponibilité ». Requête du panneau : `service : "api-gateway" and environment : "production"`. **Save and return**.
            2. **Add** › **Control** › champ `service`, puis un second contrôle sur `environment`.
            3. **Add** › **From library** › « Requêtes par classe de statut » (la visualisation de la démonstration précédente).
            4. **Add** › **Markdown text** : une ligne qui dit à qui sert le tableau de bord et l'objectif de 99,5 %.
            5. **Save** › titre « Souscription — vue d'astreinte », **Store time with dashboard** coché, période **Last 24 hours**.

            En choisissant `payment-service` dans le contrôle, la disponibilité et l'histogramme se restreignent à ce service : un seul tableau de bord sert les quatre.
            """, "Démonstration : un tableau de bord d'astreinte en cinq panneaux"),
            approfondir("Pourquoi la disponibilité change-t-elle quand on filtre sur un service ?", r"""
            Le filtre du contrôle s'ajoute à la requête du panneau. Si le panneau « Disponibilité » est restreint à `service : "api-gateway"` et qu'on choisit `payment-service` dans le contrôle, la combinaison ne renvoie plus rien : un service ne peut pas être les deux à la fois. Deux solutions : retirer la restriction du panneau (la disponibilité devient celle du service choisi), ou désactiver l'effet des contrôles sur ce panneau. Le choix dépend de la question : « la plateforme va-t-elle bien ? » ou « ce service va-t-il bien ? ». C'est un bon exemple de tableau de bord à concevoir avant de construire.
            """, ["kibana-dashboards"]),
            references("kibana-dashboards"),
        ]),
        diaporama("guide-lens", "Guide en images : tableau de bord et Lens", 6, [
            diapo("kib-tableau-ajout", "1. Ajouter un panneau", r"""
            Tableau de bord neuf et vide, en mode édition. En haut à droite : Exit edit, Add (repère 1), ⋮ et Save (repère 4). À droite, le volet « Add to dashboard » : onglets New et From library, puis Visualization (repère 2), Visualization (query), Discover session, Maps, Alerts, Vega ; Controls avec Control (repère 3), Variable control, Time slider ; enfin Collapsible section, Markdown text, Image, Links.
            """, r"""
            Menu ☰ › **Dashboards** › **Create dashboard**.

            - ① **Add** ouvre le volet *Add to dashboard* ;
            - ② **Visualization** : une visualisation Lens (diapositives suivantes) ;
            - ③ **Control** : une liste de valeurs qui filtre tout le tableau de bord ; choisissez la vue de données et le champ, puis **Save** ;
            - ④ **Save** : enregistrer le tableau de bord.

            L'onglet **From library** ajoute une visualisation déjà enregistrée. **Markdown text** ajoute un texte libre.
            """),
            diapo("kib-lens", "2. L'éditeur Lens", r"""
            Éditeur Lens sur la visualisation « Latence P95 par service (ms) ». Repère 1 : la liste Data view, sur Journaux applicatifs (lab-logs). Repère 2 : la requête environment : "production" and not service : "api-gateway". Au centre, un graphique en courbes à trois séries avec deux pics. À droite : le type de graphique Line (repère 3), Horizontal axis @timestamp (repère 4), Vertical axis P95 de duration_ms (repère 5), Breakdown Top 5 values of service (repère 6). En haut à droite, Save (repère 7).
            """, r"""
            - ① **Data view** : la vue interrogée par ce panneau ;
            - ② la **requête** propre au panneau (KQL) ;
            - ③ le **type** de graphique : cliquez pour choisir *Metric*, *Line*, *Bar vertical stacked*, *Table*… ;
            - ④ **Horizontal axis** : en général `@timestamp` ;
            - ⑤ **Vertical axis** : la valeur calculée ; cliquez dessus pour la régler (diapositive suivante) ;
            - ⑥ **Breakdown** : une courbe ou une couleur par valeur d'un champ ;
            - ⑦ **Save** ; ouvert depuis un tableau de bord, le bouton s'appelle **Save and return** et ramène au tableau de bord.

            Une dimension vide affiche **Add or drag-and-drop a field** : cliquez dessus pour la remplir.
            """),
            diapo("kib-lens-dimension", "3. Régler une dimension", r"""
            Volet « Vertical axis » de Lens. Rubrique Method avec deux boutons : Quick function (sélectionné) et Formula (repère 3). Rubrique Functions : Average, Count, Counter rate, Cumulative sum, Differences, Last value, Maximum, Median, Minimum, Moving average, Percentile (repère 1, sélectionnée), Percentile rank, Standard deviation, Sum, Unique Count. Dessous, Field (repère 2) sur duration_ms, Percentile à 95, et Advanced. En bas, Close.
            """, r"""
            Cliquez sur une dimension (par exemple sous **Vertical axis**) :

            - ① la **fonction** : *Count*, *Average*, *Percentile*… ;
            - ② **Field** : le champ sur lequel elle porte ; pour *Percentile*, la valeur (95) se règle juste dessous ;
            - ③ **Formula** : écrire un calcul (diapositive suivante).

            Plus bas, **Appearance** règle le libellé (**Name**) et le format (**Value format**). **Close**, en bas, referme le volet.
            """),
            diapo("kib-lens-formule", "4. Une formule", r"""
            Lens, visualisation de type Metric « Disponibilité » qui affiche 98.77 %. À droite, le volet « Primary metric » : Method sur Formula (repère 1), et le champ Formula (repère 2) qui contient 1 - count(kql='status_code >= 500') / count(). Plus bas, Appearance : Name « Disponibilité », Value format « Percent », Decimals 2.
            """, r"""
            - ① **Method** : **Formula** ;
            - ② tapez la formule dans le champ ; une erreur s'affiche en rouge sous le champ tant qu'elle est incomplète.

            Dans **Appearance**, juste dessous : **Name** (le libellé), **Value format** : **Percent**, **Decimals** : 2.
            """),
            diapo("kib-tableau-reference", "5. Le tableau de bord de référence", r"""
            Tableau de bord « Plateforme transactionnelle — référence », hors mode édition. En haut à droite : Share, Export, ⋮, Edit ; dessous, la période Last 24 hours (repère 1). Panneaux : « Disponibilité api-gateway » à 98.77 %, « Requêtes par classe de statut » en barres empilées 2xx, 4xx, 5xx, « Latence P95 par service (ms) » en courbes, « Erreurs serveur : services et messages » en tableau (api-gateway, Upstream contract-service unavailable, 392…), et « Taux d'acceptation des transactions », en bas.
            """, r"""
            Le corrigé du TP, une fois importé. ① la **période** s'applique à tous les panneaux.

            **Edit**, en haut à droite, passe en mode édition pour modifier ou déplacer les panneaux ; on en sort par **Exit edit** après avoir enregistré.
            """),
        ], obligatoire=False),
        pratique("tp-kib-03-tableau-de-bord", "TP-KIB-03 : le tableau de bord de la plateforme", 30, r"""
        Construire dans Kibana le tableau de bord « Plateforme transactionnelle » : disponibilité, requêtes par classe de statut, latence P95 par service, erreurs les plus fréquentes et taux d'acceptation des transactions, avec des contrôles et une période enregistrée. Puis le comparer au tableau de bord de référence.
        """, [
            etape("Créer le tableau de bord et ses contrôles", r"""
            Diapositive 1 du guide en images.

            1. Menu ☰ › **Dashboards** › **Create dashboard**.
            2. **Add** › **Control**. Dans le volet : **Data view** « Journaux applicatifs (lab-logs) », **Field** `environment`, **Save**.
            3. Recommencez avec le champ `service`.
            4. Dans la liste **environment** qui apparaît en haut du tableau de bord, choisissez `production`.
            5. **Save** tout de suite : titre « Plateforme transactionnelle », **Save**. Enregistrez ensuite après chaque panneau.
            """, r"""
            Deux listes en haut du tableau de bord ; la première vaut `production`.
            """),
            etape("Panneau 1 : disponibilité de l'api-gateway", r"""
            **Add** › **Visualization** : Lens s'ouvre (diapositive 2). **Data view** : la vue des journaux. Type de graphique : **Metric**. Cliquez sur **Add or drag-and-drop a field** sous **Primary metric**, **Method** : **Formula** (diapositive 4), et tapez :

            ```text
            1 - count(kql='status_code >= 500') / count()
            ```

            Dans **Appearance** : **Name** « Disponibilité », **Value format** **Percent**, **Decimals** 2. Ajoutez une couleur par seuil (**Color by value** : **Dynamic**) : rouge sous 99 %, orange sous 99,5 %, vert au-dessus. **Close**. Requête du panneau, en haut de Lens : `service : "api-gateway"`. Puis **Save and return** : titre « Disponibilité api-gateway ».
            """, r"""
            Sur 24 heures, une valeur proche de la disponibilité de `./lab.sh attendu` (ligne « SLO api-gateway »), en rouge : l'objectif n'est pas tenu sur la journée.
            """),
            etape("Panneau 2 : requêtes par classe de statut", r"""
            Reprenez la démonstration de l'unité Lens : **Bar vertical stacked**, découpage **Filters** en `2xx`, `4xx`, `5xx`, requête `service : "api-gateway"`. Ou ajoutez-la depuis la bibliothèque si vous l'y avez enregistrée.
            """),
            etape("Panneau 3 : latence P95 par service", r"""
            **Add** › **Visualization**, type **Line**. **Horizontal axis** : `@timestamp`. **Vertical axis** : fonction **Percentile**, **Field** `duration_ms`, 95 (diapositive 3). **Breakdown** : **Top values** de `service`, 5 valeurs. Requête : `not service : "api-gateway"`. **Save and return**, titre « Latence P95 par service (ms) ». C'est l'écran de la diapositive 2.
            """, r"""
            Trois courbes. Les pics d'INC-02 (`contract-service`, autour d'une seconde) et d'INC-03 (`customer-service`, autour de 2 secondes) ressortent.
            """),
            etape("Panneau 4 : les erreurs serveur les plus fréquentes", r"""
            **Add** › **Visualization**, type **Table**. **Rows** : **Top values** de `service`, puis une seconde ligne **Top values** de `message.keyword` (10 valeurs). Métrique : **Count**, libellé « Erreurs ». Requête : `status_code >= 500 and not message : "relayed"` (on écarte les relais de la passerelle, qui doublent les erreurs).
            """, r"""
            En tête : « Upstream contract-service unavailable » (INC-05, environ 580), puis les coupures de connexion d'INC-06 et l'épuisement du pool de connexions d'INC-03.
            """),
            etape("Panneau 5 : taux d'acceptation des transactions", r"""
            **Add** › **Visualization**, puis changez la **Data view** de Lens : **Événements métier (lab-events)**. Type **Line**, **Horizontal axis** `@timestamp`, **Vertical axis** en **Formula** :

            ```text
            count(kql='event_type : "transaction_acceptee"') / count(kql='event_type : "transaction_initiee"')
            ```

            Format **Percent**. Ajoutez un calque de ligne de référence : bouton **+** en haut du panneau de configuration de droite (*Add layer*) › **Reference lines**, valeur 0,8, libellé « Seuil d'alerte métier ». **Save and return**.
            """, r"""
            Une courbe autour de 85 à 90 %, qui plonge sous la ligne de référence pendant INC-04 (autour de 60 %) et tombe à 0 pendant INC-05, où aucune transaction n'aboutit.
            """),
            etape("Mettre en page et enregistrer", r"""
            Déplacez les panneaux en les saisissant par leur titre, redimensionnez-les par leur coin inférieur droit : les indicateurs de synthèse en haut, les courbes au milieu, le tableau en bas. Période : `-24h`. **Save** : cochez **Store time with dashboard**, puis **Save**. **Exit edit** pour quitter le mode édition.
            """),
            etape("Comparer avec la référence", r"""
            Téléchargez `solutions/kibana/plateforme-transactionnelle.ndjson` (bouton de téléchargement du fichier, ci-dessus). Menu ☰ › **Stack Management** › **Saved objects** (section *Kibana*) › **Import** : cliquez dans la zone **Select a file to import** et choisissez le fichier, gardez **Check for existing objects** › **Automatically overwrite conflicts**, puis **Import** et **Done**. Le guide en images du TP-KIB-05 montre ces écrans. Ouvrez **Dashboards** › « Plateforme transactionnelle — référence » (diapositive 5) et comparez panneau par panneau.
            """, r"""
            L'import crée deux vues de données (identifiants `lab-logs` et `lab-events`), deux sessions Discover, cinq visualisations et le tableau de bord de référence. Vos valeurs et les siennes concordent.
            """),
        ], [
            "Mon tableau de bord a des contrôles sur environment et service",
            "La disponibilité affichée sur 24 heures est proche de celle de ./lab.sh attendu",
            "La latence P95 par service montre les pics d'INC-02 et d'INC-03",
            "Le taux d'acceptation passe sous la ligne de référence pendant INC-04",
            "Le tableau de bord est enregistré avec sa période, et j'ai importé la référence pour comparer",
        ], environnement=AVANT_TP + "\n- Les vues de données du TP-KIB-01.", fichiers=[
            fichier_lab("solutions/kibana/plateforme-transactionnelle.ndjson", "texte", "Corrigé : vues de données, sessions Discover, visualisations et tableau de bord de référence, à importer dans Kibana"),
        ], solution=solution("Corrigé et pistes", r"""
        - **Le contrôle `service` vide le panneau de disponibilité** : le panneau est restreint à `api-gateway`, le contrôle demande un autre service. C'est attendu (voir « Approfondir » de la leçon). La référence garde la disponibilité de la passerelle, indépendante du contrôle.
        - **Formule refusée** : les guillemets à l'intérieur de `kql='…'` doivent être des guillemets doubles, l'ensemble entre apostrophes.
        - **Le taux d'acceptation dépasse 100 % sur certaines tranches** : une transaction initiée en fin de tranche peut être acceptée au début de la suivante. Augmentez l'intervalle minimal (30 minutes) : l'effet disparaît.
        - **Doublons de vues de données après l'import** : les vôtres et celles de la référence coexistent (identifiants différents). Supprimez les unes ou les autres dans **Data views**, sans conséquence sur les tableaux de bord qui ne les utilisent pas.
        """, ["kibana-dashboards", "kibana-lens"]), refs=["kibana-dashboards", "kibana-lens", "kibana-saved-objects"]),
        # ---- Unité 5 -------------------------------------------------------
        lecon("kib-alertes", "Alertes dans Kibana : règles, connecteurs, actions", 10, [
            texte(r"""
            Une alerte Kibana repose sur trois objets :

            - une **règle** (*rule*) : ce qu'on vérifie, à quelle fréquence, et à partir de quel seuil ;
            - un **[[connecteur]]** (*connector*) : une destination (un index, le journal du serveur Kibana, un e-mail, un webhook, une messagerie selon la licence) ;
            - une **action** : ce que la règle envoie au connecteur, et quand (à chaque vérification, au changement d'état, par résumé).

            Les règles se gèrent dans **Stack Management › Alerts and Insights › Rules** ; les connecteurs, juste en dessous, dans **Connectors**. Le formulaire d'une règle Elasticsearch query est une page en trois étapes : **Definition** (la requête, le seuil, la fréquence), **Actions** (les connecteurs à prévenir), **Details** (le nom de la règle, tout en bas), puis **Create rule**.
            """),
            texte(r"""
            ### Deux types de règles pour commencer

            | Type | Ce qu'il vérifie | Exemple |
            |---|---|---|
            | **Elasticsearch query** | Le nombre de documents qui répondent à une requête (KQL, Query DSL ou ES\|QL) sur une fenêtre | Plus de 20 erreurs 5xx de la passerelle en 5 minutes |
            | **Index threshold** | Une agrégation (nombre, moyenne, maximum…) d'un champ, éventuellement par groupe, comparée à un seuil | Durée moyenne de `contract-service` supérieure à 500 ms sur 5 minutes |

            Une règle a des **états** : *Active* tant que la condition est vraie, *Recovered* quand elle redevient fausse. Les actions peuvent viser le groupe « condition remplie » ou le retour à la normale.

            ### Le contenu de l'action

            Les messages utilisent des variables entre doubles accolades (*Mustache*) : `{{rule.name}}`, `{{context.message}}`, `{{context.value}}`, `{{date}}`. Le bouton d'aide du champ liste les variables disponibles pour le type de règle.
            """),
            encadre("attention", r"""
            Dans le laboratoire, la licence gratuite limite les connecteurs à **Index** (écrire un document dans un index Elasticsearch) et **Server log** (écrire dans le journal de Kibana). C'est suffisant pour apprendre : un index d'alertes se consulte dans Discover et peut alimenter un tableau de bord d'historique des alertes. En production, on branche en plus la messagerie ou l'outil de gestion des incidents.
            """, "Licence gratuite"),
            encadre("exemple", r"""
            1. **Connectors › Create connector**, cherchez « Index », carte **Index** : **Connector name** « Index lab-alertes », **Index** `lab-alertes`, **Save**.
            2. **Rules › Create rule**, cherchez « Elasticsearch query », cliquez sur la carte.
            3. **Definition** : type de requête **KQL or Lucene**, vue des journaux, requête `service : "api-gateway" and status_code >= 500`.
            4. Condition : *IS ABOVE* `20`, *FOR THE LAST* `5 minutes`. Vérification toutes les `1 minute` (**Rule schedule**).
            5. **Actions** › **Add action** : connecteur « Index lab-alertes », fréquence *On status changes*, document :

            ```json
            {"@timestamp": "{{date}}", "regle": "{{rule.name}}", "message": "{{context.message}}"}
            ```

            6. **Details** › **Rule name** « Passerelle : erreurs 5xx », puis **Create rule**.
            7. `./lab.sh scenario INC-05`. En une à deux minutes, la règle passe à *Active* ; un document apparaît dans `lab-alertes`, avec un message du type « Document count is 45 in the last 5m… Alert when greater than 20 ».
            """, "Démonstration : alerter sur les erreurs de la passerelle"),
            approfondir("Fréquence des actions et bruit", r"""
            Une règle vérifiée chaque minute peut envoyer une action à chaque vérification : soixante notifications par heure pour un seul incident. Les fréquences *On status changes* (au passage à actif, puis au retour à la normale) ou *On custom action intervals* (par exemple une fois par heure tant que c'est actif) limitent ce bruit. Les **maintenance windows** et la mise en sommeil (*snooze*) d'une règle font taire les alertes pendant une intervention prévue, sans désactiver la règle.
            """, ["kibana-alerting"]),
            references("kibana-alerting"),
        ]),
        diaporama("guide-alertes-kibana", "Guide en images : connecteur et règles d'alerte Kibana", 7, [
            diapo("kib-connecteur", "1. Le connecteur Index", r"""
            Volet « Index connector » (Index data into Elasticsearch), compatibilité Alerting Rules et Security Solution. Champ Connector name, rempli avec « Index lab-alertes » (repère 1) ; champ Connector ID, index-lab-alertes ; rubrique Connector settings, Write to index, liste Index sur lab-alertes (repère 2). En bas : Back, Save & test et le bouton bleu Save (repère 3).
            """, r"""
            Menu ☰ › **Stack Management** › **Connectors** (section *Alerts and Insights*) › **Create connector**. Dans la fenêtre, tapez « Index » dans la recherche et cliquez sur la carte **Index**.

            - ① **Connector name** : « Index lab-alertes » ;
            - ② **Index** : tapez `lab-alertes`, puis cliquez sur la proposition `lab-alertes` qui apparaît sous le champ ;
            - ③ **Save**.

            Si Kibana propose l'interrupteur **Define time field for each document**, activez-le et choisissez `@timestamp`.
            """),
            diapo("kib-regle-type", "2. Choisir le type de règle", r"""
            Fenêtre « Create new rule », par-dessus la page Rules. Boutons Rule type (sélectionné) et Template. La recherche contient « Elasticsearch query » (repère 1) ; un seul résultat, la carte Elasticsearch query, « Alert when matches are found during the latest query run », STACK ALERTS (repère 2).
            """, r"""
            **Stack Management** › **Rules** › **Create rule**.

            - ① tapez « Elasticsearch query » dans la recherche ;
            - ② cliquez sur la carte **Elasticsearch query**.

            Kibana ouvre le formulaire de la règle, une page entière. Il commence par demander le type de requête : **KQL or Lucene**, **Query DSL** ou **ES|QL**.
            """),
            diapo("kib-regle-requete", "3. Étape Definition, en KQL", r"""
            Formulaire « Elasticsearch query rule », étape 1 Definition. Repère 1 : le type de requête choisi, KQL or Lucene. Repère 2 : DATA VIEW Journaux applicatifs (lab-logs). Repère 3 : la requête service : "api-gateway" and status_code >= 500. Puis les expressions WHEN count(), OVER all documents, IS ABOVE 1000 (repère 4), FOR THE LAST 5 minutes (repère 5), SIZE 100. Repère 6 : Test query. Repère 7 : Rule schedule, Every 1 minute.
            """, r"""
            - ① le type de requête choisi ; la croix rouge, à droite, permet d'en changer ;
            - ② **DATA VIEW** : cliquez et choisissez la vue des journaux ;
            - ③ la requête KQL ;
            - ④ **IS ABOVE** : cliquez sur l'expression ; une petite fenêtre permet de taper le seuil (`20`) ;
            - ⑤ **FOR THE LAST** : la fenêtre de temps (`5 minutes`) ;
            - ⑥ **Test query** : affiche combien de documents la requête trouve maintenant ;
            - ⑦ **Rule schedule** : la fréquence de vérification (**Every** `1` **minute**).
            """),
            diapo("kib-regle-esql", "4. Étape Definition, en ES|QL", r"""
            Même formulaire avec le type ES|QL. Repère 1 : l'éditeur, qui contient la requête FROM lab-events, WHERE environment == "production", STATS initiees et refusees, EVAL taux_refus, WHERE initiees >= 10 AND taux_refus > 25. Repère 2 : Test query. Repère 3 : Select a time field, liste vide (« Select a field »). Puis Select alert group, avec « Create an alert if matches are found » coché. Repère 4 : Set the time window, 5 minutes. Dessous, Rule schedule, Every 1 minute.
            """, r"""
            - ① l'**éditeur ES|QL** : collez la requête ;
            - ② **Test query** : la requête doit s'exécuter sans erreur (en temps normal, elle ne renvoie aucune ligne) ;
            - ③ **Select a time field** : choisissez `@timestamp` dans la liste. Tant qu'il manque, l'étape reste marquée d'une croix rouge ;
            - ④ **Set the time window** : tapez `15`, unité **minutes**.

            Gardez **Create an alert if matches are found** : l'alerte se déclenche dès que la requête renvoie au moins une ligne.
            """),
            diapo("kib-regle-fin", "5. Actions, nom et création", r"""
            Bas du formulaire. Étape 2 Actions : « Add an action, Optional » et le bouton Add action (repère 1). Étape 3 Details : le champ Rule name, prérempli avec « Elasticsearch query rule » (repère 2), Tags, Investigation guide et Related dashboards. Tout en bas à droite, le bouton Create rule (repère 3), à côté de Show request ; à gauche, Cancel.
            """, r"""
            - ① **Add action** : choisissez le connecteur « Index lab-alertes », puis réglez la fréquence (*On status changes*) et le document à écrire ;
            - ② **Rule name** : remplacez le nom proposé par celui du TP ;
            - ③ **Create rule**.

            Le bouton **Create rule** reste grisé tant qu'une étape porte une croix rouge : remontez la page pour voir ce qui manque.
            """),
        ], obligatoire=False),
        pratique("tp-kib-04-alertes", "TP-KIB-04 : alerter sur INC-05 et sur le taux de refus", 20, r"""
        Créer un connecteur vers un index d'alertes, deux règles (indisponibilité vue par la passerelle, et hausse des refus métier), les déclencher en rejouant INC-05 et INC-04, puis consulter l'historique des alertes dans Discover.
        """, [
            etape("Créer le connecteur", r"""
            Diapositive 1 du guide en images. Menu ☰ › **Stack Management** › **Connectors** › **Create connector**, recherche « Index », carte **Index**. **Connector name** « Index lab-alertes » ; **Index** : tapez `lab-alertes` et cliquez sur la proposition ; si l'interrupteur **Define time field for each document** est proposé, activez-le avec `@timestamp`. **Save**.
            """, r"""
            Le connecteur « Index lab-alertes » apparaît dans la liste des connecteurs.
            """),
            etape("Règle 1 : passerelle en erreur", r"""
            Diapositives 2, 3 et 5 du guide en images.

            1. **Stack Management** › **Rules** › **Create rule**, recherche « Elasticsearch query », carte **Elasticsearch query**.
            2. Type de requête : **KQL or Lucene**.
            3. **DATA VIEW** : « Journaux applicatifs (lab-logs) ». Requête : `service : "api-gateway" and status_code >= 500`.
            4. **IS ABOVE** : `20` ; **FOR THE LAST** : `5 minutes` ; **Rule schedule** : **Every** `1` **minute**.
            5. **Add action** : connecteur « Index lab-alertes ». Fréquence (**Action frequency**) : **On status changes**. Dans le champ **Document to index**, collez :

            ```json
            {"@timestamp": "{{date}}", "regle": "{{rule.name}}", "etat": "actif", "message": "{{context.message}}"}
            ```

            6. **Add action** une seconde fois, même connecteur ; dans la liste **Run when**, choisissez **Recovered**, et collez le même document avec `"etat": "retabli"`.
            7. **Rule name** (étape 3, en bas) : « Passerelle : erreurs 5xx ». **Create rule**.
            """, r"""
            La règle apparaît dans la liste **Rules**, à l'état *OK* tant que la passerelle va bien.
            """),
            etape("Règle 2 : taux de refus métier, en ES|QL", r"""
            Un nombre de refus dépend de l'heure (la nuit, il y a peu de transactions) ; un **taux** de refus, non. Une règle Elasticsearch query peut reposer sur une requête ES|QL : elle se déclenche dès que la requête renvoie au moins une ligne.

            **Create rule** › **Elasticsearch query** (diapositive 4 du guide en images), type de requête **ES|QL**. Dans l'éditeur, collez :

            ```text
            FROM lab-events
            | WHERE environment == "production"
            | STATS initiees = COUNT(*) WHERE event_type == "transaction_initiee",
                    refusees = COUNT(*) WHERE event_type == "transaction_refusee"
            | EVAL taux_refus = ROUND(100.0 * refusees / initiees, 1)
            | WHERE initiees >= 10 AND taux_refus > 25
            ```

            **Test query** (aucune ligne en temps normal) ; **Select a time field** : `@timestamp` ; **Set the time window** : `15` minutes ; **Rule schedule** : chaque minute. **Add action** vers « Index lab-alertes », **On status changes**, avec le même document que la règle 1. **Rule name** « Souscription : taux de refus anormal », **Create rule**.
            """, r"""
            En temps normal, la plateforme refuse environ 10 % des transactions : la requête ne renvoie rien. Pendant INC-04, le taux dépasse 35 %. La condition `initiees >= 10` évite qu'une poignée de transactions nocturnes suffise à déclencher l'alerte.
            """),
            etape("Rejouer INC-05", r"""
            ```bash
            ./lab.sh scenario INC-05
            ```

            Ouvrez **Stack Management** › **Rules** et attendez une à deux minutes ; la colonne d'état (**Last response**) se met à jour quand on recharge la page (F5).
            """, r"""
            « Passerelle : erreurs 5xx » passe à **Active**. La règle 2 s'active aussi : pendant INC-05, aucun contrat ne peut être créé et chaque transaction est refusée pour `erreur_technique`.
            """),
            etape("Revenir à la normale, puis rejouer INC-04", r"""
            ```bash
            ./lab.sh scenario NORMAL
            ```

            Attendez le retour à *Recovered* de la règle 1 (5 minutes environ : la fenêtre doit se vider des erreurs), puis :

            ```bash
            ./lab.sh scenario INC-04
            ```
            """, r"""
            La règle 1 passe à *Recovered* ; seule la règle 2 se déclenche avec INC-04 : la plateforme répond normalement, mais refuse trop.
            """),
            etape("Consulter l'historique", r"""
            **Stack Management** › **Data Views** › **Create data view** : **Name** « Alertes », **Index pattern** `lab-alertes*`, **Timestamp field** `@timestamp`, **Save data view to Kibana**. Ouvrez Discover, choisissez la vue « Alertes », période `-24h`, et ajoutez les colonnes `regle`, `etat`, `message`. Terminez par `./lab.sh scenario NORMAL`.
            """, r"""
            Un document par changement d'état : la règle 1 active puis rétablie, la règle 2 active pendant INC-05 et pendant INC-04.
            """),
        ], [
            "Le connecteur « Index lab-alertes » existe",
            "La règle « Passerelle : erreurs 5xx » est passée à Active pendant INC-05, puis à Recovered",
            "La règle du taux de refus s'est déclenchée pendant INC-04 sans que la règle technique ne bouge",
            "J'ai consulté les documents d'alerte dans Discover avec la vue lab-alertes*",
            "Le laboratoire est revenu au scénario NORMAL",
        ], environnement=AVANT_TP, solution=solution("Corrigé et pistes", r"""
        - **La règle reste *OK*** : vérifiez la fenêtre (5 minutes) et le seuil ; pendant INC-05, la passerelle produit environ 40 erreurs 502 par tranche de 5 minutes en journée, mais beaucoup moins la nuit. La nuit, baissez le seuil à 5 pour le test.
        - **Erreur « encryption key »** : les règles exigent la clé `KIBANA_ENCRYPTION_KEY` du fichier `.env`. Elle est fournie ; si vous l'avez supprimée, remettez-la et redémarrez la branche.
        - **La règle ES|QL ne se déclenche pas pendant INC-04** : la montée du taux prend deux minutes, puis la fenêtre de 15 minutes doit se remplir. Comptez cinq minutes ; la nuit, baissez `initiees >= 10` à 5.
        - **Pourquoi la règle 2 s'active-t-elle aussi pendant INC-05 ?** Elle surveille un symptôme métier, quelle qu'en soit la cause. C'est voulu : une alerte métier complète les alertes techniques, elle ne les remplace pas.
        - **Aller plus loin** : la règle **Index threshold** sur `duration_ms` (moyenne de `contract-service` au-dessus de 500 ms sur 5 minutes) se teste avec INC-02.
        """, ["kibana-alerting"]), refs=["kibana-alerting"]),
        # ---- Unité 6 -------------------------------------------------------
        lecon("kib-objets-as-code", "Exporter, versionner, réimporter les objets Kibana", 6, [
            texte(r"""
            Tout ce que vous créez dans Kibana (vues de données, sessions Discover, visualisations, tableaux de bord) est un **objet enregistré** (*saved object*), stocké dans un index système d'Elasticsearch. **Stack Management › Kibana › Saved objects** les liste tous.

            - **Export** : cochez des objets, **Export**, option **Include related objects** : Kibana produit un fichier `.ndjson`, une ligne JSON par objet, avec ses dépendances (le tableau de bord entraîne ses visualisations, qui entraînent leurs vues de données).
            - **Import** : **Import**, le fichier, puis le traitement des conflits : écraser les objets de même identifiant, ou créer des copies avec de nouveaux identifiants.

            Chaque objet a un `id` : c'est lui qui relie un tableau de bord à ses visualisations. Un import qui garde les identifiants restaure exactement l'état exporté.
            """),
            encadre("a_retenir", r"""
            Le fichier `.ndjson` exporté se range dans Git, se relit dans une demande de fusion, et se réimporte dans un autre Kibana (recette, production) ou après une réinstallation. Les règles d'alerte et les connecteurs s'exportent aussi, mais les secrets des connecteurs (mots de passe, jetons) ne sont jamais exportés : il faut les ressaisir après l'import.
            """),
            approfondir("Automatiser : l'API des objets enregistrés", r"""
            Les mêmes opérations existent en API, pour un pipeline de déploiement : `POST /api/saved_objects/_export` et `POST /api/saved_objects/_import?overwrite=true`, avec l'en-tête `kbn-xsrf`. Le laboratoire en est un exemple : le tableau de bord de référence a été construit, exporté par l'API, puis rangé dans `solutions/kibana/`.
            """, ["kibana-saved-objects"]),
            references("kibana-saved-objects"),
        ]),
        diaporama("guide-objets-kibana", "Guide en images : exporter et importer des objets", 3, [
            diapo("kib-objets", "1. La page Saved objects", r"""
            Page « Saved Objects ». En haut à droite : Refresh, Import (repère 3) et Export 13 objects. Une recherche, les filtres Type et Tags, Delete et Export (repère 2). Le tableau liste les objets : vues de données, visualisations (Disponibilité api-gateway, Latence P95 par service…) et, en bas, « Plateforme transactionnelle — référence », dont la case est cochée (repère 1).
            """, r"""
            Menu ☰ › **Stack Management** › **Saved objects** (section *Kibana*).

            - ① cochez les objets à exporter (la case au début de la ligne) ;
            - ② **Export** : une fenêtre propose **Include related objects** (laissez-le activé), puis **Export** télécharge le fichier `.ndjson` ;
            - ③ **Import** : charger un fichier `.ndjson` (diapositive suivante).

            **Export N objects**, en haut à droite, exporte tous les objets d'un coup.
            """),
            diapo("kib-objets-import", "2. Importer", r"""
            Volet « Import saved objects ». Repère 1 : la zone Select a file to import, avec une flèche et le mot Import. Rubrique Import options : Check for existing objects, sélectionné, avec deux sous-choix, Automatically overwrite conflicts (repère 2, sélectionné) et Request action on conflict ; puis Create new objects with random IDs. En bas : Cancel et le bouton Import (repère 3).
            """, r"""
            - ① cliquez dans la zone et choisissez le fichier `.ndjson` (ou glissez-le dessus) ;
            - ② **Automatically overwrite conflicts** : un objet de même identifiant est remplacé, ce qui restaure exactement l'état exporté ;
            - ③ **Import**, puis **Done** sur le compte rendu.

            **Create new objects with random IDs** crée des copies au lieu d'écraser : utile pour importer un objet d'un collègue sans toucher au vôtre.
            """),
        ], obligatoire=False),
        pratique("tp-kib-05-exporter", "TP-KIB-05 : exporter, tout effacer, réimporter", 12, r"""
        Faire l'aller-retour complet de la configuration as code dans Kibana : exporter votre tableau de bord et ses dépendances, réinitialiser Elasticsearch et Kibana, puis tout restaurer par import.
        """, [
            etape("Exporter", r"""
            Diapositive 1 du guide en images. Menu ☰ › **Stack Management** › **Saved objects**. Cochez votre tableau de bord « Plateforme transactionnelle » et votre session « TP-KIB-01 — INC-01 erreurs de paiement » (tapez une partie du nom dans la recherche pour les retrouver). **Export**, **Include related objects** activé, **Export**. Le fichier `export.ndjson` arrive dans votre dossier de téléchargements : déplacez-le dans le dossier du laboratoire, sous `sauvegardes/kibana-tp.ndjson` (créez le dossier `sauvegardes`).

            Ouvrez le fichier dans un éditeur de texte : repérez la ligne `"type":"dashboard"` et son champ `panelsJSON`, puis les lignes `"type":"lens"` et `"type":"index-pattern"`.
            """),
            etape("Réinitialiser Elasticsearch et Kibana", r"""
            ```bash
            ./lab.sh reinitialiser kibana
            ./lab.sh verifier
            ```

            Attendez que l'indexation soit de nouveau « OK » (quelques minutes), puis rouvrez Kibana.
            """, r"""
            Kibana repart de zéro : plus aucune vue de données, plus de tableau de bord. Les données des journaux, elles, ont été réindexées.
            """),
            etape("Réimporter", r"""
            Reconnectez-vous ; si Kibana affiche de nouveau « Welcome to Elastic », cliquez sur **Explore on my own**. Puis diapositive 2 du guide en images : menu ☰ › **Stack Management** › **Saved objects** › **Import**, choisissez `sauvegardes/kibana-tp.ndjson`, **Automatically overwrite conflicts**, **Import**, **Done**. Ouvrez le tableau de bord depuis **Dashboards**.
            """, r"""
            Le tableau de bord, ses visualisations et ses vues de données sont revenus à l'identique, avec les mêmes identifiants.
            """),
            etape("Versionner", r"""
            Si vous utilisez Git, initialisez un dépôt dans le dossier du laboratoire et commitez la sauvegarde :

            ```bash
            git init
            git add sauvegardes/kibana-tp.ndjson
            git commit -m "Tableau de bord Kibana de la plateforme"
            ```

            Modifiez ensuite un titre de panneau dans Kibana, réexportez, et regardez la différence avec `git diff` : c'est ce que relirait un collègue.
            """),
        ], [
            "J'ai exporté mon tableau de bord avec ses objets liés en ndjson",
            "Après ./lab.sh reinitialiser kibana, Kibana ne contenait plus mes objets",
            "L'import a restauré le tableau de bord à l'identique",
            "J'ai repéré dans le fichier les lignes du tableau de bord, des visualisations et des vues de données",
        ], environnement=AVANT_TP + "\n- Le tableau de bord du TP-KIB-03.", solution=solution("Pistes", r"""
        - **L'import signale des conflits** : des objets de même identifiant existent déjà ; choisissez l'écrasement pour restaurer, ou de nouveaux identifiants pour obtenir une copie.
        - **Le tableau de bord s'ouvre mais les panneaux sont vides** : la réindexation n'est pas finie (`./lab.sh verifier`), ou la période affichée ne couvre pas les données.
        - **Les règles d'alerte du TP-KIB-04 ont disparu** : elles étaient stockées dans Kibana. Exportez-les aussi (type *rule* dans Saved objects, selon les versions) ou recréez-les ; le connecteur Index n'a pas de secret, il revient tel quel.
        """, ["kibana-saved-objects"]), refs=["kibana-saved-objects"]),
        scenario("kib-enquete-inc03", "Enquête : la nuit où customer-service a saturé", 6, r"""
        Vous êtes d'astreinte. À 3 h du matin, le support signale que des clients n'arrivent plus à consulter leur dossier. Vous ouvrez Kibana.
        """, "n1", {
            "n1": (r"""
            Par quoi commencez-vous ?
            """, [
                choix("Discover sur les journaux, requête `status_code >= 500`, histogramme découpé par service, sur la dernière heure", 2,
                      "Bon réflexe : on part du symptôme (des erreurs), on regarde qui les produit et depuis quand. Le pic est sur `customer-service` et sur la passerelle, depuis 3 h 12.", "n2"),
                choix("Je cherche « customer » en texte libre dans tous les champs", 1,
                      "Vous trouverez quelque chose, mais au milieu de dizaines de milliers de lignes normales. Mieux vaut partir des erreurs.", "n2"),
                choix("J'attends l'alerte automatique pour être sûr qu'il y a un incident", 0,
                      "Le support a déjà constaté l'impact : c'est un incident. Attendre allonge le MTTR.", "n2"),
            ]),
            "n2": (r"""
            Les erreurs sont des 503, avec le message « Database connection pool exhausted (50/50 in use) ». Que faites-vous ?
            """, [
                choix("Je vérifie la durée des requêtes rejetées et l'évolution du volume de requêtes, pour savoir si c'est un afflux ou un blocage", 2,
                      "Les requêtes rejetées durent 2 secondes (le délai d'attente d'une connexion) et le trafic n'a pas augmenté : ce n'est pas un afflux, les connexions sont retenues ailleurs.", "n3"),
                choix("Je redémarre customer-service sans autre vérification", 1,
                      "Cela peut soulager, mais sans comprendre, l'incident reviendra, et vous aurez perdu les indices.", "n3"),
                choix("Je conclus que la base de données est en panne", 0,
                      "Le message dit que le **pool** de l'application est plein, pas que la base est arrêtée. Les autres services, qui ont leur propre pool, fonctionnent.", "n3"),
            ]),
            "n3": (r"""
            L'incident se termine à 3 h 57. Que laissez-vous à l'équipe du matin ?
            """, [
                choix("Une session Discover enregistrée, la fenêtre, le nombre de requêtes rejetées, le message et un trace_id d'exemple, avec une proposition d'alerte sur les 503", 2,
                      "Tout est reproductible et chiffré. L'équipe peut reprendre l'enquête sans refaire votre recherche.", "fin"),
                choix("Un message : « Incident customer-service cette nuit, c'est réglé »", 0,
                      "Sans fenêtre ni chiffres ni lien, personne ne pourra analyser la cause ni éviter la récidive.", "fin"),
                choix("Une capture d'écran de l'histogramme", 1,
                      "C'est mieux que rien, mais une capture ne se réinterroge pas. Une session enregistrée garde la requête.", "fin"),
            ]),
        }, [
            (6, 3, "Enquête exemplaire : du symptôme à la cause, chiffrée et transmise."),
            (3, 2, "La démarche est là ; certains choix vous auraient fait perdre du temps ou des indices."),
            (0, 1, "Repartez du symptôme et des données : reprenez les unités Discover et ES|QL."),
        ]),
        fiches("fiches-m4", "Fiches de révision Kibana", 4, [
            ("Vue de données", "Désigne les index à lire (`lab-logs*`) et le champ de temps (`@timestamp`). Point de départ de Discover, Lens, des tableaux de bord et des règles."),
            ("KQL : erreurs d'un service", "`service : \"payment-service\" and status_code >= 500`"),
            ("ES|QL : taux d'erreurs par service", "`FROM lab-logs | STATS n = COUNT(*), e = COUNT(*) WHERE status_code >= 500 BY service | EVAL taux = 100.0 * e / n`"),
            ("ES|QL : découper le temps", "`STATS … BY tranche = BUCKET(@timestamp, 5 minutes)`"),
            ("Formule Lens : taux d'erreurs", "`count(kql='status_code >= 500') / count()`, format Percent."),
            ("Contrôle de tableau de bord", "**Add** › **Control** : une liste de valeurs d'un champ qui filtre tous les panneaux concernés."),
            ("Règle, connecteur, action", "La règle vérifie, le connecteur est la destination, l'action est ce qu'on envoie et quand."),
            ("Export des objets", "**Saved objects** › **Export**, avec les objets liés : un fichier ndjson à versionner. Les secrets des connecteurs ne sont pas exportés."),
        ]),
        quiz("quiz-m4", "Quiz du module 4", 8, [
            question("q1", "À quoi sert une vue de données dans Kibana ?", [
                ("À désigner les index à interroger et leur champ de temps", True), ("À stocker une copie des documents", False), ("À donner des droits de lecture sur les index", False)],
                "La vue de données désigne des index et le champ de temps ; elle ne stocke rien et n'est pas une frontière de sécurité.", refs=["kibana-data-views"]),
            question("q2", "Quelle requête KQL trouve les erreurs serveur de contract-service ou de customer-service ?", [
                ("`service : (\"contract-service\" or \"customer-service\") and status_code >= 500`", True),
                ("`service == \"contract-service\" OR \"customer-service\" AND status_code >= 500`", False),
                ("`FROM lab-logs | WHERE status_code >= 500`", False)],
                "KQL utilise `:` pour les valeurs, `and`/`or` et des parenthèses. La deuxième ressemble à ES|QL mais est mal formée ; la troisième est de l'ES|QL.", refs=["kibana-kql"]),
            question("q3", "Que fait cette requête ES|QL ?\n\n`FROM lab-logs | STATS p95 = PERCENTILE(duration_ms, 95) BY tranche = BUCKET(@timestamp, 5 minutes)`", [
                ("Elle calcule le P95 de la durée des requêtes par tranche de 5 minutes", True),
                ("Elle garde les requêtes de plus de 95 ms", False),
                ("Elle renvoie les 95 dernières requêtes de chaque tranche", False)],
                "`STATS … BY` agrège par groupe ; `BUCKET` découpe le temps en tranches.", refs=["esql"]),
            vrai_faux("q4", "Dans Discover en mode ES|QL, il faut ajouter une condition sur `@timestamp` dans la requête pour tenir compte de la période choisie.", False,
                "Le sélecteur de période s'applique automatiquement aux requêtes ES|QL de Discover sur les index qui ont un champ `@timestamp`."),
            question("q5", "Quelle formule Lens donne la disponibilité (part des requêtes sans erreur 5xx) ?", [
                ("`1 - count(kql='status_code >= 500') / count()`", True),
                ("`average(status_code) / 500`", False),
                ("`count() - 500`", False)],
                "La formule divise le nombre d'erreurs par le nombre total sur chaque tranche, puis prend le complément.", refs=["kibana-lens"]),
            question("q6", "Pourquoi écarter les messages « Upstream response relayed » quand on cherche l'origine des erreurs ?", [
                ("Parce que la passerelle relaie l'erreur du service appelé : chaque erreur serait comptée deux fois", True),
                ("Parce que ce sont des erreurs de la base de données", False),
                ("Parce que Kibana ne sait pas les afficher", False)],
                "La passerelle journalise aussi la requête, avec le statut du service appelé. Pour trouver l'origine, on regarde le service qui a produit l'erreur."),
            question("q7", "Avec la licence gratuite, quels connecteurs d'action le laboratoire peut-il utiliser ?", [
                ("Index", True), ("Server log", True), ("Webhook", False), ("Slack", False)],
                "La licence Basic limite les connecteurs à l'écriture dans un index et au journal du serveur.", refs=["kibana-alerting"]),
            question("q8", "Quelle fréquence d'action évite d'envoyer une notification à chaque vérification d'une règle ?", [
                ("On status changes", True), ("On check intervals", False), ("Toutes les minutes", False)],
                "Au changement d'état, la règle notifie une fois à l'activation, puis au retour à la normale si une action le prévoit.", refs=["kibana-alerting"]),
            question("q9", "Un collègue réimporte votre tableau de bord ndjson dans un autre Kibana. Qu'est-ce qui n'est pas restauré ?", [
                ("Les secrets des connecteurs (mots de passe, jetons)", True), ("Les visualisations du tableau de bord", False), ("Les vues de données liées", False)],
                "Les objets liés sont exportés avec le tableau de bord ; les secrets des connecteurs ne le sont jamais.", refs=["kibana-saved-objects"]),
            question("q10", "Pendant INC-04, toutes les requêtes répondent en 200 ou 201. Quelle règle peut détecter l'incident ?", [
                ("Une règle sur la part des transactions refusées (événements métier)", True),
                ("Une règle sur les erreurs 5xx de la passerelle", False),
                ("Une règle sur la latence de payment-service", False)],
                "INC-04 est un incident métier : seuls les événements de refus le montrent."),
        ], tirage=8),
    ],
)
