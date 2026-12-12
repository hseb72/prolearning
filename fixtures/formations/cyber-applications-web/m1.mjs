import { lecon, texte, encadre, approfondir, refs, q, qm, vf, quiz, fiches, association } from '../cyber-fondamentaux/h.mjs';

const attaquant = lecon('l-application-vue-par-l-attaquant', "L'application vue par l'attaquant", 11, [
  texte(`
En janvier, le portail de suivi des colis de Logivia s'ouvre aux **destinataires** : n'importe qui, avec un numéro de colis, pourra suivre une livraison, créer un compte, changer son adresse ou laisser des instructions au livreur. Léa Fontaine, qui le développe, sait qu'un test d'intrusion est prévu avant l'ouverture. Elle préfère trouver les failles avant le testeur.

### Tout ce qui vient du client est contrôlé par l'attaquant

Un navigateur n'est qu'un programme parmi d'autres pour parler à une application. Un attaquant utilise un **proxy d'interception** (Burp Suite, ZAP) ou un simple \`curl\`, et envoie **ce qu'il veut** :

- les **paramètres** de l'adresse et les champs des formulaires, y compris ceux que l'interface cache ou grise ;
- le **corps** des requêtes de l'API, avec des champs que l'application n'attendait pas ;
- les **en-têtes** (\`User-Agent\`, \`Referer\`, \`X-Forwarded-For\`) et les **cookies** ;
- les **fichiers** envoyés, leur nom et leur type annoncé.

Conséquence directe : une vérification faite **dans le navigateur** (un champ obligatoire, un bouton désactivé, un menu masqué) améliore le confort, mais ne protège **rien**. Seul le serveur décide.

**Schéma : la frontière de confiance passe entre le navigateur et le serveur.**

\`\`\`text

 NAVIGATEUR (non fiable)
 formulaires, JavaScript,
 boutons masqués
        │ requête HTTP :
        │ tout est modifiable
 ═══════╪═══ frontière ═════
        ▼
 SERVEUR (fiable)
 vérifie l'identité,
 les droits, les données
        │
        ▼
 BASE, FICHIERS,
 SERVICES INTERNES
\`\`\`

### La surface d'attaque

La **surface d'attaque** d'une application, c'est l'ensemble des points par lesquels on peut lui envoyer des données : chaque page, chaque route de l'API, chaque champ, chaque fichier accepté, chaque tâche qui lit une source extérieure (un fichier d'un partenaire, une adresse fournie par un client). Une nouvelle fonction l'agrandit toujours : la question est de savoir de combien, et si chaque nouveau point est contrôlé.

### Les trois grandes familles de failles

1. **Les données deviennent du code** : une entrée est collée dans une requête SQL, une commande système ou une page HTML, et l'interpréteur l'exécute (injections, XSS, module 2).
2. **Le serveur fait confiance à la mauvaise chose** : il croit qu'un utilisateur a le droit parce qu'il connaît une adresse, qu'une requête vient du bon site, qu'une session est encore la sienne (contrôle d'accès, sessions, CSRF, module 3).
3. **L'environnement est fragile** : une dépendance vulnérable, une configuration par défaut, un en-tête manquant, une fonction qui va chercher une adresse sur le réseau interne (module 4).`),
  encadre('exemple', 'Le champ « poids » grisé', `
Sur le formulaire de dépôt d'un colis, le poids est calculé par le portail et le champ est grisé. Mais il est envoyé avec la requête : un client qui le modifie dans le proxy paie un colis de 30 kg au prix d'un colis de 1 kg, si le serveur reprend la valeur reçue au lieu de la recalculer.`),
  encadre('a_retenir', 'À retenir', `
- Tout ce que le client envoie (paramètres, corps, en-têtes, cookies, fichiers) peut être modifié.
- Une vérification dans le navigateur ne protège rien : seul le serveur décide.
- Chaque nouvelle fonction agrandit la surface d'attaque.
- Trois familles : les données qui deviennent du code, la confiance mal placée, l'environnement fragile.`),
  refs('owasp-top10', 'anssi-sites-web'),
]);

