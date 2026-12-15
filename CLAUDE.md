# Portail de formation 3S - Pro Learning

Ce fichier donne à Claude Code le contexte du projet. Il est lu au début de chaque session : garde-le à jour quand une décision change.

## En une phrase

Une plateforme interne de formation : catalogue, sessions à distance et sur site, demandes d'inscription et de sessions sur mesure, et parcours en ligne en autonomie, ludiques, importés depuis un format d'échange partagé.

## Documents de référence

| Document | Où | Rôle |
|---|---|---|
| Page de cadrage | lien fourni par le porteur du projet (document Claude) | Objectifs, rôles, priorités, risques, décisions |
| Prototype cliquable | lien fourni par le porteur du projet | Référence d'ergonomie et de parcours, **pas** de code à reprendre |
| Format d'échange des formations | `docs/format/format-formation-3s.md` | **Contrat** entre l'atelier de production de contenus et la plateforme |
| Schéma JSON du format | `docs/format/formation.schema.json` | Validation à l'import |
| Validateur de référence | `tools/valider-formation.js` | Schéma + contrôles métier ; la plateforme doit donner les mêmes verdicts |
| Formation exemple (parcours TOGAF 10 complet, 9 modules, format 1.0, version 1.0.1) | `fixtures/formations/togaf10.formation.json` | Jeu de test et contenu de démonstration ; la 1.0.1 balise `[[terme]]` la première occurrence de chaque terme du glossaire dans chaque leçon |
| Formation exemple (Kubernetes, 9 modules avec travaux pratiques, format 1.1, version 1.0.1) | `fixtures/formations/kubernetes-fondamentaux.formation.json` | Jeu de test de l'activité `pratique` et contenu de démonstration ; la 1.0.1 balise les termes du glossaire comme TOGAF |
| Formation exemple (LLM : comprendre et utiliser, 4 modules, format 1.1) | `fixtures/formations/llm-comprendre-utiliser.formation.json` | Jeu de test riche en exemples de balises dans du code ; doit s'importer sans aucun avertissement |
| Formation exemple illustrée (LLM : comprendre et utiliser **1.2.2**, archive avec 9 illustrations SVG, des phrases réécrites et des termes ajoutés au glossaire après relecture) | `fixtures/formations/llm-comprendre-utiliser.formation.zip`, construite par `fixtures/formations/llm-comprendre-utiliser-1.2/build.mjs` à partir de la 1.1.0, des SVG de `assets/` et des réécritures et ajouts au glossaire listés dans le script | Jeu de test des archives `.formation.zip` ; doit s'importer sans aucun avertissement. La 1.1.0 (JSON) reste la source du diaporama et du jeu de démonstration |
| Formation exemple (LLM : développer, 5 modules, format 1.1) | `fixtures/formations/llm-developper.formation.json` | Idem, avec travaux pratiques ; doit s'importer sans aucun avertissement |
| Formation exemple (Fondamentaux de la cybersécurité, 5 modules avec deux travaux pratiques, format 1.1) | `fixtures/formations/cyber-fondamentaux.formation.json`, construite par `fixtures/formations/cyber-fondamentaux/build.mjs` (un fichier par module) | Première formation du cursus Cybersécurité, fil rouge Logivia (transporteur fictif) ; doit s'importer sans aucun avertissement. Relecture par un expert attendue avant publication en production |
| Formation exemple (Réseaux et protocoles, vus par la sécurité, 5 modules avec quatre travaux pratiques, format 1.1) | `fixtures/formations/cyber-reseaux.formation.json`, construite par `fixtures/formations/cyber-reseaux/build.mjs` (un fichier par module, aides partagées avec `cyber-fondamentaux/h.mjs`) | Deuxième formation du cursus Cybersécurité (prérequis : Fondamentaux), même fil rouge ; doit s'importer sans aucun avertissement. Relecture par un expert attendue avant publication en production |
| Formation exemple (Durcir les systèmes (Linux, Windows), 5 modules avec quatre travaux pratiques, format 1.1) | `fixtures/formations/cyber-systemes.formation.json`, construite par `fixtures/formations/cyber-systemes/build.mjs` (un fichier par module, aides partagées avec `cyber-fondamentaux/h.mjs`) | Troisième formation du cursus Cybersécurité (prérequis : Fondamentaux), même fil rouge ; doit s'importer sans aucun avertissement. Relecture par un expert attendue avant publication en production |
| Formation exemple (Identités et accès, 5 modules avec trois travaux pratiques, format 1.1) | `fixtures/formations/cyber-identites.formation.json`, construite par `fixtures/formations/cyber-identites/build.mjs` (un fichier par module, aides partagées avec `cyber-fondamentaux/h.mjs` ; les jetons du TP du module 3 sont fabriqués par le script) | Quatrième formation du cursus Cybersécurité (prérequis : Fondamentaux), même fil rouge ; doit s'importer sans aucun avertissement. Relecture par un expert attendue avant publication en production |
| Formation exemple (Gouvernance, risques et conformité, 5 modules avec trois travaux pratiques, format 1.1) | `fixtures/formations/cyber-gouvernance.formation.json`, construite par `fixtures/formations/cyber-gouvernance/build.mjs` (un fichier par module, aides partagées avec `cyber-fondamentaux/h.mjs`) | Cinquième formation du cursus Cybersécurité (prérequis : Fondamentaux), même fil rouge ; doit s'importer sans aucun avertissement. Relecture par un expert attendue avant publication en production, et par un juriste pour NIS 2 et le RGPD |
| Formation exemple (Cryptographie appliquée, 5 modules avec trois travaux pratiques, format 1.1) | `fixtures/formations/cyber-cryptographie.formation.json`, construite par `fixtures/formations/cyber-cryptographie/build.mjs` (un fichier par module, aides partagées avec `cyber-fondamentaux/h.mjs` ; les certificats du TP du module 3 viennent d'une autorité de démonstration fabriquée une fois par `certs/generer.py`) | Sixième formation du cursus Cybersécurité (prérequis : Réseaux et protocoles), même fil rouge ; doit s'importer sans aucun avertissement. Relecture par un expert attendue avant publication en production |
| Formation exemple (Sécurité des applications web, 5 modules avec trois travaux pratiques, format 1.1) | `fixtures/formations/cyber-applications-web.formation.json`, construite par `fixtures/formations/cyber-applications-web/build.mjs` (un fichier par module, aides partagées avec `cyber-fondamentaux/h.mjs` ; les paquets et avis de vulnérabilité du TP du module 4 sont fictifs) | Septième formation du cursus Cybersécurité (prérequis : Réseaux et protocoles, Identités et accès), même fil rouge ; doit s'importer sans aucun avertissement. Relecture par un expert attendue avant publication en production, notamment les intitulés du Top 10 de l'OWASP 2025 |
| Formation exemple (Sécurité du cloud et des conteneurs, 5 modules avec trois travaux pratiques, format 1.1) | `fixtures/formations/cyber-cloud-conteneurs.formation.json`, construite par `fixtures/formations/cyber-cloud-conteneurs/build.mjs` (un fichier par module, aides partagées avec `cyber-fondamentaux/h.mjs`) | Huitième formation du cursus Cybersécurité (prérequis : Durcir les systèmes, Identités et accès ; « Kubernetes : les fondamentaux » est conseillée aussi, hors cursus), même fil rouge ; doit s'importer sans aucun avertissement. Relecture par un expert attendue avant publication en production |
| Formation exemple (Détection et supervision, 5 modules avec trois travaux pratiques, format 1.1) | `fixtures/formations/cyber-detection.formation.json`, construite par `fixtures/formations/cyber-detection/build.mjs` (un fichier par module, aides partagées avec `cyber-fondamentaux/h.mjs` ; journaux, alertes et règles des TP fictifs) | Neuvième formation du cursus Cybersécurité (prérequis : Réseaux et protocoles, Durcir les systèmes), même fil rouge ; doit s'importer sans aucun avertissement. Relecture par un expert attendue avant publication en production, notamment la syntaxe des règles de corrélation Sigma, et par un juriste pour la surveillance des salariés |
| Formation exemple (Réponse aux incidents et gestion de crise, 5 modules avec trois travaux pratiques, format 1.1) | `fixtures/formations/cyber-incidents.formation.json`, construite par `fixtures/formations/cyber-incidents/build.mjs` (un fichier par module, aides partagées avec `cyber-fondamentaux/h.mjs` ; la crise, les journaux et les constats des TP sont fictifs) | Dixième et dernière formation du cursus Cybersécurité (prérequis : Détection et supervision), même fil rouge ; doit s'importer sans aucun avertissement. Relecture par un expert attendue avant publication en production, notamment l'éradication de l'annuaire, et par un juriste pour les délais de notification (CNIL, NIS 2, plainte) |
| Formation exemple (socle et patterns : « Du dépôt à la production en une semaine », 4 modules, format 1.0, version 1.0.1) | `fixtures/formations/socle-et-patterns.formation.json` | Parcours sans manipulation qui reprend la présentation du socle ; doit s'importer sans aucun avertissement ; la 1.0.1 balise les termes du glossaire comme TOGAF |
| Fichier de cursus | `docs/format/format-cursus.md` | Donnée de la plateforme, hors format d'échange : import et export d'un cursus (`.cursus.json`) entre espaces |
| Formation exemple courte (TOGAF 10, module 1, format 1.0) | `fixtures/formations/togaf10-m1.formation.json` | Exemple de référence de la spécification ; jeu de test rapide (parité du validateur, parcours complet dans le navigateur) |
| Présentations | `docs/presentations/` | Diaporamas PowerPoint générés par script : parcours LLM (depuis les formations exemples) et « Du dépôt à la production en une semaine » (standards, patterns, socle) ; `npm run build` dans le dossier pour les régénérer |

Le format est un contrat : on ne le modifie pas pour arranger l'implémentation. Toute évolution passe par une nouvelle `formatVersion` et une mise à jour de la spécification, validée par le porteur du projet.

## Langue

Interface, messages, contenus et documentation en **français**. Code, noms de variables et commits en anglais, sauf les noms de champs du format qui restent tels que spécifiés (`activites`, `blocs`, `approfondir`…).

## Rôles

| Rôle | Droits |
|---|---|
| Collaborateur | Catalogue, sessions, demandes, parcours en ligne, « Mes demandes » |
| Manager | + valide les demandes de son équipe, demande des sessions sur mesure |
| Équipe formation | + traite les demandes, gère catalogue et sessions |
| Administrateur | + import, évaluation et publication des formations, **bascule production/démo**, paramétrage |

## Espaces : production, démonstration, évaluation

Ce sont trois **espaces de données** dans la même application, à ne pas confondre avec les environnements techniques (développement, recette, production) qui existent en plus.

| Espace | Contenu | Qui y accède | Réinitialisation |
|---|---|---|---|
| **Production** | Les vraies données : catalogue, sessions, demandes, formations publiées, progression | Tout le monde ; seul espace visible des non-administrateurs | Jamais |
| **Démonstration** | Données de test (formations, sessions, demandes fictives) pour montrer la plateforme | Administrateurs, via la bascule | Oui, à partir de `fixtures/` |
| **Évaluation** | Les formations importées, en attente de relecture et de publication | Administrateurs, depuis l'administration | **Jamais** par la réinitialisation de la démo |

- Un **bouton de bascule production/démo** n'apparaît qu'aux administrateurs. L'espace actif est toujours signalé par un bandeau de couleur différente.
- L'**évaluation** n'est pas un espace qu'on « bascule » : c'est une zone de l'administration (« Formations ») où vivent les formations importées. Elle est indépendante de la démonstration, pour qu'une réinitialisation de la démo ne puisse jamais effacer une formation en cours d'import ou de relecture.
- Isolation stricte : aucune requête ne doit pouvoir mélanger les espaces. Ici, **une base PostgreSQL par espace** (décision 3). Des tests le vérifient, dont un test qui réinitialise la démo pendant un import et vérifie que l'évaluation est intacte.
- L'espace démonstration se **réinitialise** à partir des jeux de données de `fixtures/` (action réservée aux administrateurs, journalisée).
- Les comptes utilisateurs et la progression personnelle sont propres à chaque espace (production et démonstration). L'évaluation n'a ni comptes ni progression : sa relecture dans le lecteur est un aperçu, rien n'y est enregistré.

## Formations en ligne

- Lecteur de formation qui sait afficher tous les types d'activités du format 1.1 : `lecon` (avec blocs `approfondir` repliés par défaut et références), `diaporama`, `quiz`, `ordre`, `association`, `scenario`, `fiches`, `pratique` (travaux pratiques guidés : fichiers à copier ou télécharger, étapes, auto-vérification ; la plateforme n'exécute rien). Les blocs de code ont un bouton « Copier ».
  - **Réalisation (format 1.1)** : formats 1.0 et 1.1 lus (`SUPPORTED_FORMAT_VERSIONS`), contrôles métier de `pratique` à parité avec le validateur de référence. Le TP (`src/app/learning/activities/practice.ts`) affiche objectif, prérequis, fichiers (copier, télécharger, archive `.zip` de tous les fichiers avec leur arborescence, construite dans le navigateur), étapes et résultats attendus, solution repliée, remise en état. Il est terminé quand l'apprenant a coché toute la vérification (contrôlé par l'API) ; 30 points par défaut. Chaque bloc de code rendu par le markdown reçoit un bouton « Copier » (`src/app/learning/clipboard.ts`).