const top10 = lecon('le-top-10-de-l-owasp', "Le Top 10 de l'OWASP et l'ASVS", 13, [
  texte(`
L'**OWASP** (*Open Worldwide Application Security Project*) est une fondation à but non lucratif qui publie gratuitement guides, outils et fiches de bonnes pratiques sur la sécurité des applications. Deux de ses documents servent de langage commun aux développeurs, aux testeurs et aux auditeurs.

### Le Top 10 : les risques les plus courants

Le **[[Top 10 de l'OWASP]]** classe, à partir des données de nombreuses entreprises et d'une enquête auprès des professionnels, les dix catégories de risques les plus répandues dans les applications web. Il est révisé tous les trois à quatre ans. L'édition 2025 :

| Rang | Catégorie | En une phrase |
|---|---|---|
| A01 | Contrôle d'accès défaillant | Un utilisateur lit ou modifie ce qui ne lui appartient pas |
| A02 | Mauvaise configuration de sécurité | Options par défaut, messages d'erreur bavards, en-têtes absents |
| A03 | Défaillances de la chaîne d'approvisionnement logicielle | Dépendances vulnérables ou piégées, outils de construction compromis |
| A04 | Défaillances cryptographiques | Données non chiffrées, algorithmes faibles, clés mal gérées |
| A05 | Injection | Des données deviennent des commandes (SQL, système, HTML) |
| A06 | Conception non sécurisée | Une faille dans la logique même, qu'aucun code parfait ne corrige |
| A07 | Défaillances de l'authentification | Mots de passe faibles acceptés, sessions mal gérées |
| A08 | Défaillances d'intégrité du logiciel ou des données | Mise à jour non vérifiée, données sérialisées acceptées telles quelles |
| A09 | Défaillances de la journalisation et de l'alerte | Une attaque passe sans laisser de trace ni déclencher d'alerte |
| A10 | Mauvaise gestion des conditions exceptionnelles | Une erreur mal traitée ouvre l'accès ou révèle des informations |

Le contrôle d'accès défaillant est en tête depuis 2021 : c'est la faille la plus fréquente dans les applications testées. Les falsifications de requêtes côté serveur (SSRF, module 4), catégorie à part en 2021, y sont rattachées en 2025.

### Le Top 10 n'est pas une norme

C'est un document de **sensibilisation** : il dit où regarder d'abord, pas comment vérifier qu'une application est sûre. Une application « conforme au Top 10 » ne veut rien dire.

Pour **exiger** et **vérifier**, l'OWASP publie l'**[[ASVS]]** (*Application Security Verification Standard*) : plusieurs centaines d'exigences vérifiables, rangées par thème (authentification, sessions, contrôle d'accès, validation, cryptographie, journalisation…) et par **niveau** :

- **niveau 1** : le minimum pour toute application, vérifiable en grande partie de l'extérieur ;
- **niveau 2** : le niveau recommandé pour la plupart des applications qui traitent des données personnelles ou des transactions ;
- **niveau 3** : les applications les plus critiques (santé, finance, infrastructures).

Pour le portail des destinataires, Nadia Benali, la RSSI, retient le niveau 2 : il traite des noms, des adresses et des numéros de téléphone, et permet de changer une adresse de livraison.

Pour les API, l'OWASP publie aussi un **Top 10 de la sécurité des API**, dont le premier risque est l'accès à des objets qui appartiennent à d'autres (module 3).`),
  approfondir("Pourquoi les classements changent d'une édition à l'autre", `
Le Top 10 combine des données (combien d'applications testées présentaient chaque faiblesse) et l'avis des praticiens, pour les risques encore mal mesurés. Les catégories sont des regroupements de faiblesses référencées dans la liste **CWE** (*Common Weakness Enumeration*) ; d'une édition à l'autre, certaines fusionnent, d'autres apparaissent. Les intitulés français de ce tableau sont des traductions de travail : en cas de doute, c'est la version anglaise publiée par l'OWASP qui fait foi.`, ['owasp-top10']),
  encadre('a_retenir', 'À retenir', `
- Le Top 10 de l'OWASP dit où regarder d'abord ; le contrôle d'accès défaillant est en tête.
- Ce n'est pas une norme : pour exiger et vérifier, on utilise l'ASVS et ses trois niveaux.
- Niveau 2 de l'ASVS pour la plupart des applications qui traitent des données personnelles.
- Un Top 10 spécifique existe pour les API.`),
  refs('owasp-top10', 'owasp-asvs', 'owasp-api-top10'),
]);

const principes = lecon('les-principes', 'Les principes qui évitent la plupart des failles', 9, [
  texte(`
Les failles changent de nom ; les principes qui les évitent sont peu nombreux.

| Principe | Ce que cela veut dire dans le code |
|---|---|
| **Valider en entrée** | Vérifier type, longueur, format et plage de chaque donnée reçue, côté serveur, de préférence par une **liste d'autorisation** (ce qui est permis) plutôt qu'une liste d'interdits |
| **Encoder en sortie** | Au moment d'insérer une donnée dans du HTML, du SQL, une commande ou une URL, utiliser le mécanisme prévu pour ce contexte, qui l'empêche de devenir du code |
| **Refuser par défaut** | Une route sans règle d'accès est fermée ; une erreur pendant une vérification aboutit à un refus |
| **Moindre privilège** | Le compte de base de données du portail ne peut pas supprimer de table ; le processus ne tourne pas en administrateur |
| **Défense en profondeur** | Plusieurs barrières indépendantes : requêtes paramétrées **et** compte de base limité **et** surveillance |
| **Ne rien inventer** | Utiliser les mécanismes du cadriciel (sessions, protection CSRF, échappement des gabarits) plutôt qu'une version maison |
| **Échouer proprement** | Un message d'erreur générique pour l'utilisateur, le détail dans les journaux, jamais l'inverse |

Valider en entrée ne suffit pas à lui seul : un nom de famille comme O'Brien est une entrée parfaitement valide, et elle cassera pourtant une requête SQL construite par concaténation. C'est l'**[[encodage en sortie]]**, adapté au contexte, qui règle le problème ; la validation réduit la surface en amont.`),
  encadre('cas', 'Chez Logivia', `
Léa ajoute à la revue de code du portail une question par principe. Hugo Perrin, l'apprenti, qui écrit sa première route d'API, découvre qu'elle n'est pas acceptée tant qu'elle n'a pas de règle d'accès explicite : le cadriciel du portail refuse par défaut.`),
  encadre('a_retenir', 'À retenir', `
- Valider en entrée (liste d'autorisation), encoder en sortie (selon le contexte).
- Refuser par défaut, moindre privilège, défense en profondeur.
- Utiliser les protections du cadriciel plutôt qu'une version maison.
- Erreur générique pour l'utilisateur, détail dans les journaux.`),
  refs('owasp-asvs'),
]);

const relier = association('relier-faille-et-categorie', 'Relier chaque constat à sa catégorie', 5,
  "Voici cinq constats faits sur le portail. Associez chacun à la catégorie du Top 10 de l'OWASP dont il relève.", [
    ["En changeant le numéro dans l'adresse /api/colis/48213, on lit le colis d'un autre destinataire", "Contrôle d'accès défaillant"],
    ["Le numéro de suivi saisi est collé dans une requête SQL", 'Injection'],
    ["La page d'erreur affiche la pile d'appels et la version du cadriciel", 'Mauvaise configuration de sécurité'],
    ["Une bibliothèque de lecture XML a une vulnérabilité critique connue depuis six mois", "Défaillances de la chaîne d'approvisionnement logicielle"],
    ["Dix mille tentatives de connexion en une nuit n'ont déclenché aucune alerte", "Défaillances de la journalisation et de l'alerte"],
  ], "Le classement aide à parler le même langage que les testeurs et les auditeurs ; chaque constat se corrige ensuite avec les pratiques des modules suivants.");

const revision = fiches('fiches-w1', [
  ['Frontière de confiance', 'Entre le navigateur (non fiable) et le serveur (qui décide).'],
  ['Surface d\'attaque', "Tous les points par lesquels on peut envoyer des données à l'application."],
  ["Top 10 de l'OWASP", 'Les dix catégories de risques les plus courantes ; sensibilisation, pas norme.'],
  ['A01 en 2025', "Contrôle d'accès défaillant, en tête depuis 2021."],
  ['ASVS', 'Exigences vérifiables en trois niveaux ; le niveau 2 pour la plupart des applications.'],
  ['Valider en entrée', 'Type, longueur, format, plage ; par liste d\'autorisation.'],
  ['Encoder en sortie', 'Le mécanisme propre à chaque contexte : HTML, SQL, commande, URL.'],
  ['Refuser par défaut', 'Sans règle explicite, pas d\'accès ; une erreur aboutit à un refus.'],
]);