- **Familles d'activités** (25 novembre 2026) : on distingue ce qu'on lit de ce à quoi on répond. Cours (`lecon`, `diaporama`, `fiches`) : fond de carte habituel, icône livre. Exercices (`ordre`, `association`, `scenario`, `pratique`) : fond teinté `--practice-bg`, icône crayon. Quiz : même fond, icône feuille cochée. L'icône (décorative, SVG en ligne, `src/app/learning/activity-kind.ts`) figure dans le sommaire du module et dans le petit titre de l'activité ; le type reste écrit et le sommaire annonce la famille aux lecteurs d'écran, la couleur n'est jamais seule. L'étape en cours du sommaire porte un trait orange.
- **Schémas dans les leçons** (8 décembre 2026) : de préférence une **illustration SVG** dans une archive `.formation.zip`, bloc `image` avec un `alt` qui en donne tout le contenu, 400 px de large en mode portrait pour rester lisible à 375 px (modèle : la formation LLM « comprendre et utiliser » 1.2.2, couleurs de la marque, texte de 14 px au moins). À défaut d'archive, un schéma est un bloc de code ```` ```text ```` dans un bloc `texte`, annoncé par une phrase « **Schéma : …** » qui en donne le sens (lecteurs d'écran). 31 colonnes au plus et une première ligne vide sous le bouton « Copier », pour tenir sans défilement à 375 px. Modèle : la formation LLM « comprendre et utiliser » 1.1.0.
- **Navigation** (10 décembre 2026) : en changeant d'activité (« J'ai lu, continuer », précédente, suivante, sommaire), la page revient au début de la nouvelle activité et son titre reçoit le focus. La dernière activité d'un module et le message « module terminé » portent un bouton « Revenir aux modules » vers la vue d'ensemble du parcours.
- **Glossaire dans le lecteur** (11 décembre 2026) : chaque terme balisé `[[terme]]` devient un bouton souligné en pointillés qui ouvre une **bulle de définition** (`src/app/learning/glossary-tip.ts`) : au survol après un court délai, au focus clavier, au toucher ; Entrée ou un appui l'épingle, Échap ou un appui ailleurs la ferme, elle reste ouverte quand la souris passe dessus (WCAG 1.4.13). Une seule bulle par page, insérée juste après le terme (Tab y mène), définition en markdown assaini, sans glossaire imbriqué. Son bouton « Tout le glossaire » ouvre le **glossaire complet** dans un dialogue modal natif (`glossary-panel.ts`) : panneau à droite au bureau, feuille en bas d'écran sous 700 px, positionné sur le terme, avec recherche (sans casse ni accents) ; un bouton « Glossaire » du fil d'Ariane de l'activité l'ouvre sur la recherche. Le focus revient au terme à la fermeture. Le format ne change pas.
- Progression enregistrée par `formation.id` + `module.id` + `activite.id`, conservée d'une version de formation à l'autre tant que les identifiants ne changent pas.
- Déblocage séquentiel des modules et seuil de réussite des quiz, comme décrit dans le format.
- Ludification : points d'expérience par défaut (§ 10 du format), niveaux, badges communs. Rester sobre ; pas de classement nominatif entre collègues sans décision RH.
- Références : afficher le type d'accès (libre, inscription, payant) à côté de chaque lien.
- Réalisation (étape 3) :
  - Les **réponses ne quittent jamais l'API** : la vue apprenant (`server/src/learning/view.ts`) retire bonnes réponses, solutions et arbre des cas pratiques. Les éléments à ordonner ou associer portent des clés opaques et sont mélangés de façon déterministe. La correction se fait côté API (`grading.ts`), et un cas pratique est rejoué par l'API à chaque choix.
  - Le quiz tire ses questions côté API et enregistre la tentative (`pl_quiz_attempts`) ; une tentative ne se corrige qu'une fois.
  - On garde le **meilleur** résultat par activité (`pl_activity_results`). Un module est terminé quand toutes ses activités obligatoires sont faites et ses quiz réussis ; il rapporte un bonus de 50 points, une seule fois (`pl_module_completions`).
  - Niveaux et badges sont calculés, non stockés (`shared/gamification.ts`) : Découverte, Initié (100), Praticien (300), Confirmé (600), Expert (1000) ; badges Premier pas, Module accompli, Sans faute, Stratège, Parcours terminé.
  - Markdown rendu avec `marked`, puis HTML produit assaini par DOMPurify (liste fermée des balises du rendu) et par Angular ; HTML brut : balises retirées, texte gardé ; code toujours échappé et intact ; liens `http(s)` seulement (`src/app/learning/markdown.ts`).