const qz = quiz('quiz-w1', 'Quiz du module 1', 8, [
  q('q1', "Le bouton « Supprimer » est masqué pour les comptes destinataires. Est-ce une protection ?", [
    ['Non : la requête de suppression peut être envoyée sans le bouton ; le serveur doit vérifier le droit', true], ['Oui, si le bouton est vraiment absent de la page', false], ['Oui, si le JavaScript est minifié', false], ['Oui, avec HTTPS', false],
  ], "L'interface ne protège rien ; seul le serveur décide."),
  qm('q2', "Qu'est-ce qu'un attaquant peut modifier dans une requête ? (plusieurs réponses)", [
    ['Les champs cachés et grisés des formulaires', true], ['Les cookies', true], ['Les en-têtes comme Referer ou User-Agent', true], ['Le type annoncé d\'un fichier envoyé', true],
  ], 'Tout ce qui part du client est sous son contrôle.'),
  q('q3', "Quelle catégorie est en tête du Top 10 de l'OWASP depuis 2021 ?", [
    ["Le contrôle d'accès défaillant", true], ["L'injection", false], ['Les défaillances cryptographiques', false], ['La mauvaise configuration', false],
  ], "C'est la faille la plus fréquente dans les applications testées."),
  vf('q4', "Une application « conforme au Top 10 de l'OWASP » est une application vérifiée.", false, "Le Top 10 est un document de sensibilisation ; pour vérifier, on utilise l'ASVS.", ['owasp-top10']),
  q('q5', "Quel niveau de l'ASVS convient à un portail qui traite des noms, des adresses et des téléphones ?", [
    ['Le niveau 2', true], ['Le niveau 1, qui suffit pour tout le monde', false], ['Le niveau 3', false], ["L'ASVS ne s'applique pas aux portails", false],
  ], 'Le niveau 2 est recommandé pour la plupart des applications qui traitent des données personnelles.', ['owasp-asvs']),
  q('q6', "Le nom « O'Brien » est valide, mais casse une requête SQL construite par concaténation. Quel principe règle le problème ?", [
    ["L'encodage en sortie adapté au contexte, ici une requête paramétrée", true], ['Refuser les apostrophes en entrée', false], ['Mettre le nom en majuscules', false], ['Chiffrer le nom', false],
  ], "Refuser l'apostrophe gênerait de vrais clients ; la requête paramétrée traite le nom comme une donnée."),
  vf('q7', "Une route d'API sans règle d'accès devrait être fermée par défaut.", true, "Refuser par défaut : un oubli se traduit par un refus, pas par une ouverture."),
  q('q8', "Quel est le bon traitement d'une erreur inattendue côté serveur ?", [
    ["Un message générique pour l'utilisateur, le détail dans les journaux", true], ["Afficher la pile d'appels pour aider l'utilisateur", false], ['Ne rien journaliser pour ne pas encombrer', false], ["Continuer comme si la vérification avait réussi", false],
  ], "Échouer proprement, et fermé."),
  q('q9', "Que publie l'OWASP pour les API ?", [
    ['Un Top 10 de la sécurité des API', true], ['Rien, le Top 10 web suffit', false], ['Une certification obligatoire', false], ['Une liste de fournisseurs agréés', false],
  ], "Son premier risque : l'accès aux objets des autres.", ['owasp-api-top10']),
  qm('q10', 'Lesquelles agrandissent la surface d\'attaque du portail ? (plusieurs réponses)', [
    ['Une nouvelle route d\'API pour changer d\'adresse', true], ["Une fonction qui va chercher un logo à l'adresse fournie par le client", true], ['Un nouveau type de fichier accepté en pièce jointe', true], ['La suppression d\'une page inutilisée', false],
  ], 'Chaque nouveau point d\'entrée doit être contrôlé ; en supprimer un la réduit.'),
]);

export default {
  id: 'w1-comprendre-les-failles',
  titre: 'Comprendre les failles des applications web',
  resume: "L'application vue par l'attaquant : tout ce qui vient du client est modifiable, la frontière de confiance, la surface d'attaque. Le Top 10 de l'OWASP 2025 pour savoir où regarder, l'ASVS pour exiger et vérifier. Les principes qui évitent la plupart des failles.",
  objectifs: [
    'Expliquer pourquoi une vérification dans le navigateur ne protège rien',
    "Citer les principales catégories du Top 10 de l'OWASP et y ranger un constat",
    "Distinguer le Top 10 de l'ASVS et choisir un niveau de l'ASVS",
    'Appliquer les principes de validation, d\'encodage, de refus par défaut et de moindre privilège',
  ],
  activites: [attaquant, top10, principes, relier, revision, qz],
};