## Import et export des formations

1. L'administrateur dépose un `.formation.json` ou un `.formation.zip`.
2. La plateforme valide (schéma + contrôles métier, mêmes règles que `tools/valider-formation.js`) et affiche un rapport lisible, avec le chemin de chaque erreur.
3. Une formation valide est importée **dans l'espace d'évaluation**. Un import en cours est une opération atomique : la formation n'apparaît qu'une fois entièrement enregistrée.
4. Un administrateur la relit dans le lecteur, puis la **publie en production**. Il peut aussi la **copier dans l'espace démonstration** pour la montrer ; cette copie disparaît à la réinitialisation de la démo, pas l'original en évaluation.
5. Règles de version : voir § 11 du format. Tout import et toute publication sont journalisés (qui, quand, quelle version).
6. Export : toute formation se réexporte au même format, sans perte (test d'aller-retour obligatoire).

Sécurité de l'import : markdown sans HTML brut et nettoyé, SVG nettoyés, liens `http(s)` uniquement, tailles maximales du § 1.

## Exigences transverses

- Accessibilité : RGAA / WCAG 2.1 AA (clavier, lecteur d'écran, contrastes). Chaque exercice interactif a une alternative clavier (ex. boutons haut/bas pour l'activité `ordre`).
- Mobile : le lecteur de formation est pleinement utilisable sur téléphone.
- Données personnelles : minimisation, durées de conservation paramétrables, export et suppression des données d'un utilisateur.
- Connexion : prévoir le SSO d'entreprise (OIDC) ; une connexion locale suffit pour le pilote si le SSO n'est pas prêt.
- Typographie française : à l'affichage, l'espace qui suit « et celle qui précède », :, ;, ! et ? deviennent insécables (`src/app/core/typography.ts`, installé au démarrage sur toute la page, hors code et champs de saisie), pour qu'aucun guillemet ni signe ne reste seul en bout de ligne. Les textes stockés et exportés ne changent pas.
- Marque : identité 3S - Pro Learning (bleu nuit #14213D, orange #E07A2E / #B5561A, fond #F7F5F0 ; titres Source Serif 4, texte IBM Plex Sans), thèmes clair et sombre.

## Décisions de démarrage

Prises avec le porteur du projet le 11 octobre 2026. Toute remise en cause passe par lui.

1. **Hébergement** : sur le cluster décrit dans [`hseb72/homelab-platform`](https://github.com/hseb72/homelab-platform), en suivant le **pattern `shared`** de [`hseb72/platform-patterns`](https://github.com/hseb72/platform-patterns) : chart `app` publié en OCI, **version épinglée 1.0.0** depuis le 23 octobre 2026. L'application consomme le socle depuis son propre dépôt (`deploy/` : valeurs du chart et Application Argo CD qui suit la branche `deploy-state`) : deux namespaces `ui-prolearning` et `api-prolearning`, étiquette `postgres-client` posée par le chart, Ingress du front et routes Kong rendus par le chart, PostgreSQL CloudNativePG mutualisé (`postgres-rw.postgres`). Secrets créés hors Git (`deploy/create-secrets.sh`). Protocole : `homelab-platform/CONSUMING.md` et `docs/alignement-patterns-1.0.0.md`. *Historique* : jusqu'au 23 octobre 2026, modèle « locataire » avec le chart `app` 0.4.0 (bases déclarées par le guichet du socle, Ingress en manifestes locaux), sur le modèle de `treasurehunters` ; remplacé par la migration au pattern réaligné (PR #19).
   - Front : `prolearning.crealcs.com`. API : `api.prolearning.crealcs.com`, exposée via Kong ; le front relaie `/api` vers Kong (même origine, pas de CORS).
   - SSO : Keycloak de Soredi, émetteur OIDC `https://sso.crealcs.com/realms/soredi`, client `pro-learning`. Le secret du client est fourni par le porteur du projet et créé hors Git (`deploy/create-secrets.sh`).
   - Administrateurs d'amorçage : `sebastien.raimondi@soredi-group.com` et `sebastien.raimondi@gmail.com` (la liste à jour est `BOOTSTRAP_ADMIN_EMAILS` dans `deploy/values.yaml`).
   - Bases : `prolearning`, `prolearning_demo` et `prolearning_eval` sur le PostgreSQL mutualisé, un rôle chacune. Le provisionnement du chart est **désactivé** (son bloc ne décrit qu'une base) : bases et rôles ont été créés hors bande ; leurs identifiants sont statiques (voir « Exploitation »). L'hôte d'API est déclaré par le socle (`edge/api-hosts.yaml`).
   - MinIO (fichiers des formations : images, PDF, archives `.formation.zip`), utilisé depuis le 8 décembre 2026 (actif une fois `deploy/minio-setup.sh` passé par l'administrateur du socle) : MinIO mutualisé (`minio.minio:9000`), un seau `prolearning`, un préfixe par espace ; étiquette `minio-client` posée par le chart (`shared.clients.minio`). Seau, politique et utilisateur créés hors bande (`deploy/minio-setup.sh`), clés statiques `S3_*` dans le Secret (pas de moteur Vault pour MinIO).
2. **Pile technique** : la même que les autres applications du cluster (modèle : `treasurehunters`). TypeScript de bout en bout ; **front Angular** servi par nginx ; **API Node.js (Fastify)** accessible via Kong ; PostgreSQL (`pg`, migrations SQL versionnées appliquées au démarrage sous verrou consultatif) ; validation par `zod` ; paquet `shared/` commun au front et à l'API ; Vitest ; Playwright pour les tests de bout en bout. Images sur GHCR, déploiement Argo CD.
3. **Isolation des espaces** : **une base PostgreSQL par espace** (`prolearning` pour la production, `prolearning_demo` pour la démonstration, `prolearning_eval` pour l'évaluation, ajoutée le 12 octobre 2026), donc trois locataires du socle, chacun avec son rôle. Aucune requête ne peut joindre deux bases. La publication évaluation → production et la copie évaluation → démonstration passent par l'export puis l'import au format d'échange.
4. **Validation manager** : obligatoire pour les inscriptions aux **sessions en direct** (à distance ou sur site). Aucune validation pour les **parcours en ligne en autonomie**.
5. **Visibilité des résultats** des parcours en ligne : **l'apprenant seul**. Il peut choisir de publier sa réussite et ses badges à son management ou à la communauté ; rien n'est publié sans son action.

6. **Une seule installation** du front et de l'API pour les trois espaces : l'API ouvre une connexion par base (`server/src/databases.ts`, seul module autorisé à le faire) et choisit la base à chaque requête. Un non-administrateur est toujours servi par la production.
7. **Démonstration par jeu de rôle** : dans l'espace démonstration, l'administrateur choisit un compte fictif et **joue son rôle** (collaborateur, manager, équipe formation ou administrateur) pour montrer et expliquer les fonctionnalités. Pas de mot de passe ni de compte SSO pour ces comptes fictifs ; l'en-tête indique le compte et le rôle joués. Ce jeu de rôle n'existe pas en production.
8. **Rôles gérés dans l'application (RBAC)** : Keycloak ne sert qu'à prouver l'identité (`sub`, e-mail, nom). Les rôles (collaborateur, manager, équipe formation, administrateur) et le rattachement de chaque collaborateur à son manager sont tenus dans l'application par les administrateurs. Les premiers administrateurs sont désignés par leur e-mail dans la configuration (`BOOTSTRAP_ADMIN_EMAILS`).

### Choix d'implémentation (étape 2), décidés avec le porteur du projet le 15 décembre 2026

- **Évaluation** (12 octobre 2026) : import, liste, relecture, export, publication et copie en démonstration se font dans « Formations », depuis n'importe quel espace, par un administrateur (compte joué ET personne réelle). Import, publication et copie sont journalisés en **production** (`formation.import`, `formation.publish`, `formation.copy_demo`), journal permanent. La relecture utilise le lecteur en **aperçu** (`/api/evaluation/parcours`) : tout est ouvert et corrigé, rien n'est enregistré. La copie en démo peut remplacer une version déjà copiée ; la publication en production, jamais (§ 11). Une version publiée **quitte l'évaluation** (décidé le 13 octobre 2026, migration `009` pour les publications antérieures) ; les listes « Espace démonstration » et « Espace production » de la page Formations sont lues dans ces bases (`GET /api/formations/espaces`).

- **HTML brut et liens non http(s)** dans le markdown (§ 9) : signalés en **avertissement** à l'import, sans bloquer ni modifier le fichier ; le lecteur les neutralise à l'affichage. Les supprimer à l'import casserait l'aller-retour sans perte et la parité avec le validateur de référence, qui ne les refuse pas.
  - Détection (21 novembre 2026) : chaque texte est découpé par l'analyseur CommonMark de `marked`, comme à l'affichage ; le contenu des codes (blocs délimités ou indentés, codes en ligne) est du texte et ne déclenche rien. Les champs `contenu` des fichiers d'une activité `pratique` ne sont pas analysés. Jamais d'expression régulière sur le texte source.
- **Archives `.formation.zip`** (8 décembre 2026) : importées selon le § 1 (`server/src/format/package.ts`) : `formation.json` à la racine, fichiers sous `assets/` (png, jpg, jpeg, webp, svg, pdf), 10 Mo par fichier, 200 Mo par archive, 5 000 entrées au plus. Chemin dangereux, type inconnu, contenu qui ne correspond pas à l'extension ou fichier référencé absent : erreur ; fichier non référencé ou hors de `assets/` : avertissement. Les SVG sont nettoyés (scripts, gestionnaires, liens et styles externes retirés). Un `.formation.json` qui référence des fichiers reçoit un avertissement par fichier.
  - Stockage (`server/src/storage.ts`, seul module à parler au stockage) : S3 (MinIO) en production, dossier local en développement et en test (`STORAGE_DIR`). Un compartiment par espace (`production/`, `demo/`, `evaluation/`), objets adressés par leur empreinte SHA-256. L'import envoie les fichiers **avant** la transaction en base : la formation n'apparaît qu'une fois tout en place. Sans stockage configuré, les archives sont refusées, les `.formation.json` passent.
  - Base : `pl_formation_files` (chemin, empreinte, type, taille par version) et `pl_formation_versions.package_sha256` (archive d'origine, réexportée à l'octet près). Publication et copie en démonstration repartent de l'archive (export puis import) ; la copie se fait sous le verrou de la démo.
  - **Retrait** (8 décembre 2026) : une version en évaluation qu'on renonce à publier se retire depuis « Formations » (« Retirer », après confirmation ; `DELETE /api/formations/:id/versions/:version`, journalisé `formation.remove` en production). La version précédente redevient courante ; ni la démonstration ni la production ne changent. Rien ne retire une version **publiée** en production pour l'instant : une nouvelle version la remplace (§ 11).
  - Ménage : la purge quotidienne efface, dans chaque espace, les objets qu'aucune base ne référence plus depuis 24 heures ; la réinitialisation de la démo vide `demo/`.
  - Lecteur : `GET <préfixe>/:formation/fichiers/:version/<chemin>` (apprenant ou aperçu), avec type exact, `nosniff`, CSP `sandbox`, cache privé et ETag ; les blocs `image` et les diapositives affichent l'image (`src/app/learning/formation-image.ts`), le texte de remplacement si elle manque. Une image externe (`url`) reste non affichée (CSP `img-src 'self'`).
- **Export** : restitue le fichier importé à l'octet près (texte conservé en base).

### Choix d'implémentation (étape 4)

- **Fiche formation** (`pl_courses`) : tenue par l'équipe formation, publiée ou en brouillon. Elle peut renvoyer à un parcours en ligne de l'espace (`formation_id`) ; le catalogue affiche alors le format « en ligne ».
- Le catalogue montre **toutes les formations** (13 octobre 2026) : un parcours en ligne de l'espace qu'aucune fiche visible ne présente y figure aussi (`parcoursSeul`), avec titre, thème et durée du parcours, et mène directement au parcours. Il compte dans « formations » et « parcours en ligne » ; il n'a ni fiche ni session, et ne se choisit pas dans une demande de session sur mesure.
- **Sessions** (`pl_course_sessions`) : à distance ou sur site. On les **annule** au lieu de les supprimer. Les collaborateurs ne voient que les sessions à venir et non annulées ; l'équipe formation voit tout.
- **Places restantes** = capacité − inscriptions confirmées (`pl_session_registrations`, alimentée par les demandes de l'étape 5). La capacité ne descend pas sous les places prises.
- Dates saisies et affichées à l'**heure de Paris**, quel que soit le poste (`src/app/catalog/dates.ts`).
- Création, modification et annulation sont journalisées (`course.*`, `session.*`).

### Choix d'implémentation (étape 5)

- **Inscription à une session en direct** : le collaborateur demande depuis la fiche, son **manager actuel** valide ou refuse, puis l'équipe formation confirme ou refuse.
  - La confirmation prend une place sous verrou : pas de surréservation.
  - Un compte sans manager rattaché ne peut pas demander ; le message l'invite à faire faire le rattachement par un administrateur.
  - Le demandeur peut retirer sa demande, ou se désinscrire avant le début de la session.
  - Annuler une session clôt ses demandes en cours et libère les places.
- **Session sur mesure** : demandée par un manager (avec ou sans fiche du catalogue). L'équipe formation la prend en charge, puis l'accepte ou la refuse avec une réponse.
- **Historique** de chaque demande (`pl_request_events`) : statut, auteur, date, commentaire. Il est visible du demandeur, de son manager et de l'équipe formation.
- **Visibilité** : chacun voit ses propres demandes ; un manager voit celles des collaborateurs qui lui sont rattachés ; l'équipe formation voit la file à traiter.
- **Pas de notification par e-mail** pour l'instant (pas de serveur d'envoi). Le suivi se fait dans « Mes demandes », « Mon équipe » et Administration › Demandes.

### Refonte de l'interface (charte du prototype validé)

- Référence : `docs/ui/` (spécification, prototype, captures). Jetons, composants communs dans `src/app/ui/`, page interne `/administration/composants`.
- Onglets : Catalogue · Sessions · Session sur mesure (managers) · Mes demandes · Mon équipe (managers) · Mon parcours en ligne · Administration (Demandes, Signalements, Avis, Cursus, Formations, Comptes et rôles). Pas d'accueil : `/` ouvre le catalogue.
- La fiche formation s'ouvre en dialogue (`/catalogue/:id`) ; la gestion des sessions est à `/catalogue/:id/sessions`.
- Statuts affichés comme dans le prototype, validation manager conservée : « Envoyée · Validation manager · Décision ». Pas de liste d'attente.
- Ni `alert()` ni `confirm()` : dialogue natif et toast. La réinitialisation de la démo est dans Administration › Formations.
- Pas de script en ligne (CSP `script-src 'self'`) : CSS critique non mis en ligne au build.
- Comparaison visuelle : `npm run visual` (`playwright.visual.config.ts`, `e2e/visual/`) capture chaque écran à 1280×900 et 390×844, en clair et en sombre, et les met côte à côte avec les captures du prototype. Écarts assumés et rapport final : `docs/ui/RAPPORT-REFONTE.md`.

### Choix d'implémentation (étape 6)

- **Jeu de démonstration** : `fixtures/demo/comptes.json` (comptes fictifs), `fixtures/demo/donnees.json` (les 7 fiches et 10 sessions de l'exemple du prototype, inscriptions et demandes sur mesure avec leur historique, et la liste des formations de `fixtures/formations/` à charger : TOGAF 10 complet, Kubernetes et les deux parcours LLM, ajoutés le 26 novembre 2026, puis Fondamentaux de la cybersécurité le 10 décembre 2026, Réseaux et protocoles, Durcir les systèmes, Identités et accès, Gouvernance, risques et conformité, Cryptographie appliquée et Sécurité des applications web le 11 décembre 2026, puis Sécurité du cloud et des conteneurs, Détection et supervision et Réponse aux incidents et gestion de crise le 12 décembre 2026), importées comme le ferait un administrateur.
  - Les dates des sessions sont **relatives au jour du chargement** (heure de Paris), pour que la démonstration ait toujours des sessions à venir.
- **Chargement** : au démarrage si la base démo est vide, et à chaque **réinitialisation** (Administration › Formations, administrateurs seulement).
  - La réinitialisation vide toutes les tables `pl_` de la base démo (sauf migrations et authentification), puis recharge le jeu. Elle ne touche ni l'évaluation ni la production, qui sont d'autres bases.
  - Elle est sérialisée par un verrou consultatif et journalisée en production (`demo.reset`).
  - Le compte joué redevient l'administrateur fictif par défaut.
- **Tests** : les tests de l'API ne chargent que les comptes fictifs ; les tests de bout en bout chargent le jeu complet. La réinitialisation a son propre projet Playwright (`demonstration`), exécuté après les autres.

### Choix d'implémentation (étape 7, finitions)

Décidés avec le porteur du projet le 13 octobre 2026.

- **Journal** : Administration › Journal (administrateurs) lit `pl_audit_log` de l'espace actif, du plus récent au plus ancien, par pages de 50, filtrable par famille d'actions (`GET /api/journal`). Lecture seule.
- **Thème** : clair, sombre ou celui du système, au choix dans le pied de page (« Apparence ») ; posé en `data-theme` sur la racine et mémorisé sur le poste (`localStorage`), sans compte.
- **Accessibilité** : `e2e/accessibility.spec.ts` passe axe (WCAG 2.1 A et AA) sur les écrans clés, en clair et en sombre, au bureau et à 375 px. Pour atteindre 4,5:1, `--accent` passe de #B5561A à #AA5118 et `--good` de #2F7D5B à #2E7958 (écart invisible) ; les blocs de code défilants reçoivent le focus.
- **Données personnelles** (lot 7b) : conservation par défaut, modifiable par un administrateur dans Administration › Données personnelles : demandes et historique 3 ans après clôture, journal 1 an ; comptes sans connexion depuis 1 an signalés (« Inactif ») dans Comptes et rôles, jamais supprimés automatiquement ; progression conservée tant que le compte existe.
  - Réglages dans `pl_settings` de chaque base (`server/src/privacy.ts`) ; la réinitialisation de la démo les remet par défaut. Une purge quotidienne (`main.ts`) applique à la production et à la démo leurs propres durées et la journalise (`privacy.purge`).
  - Clôture d'une demande : refusée ou annulée → dernière mise à jour ; inscription confirmée → fin de la session (la place part avec elle) ; sur mesure acceptée → dernière mise à jour.
  - Export JSON : chacun le sien (« Mes données personnelles », lien du pied de page, `GET /api/moi/donnees`), l'administrateur celui d'un compte (`GET /api/users/:id/donnees`).
  - Suppression d'un compte par un administrateur (`DELETE /api/users/:id`, jamais le sien) : compte, connexions, progression, demandes, historique et places partent. **Anonymisation** (16 octobre 2026) : son nom ou son e-mail devient « Compte supprimé » dans l'historique des demandes des autres, dans le journal (les actions restent, plus la personne) et sur les formations qu'elle a importées ou publiées, dans la base de l'espace concerné. La suppression est journalisée sans nom ni e-mail.
  - **Ouverture de la plateforme** (16 octobre 2026), réglée dans Administration › Données personnelles, par espace (`pl_settings`, clé `platform`, `GET`/`PUT /api/parametres/plateforme`) : **interne** par défaut, la suppression se demande à un administrateur ; **publique**, « Mes données personnelles » propose « Supprimer mon compte » à la place de ce message (`DELETE /api/moi`, refusé au dernier administrateur). En production, la session et la session Keycloak sont fermées ; en démonstration, le compte joué disparaît et l'administrateur reprend le compte fictif par défaut.
- **Publication des réussites** (lot 7c, décision 5) : par parcours, l'apprenant choisit privé (défaut), visible de son manager (dans « Mon équipe ») ou visible de tous (page « Réussites », lien depuis « Mon parcours en ligne »). Il peut retirer la publication à tout moment.
  - Choix sur la vue d'ensemble du parcours, possible dès qu'un module est terminé (`PUT /api/parcours/:formation/partage`) ; une ligne de `pl_achievement_shares` par parcours publié, aucune pour privé.
  - Une réussite montre le nom, le parcours, les modules terminés, le niveau et les badges ; jamais les scores ni les réponses. Le manager voit ses collaborateurs rattachés (`GET /api/equipe/reussites`), tous voient ce qui est publié pour tous (`GET /api/reussites`). Pas de classement.

### Comptes : mot de passe et hiérarchie (26 novembre 2026)

- **Mot de passe** (vérifié sur le realm Soredi) : tenu par Keycloak. « Mes données personnelles » propose « Changer mon mot de passe » à une personne connectée par Keycloak, en production (`Me.sso`). `GET /api/auth/mot-de-passe` démarre une connexion avec `kc_action=UPDATE_PASSWORD` ; au retour, la session en cours est gardée et la page affiche l'issue (`?motdepasse=modifie|inchange|erreur`). Détails : `docs/keycloak.md`.
- **Inscription autonome** (3 décembre 2026, décidé avec le porteur du projet) : pas d'autre annuaire que Keycloak, donc inscription par Keycloak dans le realm partagé `soredi`, réservée à `soredi-group.com`. « Créer mon compte » sur la page de connexion (`GET /api/auth/inscription`, `prompt=create`). Le nouvel inscrit a **directement accès** : compte collaborateur, catalogue et parcours en ligne ; le rattachement à son manager reste à faire par un administrateur pour les sessions en direct.
  - L'application n'accepte une adresse que **vérifiée** par Keycloak (`email_verified`) pour créer un compte, le rattacher à un compte créé à l'avance ou appliquer `BOOTSTRAP_ADMIN_EMAILS` ; une adresse non vérifiée ne remplace pas celle d'un compte relié. Création limitée à `ALLOWED_EMAIL_DOMAINS` (sauf administrateurs d'amorçage). Réglages du realm (inscription, vérification de l'adresse, SMTP, filtre de domaine) : `docs/keycloak.md`.
- **Hiérarchie à un seul niveau** : chaque compte a au plus un manager direct ; un manager ne voit que ses collaborateurs directs. Pas de transitivité vers le N+2 dans l'application : c'est au manager de faire son propre compte rendu à son manager. Les rattachements sont tenus dans l'application (pas d'alimentation depuis Keycloak). Un rattachement en boucle est refusé.
- **Import CSV des rattachements** (Administration › Comptes et rôles, `server/src/manager-import.ts`) : colonnes `collaborateur`, `nom` (facultatif), `manager` ; séparateur `;`, `,` ou tabulation.
  - Vérification d'abord, avec un rapport ligne par ligne, puis application **tout ou rien** (`POST /api/users/rattachements`, `appliquer`), refusée tant qu'une ligne est en erreur.
  - Un collaborateur inconnu reçoit un compte, relié à son identité Keycloak à sa première connexion par son adresse. Un collaborateur qui reçoit une équipe devient manager. Une case manager vide retire le rattachement ; les comptes absents du fichier ne changent pas.
  - Journalisé (`user.import`, et `user.manager` / `user.role` pour chaque changement). L'export `GET /api/users/rattachements.csv` donne les rattachements actuels au même format et sert de modèle.

- **Suppléance** (26 novembre 2026) : un manager désigne, pour une période (dates de Paris, bornes comprises, 366 jours au plus), un **collaborateur de son choix** qui valide à sa place les demandes d'inscription de son équipe (`pl_delegations`, migration `010`, `server/src/delegations.ts`).
  - **Validation partagée** : le manager garde la main pendant la suppléance. Pas de filet de sécurité vers l'équipe formation.
  - Une seule suppléance, en cours ou à venir, par manager ; elle ne se transmet pas (le suppléant d'un suppléant n'hérite de rien). Le suppléant ne valide jamais sa propre demande et ne voit pas les réussites partagées avec le manager (décision 5). Les demandes de session sur mesure restent au manager. Une suppléance à la fois et sur mesure au manager : validés par le porteur du projet.
  - Réglage : le manager dans « Mon équipe » (« Ma suppléance », `GET`/`PUT`/`DELETE /api/suppleance`) ; un administrateur pour un manager absent, dans Comptes et rôles (`/api/users/:id/suppleance`).
  - Pendant la période, le suppléant voit l'onglet « Mon équipe » (`Me.suppleant`) avec une section par manager suppléé. L'historique de la demande dit « par X, suppléant de Y » (`pl_request_events.for_name`, anonymisé à la suppression du manager).
  - Journalisé (`delegation.set`, `delegation.end`) ; une suppléance terminée est effacée par la purge quotidienne. La démonstration en contient une : David Moreau supplée Chloé Bernard.

### Avis et signalements (1er décembre 2026), décidés avec le porteur du projet le 15 décembre 2026

- **Avis** (`pl_formation_ratings`, migration `011`, `server/src/feedback-routes.ts`) : **1 à 5 étoiles** (0 à 5 jusqu'au 15 décembre 2026 ; la migration `014` a passé les avis à 0 à 1) et un commentaire facultatif (2 000 caractères), **un par personne et par parcours**, possible une fois le parcours **terminé**, modifiable et retirable (« Votre avis sur ce parcours », vue d'ensemble du parcours ; `GET`/`PUT`/`DELETE /api/parcours/:formation/avis`). La version notée est gardée.
  - L'équipe formation lit, par parcours, la moyenne, la répartition et les commentaires, **sans nom ni compte** (Administration › Avis, `GET /api/avis`, `/api/avis/:formation`). `user_id` ne sert qu'à n'en garder qu'un par personne et à l'export.
  - La moyenne n'est montrée aux apprenants, sur la carte du parcours, qu'**à partir de 5 avis** (`MIN_RATINGS_SHOWN`). Les sessions en direct ne sont pas notées pour l'instant.
- **Signalements** (`pl_issue_reports`) : bouton « Signaler un problème » sous chaque activité ; nature (contenu inaccessible, information erronée, lien mort, affichage ou accessibilité, autre) et description. Sont joints d'office le parcours, sa version, le module, l'activité, le navigateur, la taille d'écran et le thème. 20 signalements par personne et par jour au plus.
  - L'équipe formation les traite dans Administration › Signalements : nouveau → en cours → **corrigé** ou **rejeté**, avec une réponse obligatoire pour clore (`GET /api/signalements`, `PUT /api/signalements/:id`, journalisé `report.update`). Elle voit le nom de l'auteur.
  - L'auteur suit ses signalements et la réponse en bas de « Mes demandes » (`GET /api/signalements/mes`). Pas d'e-mail.
- **Données personnelles** : avis et signalements figurent dans l'export. À la suppression d'un compte, ses avis partent ; ses signalements restent, sans auteur (« Compte supprimé »). Un signalement clos est purgé avec la même durée que les demandes clôturées.
- La démonstration contient 6 avis (TOGAF 10 à 4,2 sur 5) et 3 signalements à différents stades.
- Rien dans l'aperçu d'évaluation : ni avis ni signalement.

### Cursus (10 décembre 2026)

- Un **cursus** enchaîne plusieurs parcours en ligne indépendants (4 à 6 modules chacun) en un ensemble cohérent, dessiné comme un **graphe** : une formation peut avoir plusieurs prérequis, plusieurs formations peuvent partager le même. Chaque formation reste suivable seule.
- Donnée de la plateforme, **propre à chaque espace** (`pl_cursus`, migration `013`), tenue par l'équipe formation dans Administration › Cursus (création, modification, brouillon ou publié, suppression ; journalisé `cursus.create`, `cursus.update`, `cursus.delete`). Le format d'échange ne change pas.
- Règles (`shared/cursus.ts`, communes au front et à l'API) : prérequis **internes au cursus**, tous requis (ET seulement), **pas de boucle** (refusée avec le chemin de la boucle), 40 formations au plus. Une étape peut nommer une formation pas encore publiée dans l'espace : elle s'affiche « Bientôt disponible ».
- Prérequis **conseillés, jamais bloquants** : on peut ouvrir une formation sans les avoir suivis ; la page indique « Conseillé avant : » ce qui manque. La progression est **calculée** à partir de celle des parcours, rien n'est stocké en plus. Une suggestion « Conseillé maintenant » désigne la formation en cours, sinon la première prête.
- Affichage (`/cursus/:id` ; cartes des cursus, `src/app/pages/cursus/cursus-cards.ts`, dans la section « Cursus » de « Mon parcours en ligne » et, depuis le 14 décembre 2026, en tête du **catalogue**, avec leur résumé, masquées par les filtres « À distance » et « Sur site » et soumises à la recherche ; un brouillon n'y figure que pour l'équipe formation) : liste **par étapes** (niveau = plus long chemin de prérequis), seule affichée sous 900 px ; au-dessus, au bureau, un **graphe SVG** (image annoncée par son titre, le détail est dans la liste ; rangées centrées, ordre par barycentre, une flèche qui saute des étapes passe dans un couloir réservé entre les cartes).
- Badge commun **Cursus terminé**, sobre, quand toutes les formations d'un cursus publié sont terminées.
- API : `GET /api/cursus`, `GET /api/cursus/:id`, et pour l'équipe formation `GET /api/cursus/:id/definition`, `PUT` et `DELETE /api/cursus/:id`.
- **Import et export** (14 décembre 2026) : fichier `.cursus.json` (`docs/format/format-cursus.md`, lu par `server/src/cursus-file.ts`), pour passer un cursus d'un espace à l'autre sans le ressaisir. « Exporter » sur chaque ligne d'Administration › Cursus (`GET /api/cursus/:id/export`) ; « Importer un cursus » vérifie d'abord (rapport avec le chemin de chaque erreur, cursus nouveau ou remplacé, formations à venir), puis applique sur confirmation (`POST /api/cursus/import`, `appliquer`). Un nouveau cursus arrive en brouillon ; un cursus existant (même `id`) est remplacé et garde son état. Journalisé `cursus.import`.
- Démonstration : la liste `cursus` de `fixtures/demo/donnees.json` désigne des fichiers de `fixtures/cursus/` (même lecture que l'import) et leur état publié. Cursus « Cybersécurité : du socle à la réponse aux incidents », 10 formations sur 4 étapes : Fondamentaux de la cybersécurité, Réseaux et protocoles, Durcir les systèmes, Identités et accès, Gouvernance, risques et conformité, Cryptographie appliquée, Sécurité des applications web, Sécurité du cloud et des conteneurs, Détection et supervision, Réponse aux incidents et gestion de crise ; toutes existent. « Kubernetes : les fondamentaux » n'en fait pas partie (14 décembre 2026, décision du porteur du projet) : la formation cloud la conseille dans ses prérequis, hors cursus (relecture par un expert attendue avant publication en production).

### Exploitation : continuité et identifiants (1er décembre 2026)

- **Objectifs de continuité**, fixés par le porteur du projet : **RPO quasi nul** (perte de données quasi nulle) et **RTO inférieur à 4 heures**.
- **État du socle, qui ne les tient pas encore** : le PostgreSQL mutualisé tourne en **une seule instance** sur un nœud unique ; sauvegarde complète hebdomadaire et archivage continu des journaux de transactions vers le **MinIO mutualisé, sur le même cluster**. La perte du nœud ou de son disque emporte la base **et** ses sauvegardes. Aucune restauration n'a été exercée pour l'application.
- **Ce qu'il faut côté socle** (demandé dans [homelab-platform#48](https://github.com/hseb72/homelab-platform/issues/48), l'application n'y peut rien seule) :
  - copie **hors du cluster** des sauvegardes et des journaux de transactions (stockage S3 externe) ;
  - pour un RPO quasi nul : archivage des journaux toutes les minutes au plus (`archive_timeout`), et, pour un RPO vraiment nul, un réplica **synchrone** hors du nœud (CloudNativePG le permet ; impossible avec un seul nœud) ;
  - une procédure de restauration écrite (cluster recréé par GitOps, base restaurée par CloudNativePG depuis la sauvegarde hors site), **exercée et chronométrée** sous 4 heures, puis rejouée périodiquement.
- **Côté application**, la restauration ne demande rien de plus : tout l'état est dans les trois bases (sessions comprises) et le seau MinIO `prolearning`, qui doit être sauvegardé hors du cluster avec elles, le schéma est appliqué par les migrations au démarrage, les images sont sur GHCR et le déploiement dans `deploy-state`. Un test de restauration propre à l'application reste à faire.
- **Identifiants de base** : statiques aujourd'hui (secret `prolearning-api-secrets`, sans rotation). Cible : identifiants dynamiques Vault par pod pour les trois bases ; suivi côté socle dans [homelab-platform#48](https://github.com/hseb72/homelab-platform/issues/48).
  - **Côté application, fait** (1er décembre 2026) : `DATABASE_URL_<BASE>_FILE` désigne le fichier rendu par l'agent Vault (adresse seule ou ligne `DATABASE_URL=…`) et l'emporte sur la variable, qui reste le repli (`server/src/config.ts`). Le fichier est relu toutes les 5 s ; quand il change, `server/src/databases.ts` ouvre un nouveau pool derrière la même référence et ferme l'ancien une fois ses connexions rendues. Un fichier vide ou illisible ne coupe rien.
  - Côté déploiement, **prêt, pas activé** : bloc `shared.vault` et deux injections supplémentaires (démonstration, évaluation) décrits dans `deploy/README.md` (« Identifiants dynamiques Vault »).
  - Côté socle (une fois, par l'administrateur, avec un jeton Vault) : `deploy/vault-setup.sh` crée trois rôles dynamiques, la politique `prolearning-api` et le rôle d'authentification Kubernetes lié au compte de service de l'API. Chaque utilisateur dynamique hérite du rôle propriétaire de sa base (`IN ROLE … ; ALTER ROLE … SET role`), pour que les tables créées par les migrations gardent un propriétaire stable. Une fois la bascule faite, les rôles statiques passent en `NOLOGIN`.
  - Prérequis à vérifier : moteur de secrets base de données et authentification Kubernetes initialisés dans le Vault du socle, et sa procédure de descellement après redémarrage (un Vault scellé empêche les pods de démarrer, ce qui pèse sur le RTO).

## Structure du dépôt

| Dossier | Contenu |
|---|---|
| `src/` | Front Angular (composants autonomes, signaux, sans zone.js). Textes d'interface réunis dans `src/app/labels.ts`. Lecteur de formation : `src/app/learning/` (markdown, un composant par type d'activité) et `src/app/pages/learning/`. |
| `server/` | API Fastify. `src/databases.ts` ouvre une connexion par base (production, démonstration, évaluation) ; `src/migrate.ts` applique `db/migrations/` aux trois bases ; `src/context.ts` rattache chaque requête à sa session et à la base de son espace (`request.auth.db`, seul accès aux données pour le code métier, vérifié par un test). `src/format/` : validation, stockage et export ; `src/learning/` : lecteur (vue apprenant, correction, progression) ; `src/catalog/` et `src/catalog-routes.ts` : catalogue et sessions ; `src/requests/` et `src/request-routes.ts` : demandes. |
| `server/src/format/` | Format d'échange : `validate.ts` (schéma + contrôles métier, mêmes verdicts que le validateur de référence, vérifié par un test de parité ; messages en français, chemins au style du § 11), `store.ts` (règles de version du § 11, texte exact conservé pour un export sans perte), `package.ts` (lecture et contrôle des archives `.formation.zip`, nettoyage des SVG), `import.ts` (import avec fichiers joints, ménage du stockage). `src/storage.ts` est le seul module qui parle au stockage des fichiers (MinIO ou dossier local), un compartiment par espace. `src/formation-routes.ts` (import, liste, export, aperçu dans le lecteur) travaille dans la base d'évaluation ; `src/publication.ts` en fait sortir les formations (publication → production, copie → démonstration) par export puis import. Ce sont, avec l'infrastructure, les seuls modules autorisés à manipuler plusieurs bases. |
| `shared/` | Code commun au front et à l'API (types, règles). Imports relatifs suffixés `.js`. |
| `db/migrations/` | Scripts SQL versionnés, tables préfixées `pl_` (voir le README du dossier). |
| `e2e/` | Tests Playwright (bureau et écran de 375 px). |
| `docker/` | Images `api` (Node 24, non-root) et `web` (nginx non privilégié, relais `/api` vers Kong). |
| `fixtures/demo/` | Jeu de l'espace démonstration (comptes fictifs, catalogue, sessions, demandes), chargé par `server/src/demo.ts` au démarrage si la base démo est vide et à chaque réinitialisation, avec les formations de `fixtures/formations/` qu'il liste. |
| `docs/keycloak.md` | Déclaration du client Keycloak et configuration du SSO. |
| `deploy/` | Déploiement sur homelab-platform : valeurs du chart `app`, Application Argo CD, Ingress, `create-secrets.sh`, runbook (`deploy/README.md`). |

## Développer

Node 24 (`.nvmrc`). Trois bases PostgreSQL locales : production, démonstration, évaluation.

```bash
npm ci && npm ci --prefix server
export DATABASE_URL_PRODUCTION=postgres://…/prolearning DATABASE_URL_DEMO=postgres://…/prolearning_demo DATABASE_URL_EVALUATION=postgres://…/prolearning_eval
export AUTH_DEV_LOGIN=true BOOTSTRAP_ADMIN_EMAILS=moi@soredi.example   # connexion sans Keycloak
npm run server:dev            # API sur :5080, migrations appliquées aux trois bases
npm start                     # front sur :4200, /api relayé vers :5080
```

Vérifications (les mêmes qu'en CI) :

```bash
npm run format:check && npm test && npm run build && npm run typecheck:e2e
(cd server && npm run typecheck && npm test)   # TEST_DATABASE_URL_PRODUCTION / _DEMO / _EVALUATION
npm run e2e                   # E2E_DATABASE_URL_PRODUCTION / _DEMO / _EVALUATION ; PLAYWRIGHT_CHROMIUM_PATH facultatif
npm run visual                # comparaison avec docs/ui/captures/ → visual-report/index.html (hors CI)
npm run valider -- fixtures/formations/kubernetes-fondamentaux.formation.json   # et les autres formations exemples
```

## Ordre de réalisation proposé pour le pilote

1. Socle : projet, base de données, authentification, rôles, espaces production, démonstration et évaluation, avec la bascule et le bandeau.
2. Format : modèle de données des formations, import dans l'espace d'évaluation (validation + rapport), publication, export, tests d'aller-retour avec la formation exemple.
3. Lecteur de formation : tous les types d'activités, progression, déblocage, points.
4. Catalogue et sessions : fiches formation, sessions à distance et sur site, places restantes.
5. Demandes : inscription, session sur mesure, « Mes demandes », traitement par l'équipe formation.
6. Démonstration : jeux de données de `fixtures/`, réinitialisation.
7. Finitions : accessibilité, mobile, thèmes, journalisation.

## Définition de « terminé »

- Tests automatisés verts, dont : validation du format (cas valides et invalides), aller-retour import/export, isolation des trois espaces (réinitialiser la démo ne touche ni l'évaluation ni la production), parcours complet de la formation exemple dans le navigateur.
- Aucun texte d'interface en anglais.
- Parcours clé utilisable au clavier et sur un écran de 375 px de large.
