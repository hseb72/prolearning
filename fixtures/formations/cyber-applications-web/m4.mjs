import { lecon, texte, encadre, approfondir, refs, q, qm, vf, quiz, fiches } from '../cyber-fondamentaux/h.mjs';

const ssrf = lecon('la-falsification-cote-serveur', 'Quand le serveur va chercher une adresse (SSRF)', 10, [
  texte(`
Les entreprises clientes de Logivia pourront bientôt personnaliser leur espace du portail en indiquant **l'adresse de leur logo** : le serveur télécharge l'image et la redimensionne. Une fonction anodine, qui fait du serveur un **intermédiaire** : il envoie des requêtes vers l'adresse qu'on lui donne, **depuis l'intérieur** du réseau.

C'est la **[[SSRF]]** (*server-side request forgery*). En donnant une autre adresse qu'une image, un attaquant fait atteindre au serveur ce que lui ne peut pas atteindre :

- **les services internes** : \`http://wms.logivia.example/admin\`, l'outil de gestion de l'entrepôt, qui n'est pas exposé sur Internet et ne demande pas de mot de passe aux machines du réseau interne ;
- **le service de métadonnées** d'un fournisseur de cloud, \`http://169.254.169.254/\`, qui donne à la machine ses identifiants temporaires : les récupérer, c'est agir dans le compte cloud avec les droits du serveur ;
- **les ports** des machines internes, pour cartographier le réseau à partir des temps de réponse.

La même faille se cache dans d'autres fonctions : les **webhooks** (« prévenez-moi à cette adresse »), l'aperçu d'un lien, l'import d'un fichier par son adresse, la génération d'un PDF à partir d'une page HTML qui charge ses images, ou un fichier XML qui référence une entité externe (XXE).

### Les défenses

1. **Ne pas aller chercher** quand on peut l'éviter : le client **envoie** son logo au lieu de donner une adresse.
2. Sinon, une **liste d'autorisation** de domaines ou d'adresses, quand elle est possible (les webhooks d'un partenaire connu).
3. Sinon, **résoudre le nom, puis vérifier l'adresse obtenue** : refuser les adresses privées (10.0.0.0/8, 172.16.0.0/12, 192.168.0.0/16), locales (127.0.0.0/8, ::1), de liaison locale (169.254.0.0/16) ; puis se connecter **à cette adresse vérifiée**, pas au nom (sinon le DNS peut répondre autre chose entre la vérification et la connexion).
4. **Ne pas suivre les redirections**, ou revérifier chaque destination : une adresse externe autorisée peut rediriger vers l'intérieur.
5. N'accepter que \`https:\` (ni \`file:\`, ni \`gopher:\`, ni \`ftp:\`), limiter la taille et la durée, vérifier que la réponse est bien une image, et ne jamais renvoyer la réponse brute ou le message d'erreur à l'utilisateur.
6. En défense en profondeur, côté réseau : le serveur qui télécharge n'a **pas d'accès sortant** vers le réseau interne, et le service de métadonnées exige un jeton de session (IMDSv2 chez AWS, par exemple).

Un filtre sur le **texte** de l'adresse (refuser « 127.0.0.1 » ou « localhost ») se contourne : \`http://2130706433/\`, \`http://0x7f.1/\` ou un nom de domaine qui pointe vers 127.0.0.1 désignent la même machine. C'est l'**adresse résolue** qu'il faut vérifier.`),
  encadre('a_retenir', 'À retenir', `
- SSRF : le serveur envoie une requête vers l'adresse fournie, depuis l'intérieur du réseau.
- Cibles : services internes, métadonnées du cloud, cartographie du réseau.
- Éviter d'aller chercher ; sinon liste d'autorisation ; sinon vérifier l'adresse résolue et s'y connecter.
- Pas de redirection suivie, https seulement, pas d'accès sortant vers l'intérieur.`),
  refs('owasp-ssrf'),
]);

const dependances = lecon('les-dependances', 'Dépendances et chaîne d\'approvisionnement', 12, [
  texte(`
Le code écrit par Léa représente moins d'un dixième de ce qui tourne dans le portail : le reste, ce sont les **dépendances**, et les dépendances de ces dépendances, plus d'un millier de paquets en tout. Chacune peut avoir une vulnérabilité, être abandonnée, ou être **piégée**.

### Connaître ce qu'on utilise

- Un **fichier de verrouillage** (\`package-lock.json\`, \`poetry.lock\`, \`go.sum\`) fige la version exacte et l'empreinte de chaque paquet : la construction est reproductible, et un paquet modifié après coup est refusé.
- Un **[[SBOM]]** (*Software Bill of Materials*, nomenclature logicielle) liste tous les composants d'une version livrée, dans un format standard (CycloneDX, SPDX). Le jour où une faille est annoncée, on sait en quelques minutes **quelles applications** sont concernées. Le règlement européen sur la cyberrésilience (CRA) l'exige des fabricants de produits numériques.

### Surveiller les vulnérabilités

L'**[[analyse de composition logicielle]]** (SCA) compare les dépendances aux bases de vulnérabilités publiques : \`npm audit\`, OWASP Dependency-Check, Trivy, les alertes des forges (Dependabot, Renovate). Elle produit vite des dizaines d'alertes ; les traiter toutes au même rang, c'est n'en traiter aucune. Pour trier :

1. **Exploitée activement ?** Le catalogue KEV de la CISA et les alertes du CERT-FR listent les vulnérabilités exploitées : elles passent devant tout.
2. **Atteignable ?** Le code vulnérable est-il appelé, et par une entrée qu'un attaquant contrôle ? Une faille dans un outil de test qui ne tourne que dans l'intégration continue n'expose pas le portail.
3. **Gravité** (score CVSS) et **exposition** de l'application (Internet ou réseau interne).
4. **Correctif disponible ?** Sinon : contournement, désactivation de la fonction, ou remplacement du paquet.

### Les pièges de la chaîne d'approvisionnement

- **Typosquattage** : un paquet malveillant porte un nom presque identique à un paquet connu (\`expresss\`, \`lodahs\`). Une faute de frappe dans un fichier de dépendances suffit.
- **Confusion de dépendances** : un paquet public porte le même nom qu'un paquet interne, avec un numéro de version plus élevé, et l'outil de construction le préfère.
- **Mainteneur compromis** : un paquet légitime reçoit une version piégée (vol du compte du mainteneur, reprise d'un paquet abandonné).
- **Scripts d'installation** : un paquet exécute du code dès son installation, sur le poste du développeur et dans l'intégration continue, là où sont les secrets.

Les parades : vérifier tout nouveau paquet (popularité, mainteneurs, activité), le fichier de verrouillage toujours versionné et utilisé (\`npm ci\`), un dépôt de paquets interne qui fait office de mandataire, les noms internes réservés sous un espace de noms, les scripts d'installation désactivés quand c'est possible, et des mises à jour **régulières** plutôt qu'un rattrapage tous les deux ans.`),
  approfondir('Log4Shell, ou pourquoi on veut un SBOM', `
En décembre 2021, une vulnérabilité de la bibliothèque de journalisation Java Log4j permettait d'exécuter du code à distance en faisant simplement **journaliser** une chaîne choisie (un en-tête \`User-Agent\`, un pseudonyme dans un jeu). Elle était présente dans des milliers de produits, souvent comme dépendance d'une dépendance. Les organisations qui avaient une nomenclature de leurs logiciels ont su en quelques heures où chercher ; les autres ont passé des semaines à inventorier. L'exploitation massive a commencé dans les jours qui ont suivi l'annonce.`, ['cisa-kev']),
  encadre('a_retenir', 'À retenir', `
- Les dépendances sont l'essentiel du code : fichier de verrouillage, SBOM.
- Trier les alertes : exploitée activement, atteignable, gravité et exposition, correctif.
- Typosquattage, confusion de dépendances, mainteneur compromis, scripts d'installation.
- Vérifier les nouveaux paquets, mettre à jour régulièrement.`),
  refs('owasp-dependances', 'cyclonedx', 'cisa-kev'),
]);

const configuration = lecon('configuration-et-en-tetes', 'Configuration et en-têtes de sécurité', 11, [
  texte(`
La catégorie « mauvaise configuration » est deuxième du Top 10 2025 : rien à voir avec le code, tout avec ce qu'on a laissé par défaut.

### Les erreurs de configuration fréquentes

- **Messages d'erreur détaillés** en production : pile d'appels, requête SQL, version du cadriciel.
- **Bannières** qui annoncent les versions : \`Server: nginx/1.18.0\`, \`X-Powered-By: Express\`. Les masquer ne corrige rien, mais n'aide pas l'attaquant à choisir ses failles.
- **Fichiers exposés** : le dossier \`.git\` publié avec le site (tout le code, et son historique, se télécharge), des sauvegardes (\`.bak\`, \`.zip\`), un \`.env\`.
- **Consoles et routes de diagnostic** ouvertes : console d'administration du cadriciel, page de statut, documentation interactive de l'API en production.
- **Comptes et mots de passe par défaut**, fonctions d'exemple laissées en place.
- **Listage des répertoires** activé sur le serveur web.

### Les en-têtes de sécurité

| En-tête | Rôle | Valeur courante |
|---|---|---|
| \`Content-Security-Policy\` | Sources de scripts, de styles, d'images admises ; défense en profondeur contre le XSS | \`default-src 'self'; frame-ancestors 'none'\` et plus |
| \`Strict-Transport-Security\` | HTTPS imposé (formation « Cryptographie appliquée ») | \`max-age=63072000\` |
| \`X-Content-Type-Options\` | Le navigateur respecte le type annoncé, ne le devine pas | \`nosniff\` |
| \`frame-ancestors\` (dans la CSP) ou \`X-Frame-Options\` | Interdit d'afficher le site dans un cadre d'un autre site (*clickjacking*) | \`'none'\` ou \`DENY\` |
| \`Referrer-Policy\` | Limite ce que l'adresse précédente révèle au site suivant | \`strict-origin-when-cross-origin\` |
| \`Cache-Control\` sur les pages privées | Pas de copie d'une page de compte dans un cache partagé | \`no-store\` |

### CORS : une ouverture, pas une protection

Par défaut, un script d'un autre site **ne peut pas lire** les réponses du portail (politique de même origine). Le **[[CORS]]** (*Cross-Origin Resource Sharing*) permet au serveur d'**ouvrir** cette lecture à des sites désignés. L'erreur classique : renvoyer dans \`Access-Control-Allow-Origin\` **l'origine reçue, quelle qu'elle soit**, avec \`Access-Control-Allow-Credentials: true\`. N'importe quel site visité par un destinataire connecté peut alors lire ses données sur le portail. La bonne configuration : une **liste fixe** d'origines autorisées, et pas de CORS du tout quand le front et l'API ont la même origine.`),
  encadre('cas', 'Chez Logivia', `
Le front du portail et son API partagent le même domaine : aucun CORS n'est nécessaire. Pourtant, une ligne ajoutée pendant un essai avec une application mobile l'a ouvert à toutes les origines, et personne ne l'a retirée. Vous la retrouverez dans le travail pratique.`),
  encadre('a_retenir', 'À retenir', `
- Pas d'erreurs détaillées, de bannières bavardes, de .git ni de consoles exposés en production.
- En-têtes : CSP, HSTS, nosniff, frame-ancestors, Referrer-Policy, no-store sur les pages privées.
- CORS ouvre la lecture à d'autres sites : liste fixe d'origines, jamais l'origine reçue avec les cookies.`),
  refs('owasp-entetes', 'anssi-sites-web'),
]);

const packageJson = `{
  "name": "portail-logivia",
  "version": "2.4.0",
  "private": true,
  "scripts": {
    "start": "node server.js",
    "test": "outil-tests-e2e run"
  },
  "dependencies": {
    "express": "^4.21.2",
    "expresss": "^4.18.2",
    "express-session": "^1.18.1",
    "analyseur-xml": "^2.3.1",
    "redim-images": "1.8.0",
    "format-dates": "1.2.0",
    "pg": "^8.13.1"
  },
  "devDependencies": {
    "outil-tests-e2e": "4.1.0"
  }
}
`;

const audit = `{
  "outil": "analyse de composition logicielle (sortie simplifiee)",
  "projet": "portail-logivia 2.4.0",
  "date": "2026-12-10",
  "remarque": "Paquets et avis fictifs, crees pour la formation.",
  "alertes": [
    {
      "paquet": "outil-tests-e2e",
      "version": "4.1.0",
      "type": "devDependency",
      "avis": "AVIS-2026-0388",
      "gravite": "critique",
      "cvss": 9.8,
      "description": "Execution de code a distance via le serveur de rapport de tests, s'il est expose sur le reseau",
      "corrigeEn": "4.1.3",
      "exploitationConnue": false
    },
    {
      "paquet": "analyseur-xml",
      "version": "2.3.1",
      "type": "dependency",
      "avis": "AVIS-2026-0412",
      "gravite": "elevee",
      "cvss": 8.6,
      "description": "Entites externes XML (XXE) : lecture de fichiers locaux et requetes vers des adresses internes",
      "corrigeEn": "2.3.4",
      "exploitationConnue": true,
      "utilisation": "Import des bordereaux XML envoyes par les partenaires transporteurs"
    },
    {
      "paquet": "redim-images",
      "version": "1.8.0",
      "type": "dependency",
      "avis": "AVIS-2026-0251",
      "gravite": "elevee",
      "cvss": 7.5,
      "description": "Deni de service par une image TIFF malformee",
      "corrigeEn": "1.8.2",
      "exploitationConnue": false,
      "utilisation": "Photos de preuve de livraison ; le portail n'accepte que JPEG et PNG, verifies avant l'appel"
    },
    {
      "paquet": "format-dates",
      "version": "1.2.0",
      "type": "dependency",
      "avis": "AVIS-2025-1190",
      "gravite": "moyenne",
      "cvss": 5.3,
      "description": "Pollution de prototype par un format de date construit",
      "corrigeEn": null,
      "exploitationConnue": false,
      "remarque": "Derniere version publiee en 2021 ; depot archive par son auteur"
    }
  ]
}
`;

const entetes = `$ curl -sI https://preprod.portail.logivia.example/
HTTP/2 200
server: nginx/1.18.0
x-powered-by: Express
content-type: text/html; charset=utf-8
strict-transport-security: max-age=63072000
set-cookie: __Host-sid=Vb3…; Path=/; Secure; HttpOnly; SameSite=Lax

$ curl -sI -H "Origin: https://site-quelconque.example" https://preprod.portail.logivia.example/api/compte
HTTP/2 200
access-control-allow-origin: https://site-quelconque.example
access-control-allow-credentials: true
content-type: application/json; charset=utf-8

$ curl -s https://preprod.portail.logivia.example/.git/HEAD
ref: refs/heads/main

$ curl -s https://preprod.portail.logivia.example/suivi?numero=%00
<h1>Error</h1><pre>TypeError: Cannot read properties of undefined (reading 'statut')
    at /srv/portail/routes/suivi.js:14:27
    at Layer.handle [as handle_request] (/srv/portail/node_modules/express/lib/router/layer.js:95:5)</pre>
`;

const tp = {
  id: 'tp-auditer-dependances-et-configuration',
  type: 'pratique',
  titre: 'TP : trier les alertes de dépendances et auditer la configuration',
  dureeEstimeeMinutes: 18,
  objectif: "À la fin de ce TP, vous saurez **trier les alertes** d'une analyse de composition logicielle selon l'exploitation, l'atteignabilité et la gravité, **repérer un paquet suspect** dans un fichier de dépendances, et **auditer la configuration** HTTP d'une application à partir de quelques requêtes.",
  environnement: "- Un éditeur de texte.\n- `portail/package.json` : les dépendances du portail.\n- `analyse-dependances.json` : le résultat de l'analyse de composition logicielle. Les paquets et les avis sont **fictifs**.\n- `requetes-curl.txt` : quatre requêtes envoyées par Léa à la préproduction, et leurs réponses.\n- Le serveur de rapport de `outil-tests-e2e` ne tourne que dans l'intégration continue, sur un réseau isolé.",
  fichiers: [
    { nom: 'portail/package.json', langage: 'json', description: 'Les dépendances du portail.', contenu: packageJson },
    { nom: 'analyse-dependances.json', langage: 'json', description: "Le résultat de l'analyse de composition logicielle.", contenu: audit },
    { nom: 'requetes-curl.txt', langage: 'texte', description: 'Les requêtes envoyées à la préproduction et leurs réponses.', contenu: entetes },
  ],
  etapes: [
    {
      titre: 'Trier les alertes',
      markdown: "Classez les quatre alertes dans l'ordre où vous les traiteriez, en vous demandant pour chacune : est-elle exploitée activement ? Le code vulnérable est-il atteignable par un attaquant ? Un correctif existe-t-il ?",
      resultat: "D'abord `analyseur-xml` (exploitée activement, atteignable par les fichiers des partenaires, correctif disponible : à mettre à jour aujourd'hui), malgré son score inférieur à celui de `outil-tests-e2e`. Puis `format-dates` (pas de correctif, paquet abandonné : à remplacer, sans urgence extrême). Puis `redim-images` (TIFF refusé avant l'appel : peu atteignable, mise à jour dans le cycle normal) et `outil-tests-e2e` (critique mais limité à l'intégration continue isolée : mise à jour dans le cycle normal).",
    },
    {
      titre: 'Inspecter les dépendances',
      markdown: "Relisez `package.json` comme le ferait un relecteur : un paquet vous semble-t-il suspect ? Qu'est-ce qui manque au dépôt pour que la construction soit reproductible ?",
      resultat: "`expresss` (trois s) ressemble à un **typosquattage** d'`express` : personne ne l'appelle dans le code, il faut le retirer, vérifier ce que ses scripts d'installation ont pu faire sur les postes et dans l'intégration continue, et changer les secrets qui s'y trouvaient. Il manque aussi un fichier de verrouillage versionné (`package-lock.json`) utilisé avec `npm ci`.",
    },
    {
      titre: 'Auditer la configuration',
      markdown: "Lisez les quatre réponses de `requetes-curl.txt`. Listez ce qui est **en trop** et ce qui **manque**.",
      resultat: "En trop : les versions dans `server` et `x-powered-by` ; CORS qui renvoie n'importe quelle origine **avec** les cookies (n'importe quel site lit le compte d'un destinataire connecté) ; le dossier `.git` publié ; la pile d'appels affichée. Manquent : `Content-Security-Policy` (avec `frame-ancestors`), `X-Content-Type-Options: nosniff`, `Referrer-Policy`, et `Cache-Control: no-store` sur `/api/compte`. Le cookie et HSTS sont corrects.",
    },
    {
      titre: 'Écrire le plan',
      markdown: "Rédigez un plan court, par ordre de priorité, avec pour chaque point l'action et le responsable (Léa pour le code, Julien Roche pour le serveur web).",
      resultat: "Une liste d'une dizaine d'actions, qui commence par `analyseur-xml`, `expresss`, CORS et `.git`.",
    },
  ],
  verification: [
    { id: 'v1', texte: "J'ai placé analyseur-xml en premier, parce qu'elle est exploitée et atteignable, malgré un score plus faible" },
    { id: 'v2', texte: "J'ai repéré le paquet expresss et prévu de vérifier ce qu'il a pu faire" },
    { id: 'v3', texte: "J'ai repéré la configuration CORS dangereuse et le dossier .git exposé" },
    { id: 'v4', texte: "J'ai listé au moins trois en-têtes manquants" },
    { id: 'v5', texte: "Mon plan prévoit de remplacer format-dates, qui n'a pas de correctif" },
  ],
  solution: {
    titre: 'Le plan de Léa et Julien',
    markdown: "| Priorité | Action | Qui |\n|---|---|---|\n| 1 | Mettre à jour `analyseur-xml` en 2.3.4 **et** désactiver les entités externes dans sa configuration ; chercher dans les journaux d'import des bordereaux des fichiers contenant `<!ENTITY` | Léa |\n| 1 | Retirer `expresss` ; examiner son contenu et ses scripts d'installation ; si du code a été exécuté, traiter comme un incident (postes et intégration continue) et changer les secrets concernés | Léa, Nadia |\n| 1 | CORS : supprimer l'en-tête, le front et l'API ayant la même origine ; sinon liste fixe d'origines | Léa |\n| 1 | Interdire `/.git` et tous les fichiers cachés dans nginx ; ne plus déployer le dossier `.git` ; vérifier qu'aucun secret n'est dans l'historique | Julien |\n| 2 | Gestionnaire d'erreurs : message générique, détail dans les journaux ; `NODE_ENV=production` | Léa |\n| 2 | En-têtes : CSP, `nosniff`, `Referrer-Policy`, `no-store` sur les réponses de compte ; masquer `server_tokens` et `x-powered-by` | Julien, Léa |\n| 2 | Versionner `package-lock.json`, construire avec `npm ci` | Léa |\n| 3 | Remplacer `format-dates` par l'API `Intl` native ou un paquet maintenu | Léa |\n| 3 | Mettre à jour `redim-images` et `outil-tests-e2e` dans le cycle normal | Léa |\n| 3 | Activer les mises à jour automatiques des dépendances (Renovate ou Dependabot) et produire un SBOM à chaque version | Léa |\n\n**Pourquoi le score CVSS ne suffit pas** : 9,8 pour un outil qui ne tourne que dans un réseau isolé pèse moins que 8,6 pour une faille exploitée, atteignable par des fichiers venus de l'extérieur. Le score mesure la gravité d'une faille dans l'absolu, pas le risque pour **votre** application.",
  },
  nettoyage: "Rien à remettre en état : les fichiers, les paquets et les avis sont fictifs.",
  references: ['owasp-dependances', 'owasp-entetes'],
};

const scenario = {
  id: 'logivia-alerte-du-vendredi',
  type: 'scenario',
  titre: "Logivia : l'alerte du vendredi soir",
  dureeEstimeeMinutes: 6,
  contexte: "Vendredi, 17 h 10. Le CERT-FR publie une alerte : une vulnérabilité critique dans le cadriciel web utilisé par de nombreuses applications Node.js permet d'exécuter du code à distance. Elle est exploitée activement depuis ce matin. Le portail de Logivia est en production pour les entreprises clientes ; vous êtes de permanence avec Léa.",
  debut: 'n1',
  noeuds: {
    n1: {
      texte: 'Par quoi commencez-vous ?',
      choix: [
        { texte: "Chercher dans les SBOM de toutes les applications lesquelles utilisent ce cadriciel, et dans quelle version", points: 2, retour: "En dix minutes, vous savez que le portail et un outil interne sont concernés, et en quelles versions. Sans inventaire, la soirée commencerait par une chasse dans les dépôts.", suivant: 'n2' },
        { texte: "Attendre lundi : l'équipe sera au complet", points: 0, retour: "Une faille exploitée activement sur une application exposée à Internet ne passe pas le week-end. Les robots balaient Internet dès les premières heures.", suivant: 'n2' },
        { texte: "Mettre à jour tout de suite toutes les dépendances de toutes les applications", points: 0, retour: "Une mise à jour massive, sans savoir qui est concerné, un vendredi soir : le meilleur moyen de casser la production sans être sûr d'avoir corrigé.", suivant: 'n2' },
      ],
    },
    n2: {
      texte: "Le correctif existe, mais les tests du portail prennent une demi-journée. Que faites-vous ce soir ?",
      choix: [
        { texte: "Appliquer une mesure de contournement (règle sur le pare-feu applicatif ou désactivation de la fonction concernée), et préparer la mise à jour pour demain matin", points: 2, retour: "Le risque baisse tout de suite, et la vraie correction se fait proprement. Il faut tout de même vérifier que la règle bloque bien l'attaque publiée.", suivant: 'n3' },
        { texte: "Déployer le correctif sans tester", points: 1, retour: "Défendable face à une faille exploitée, si le correctif est petit et qu'on sait revenir en arrière vite ; mais une mesure de contournement aurait permis de tester.", suivant: 'n3' },
        { texte: "Couper le portail jusqu'à lundi", points: 1, retour: "Sûr, mais coûteux pour les clients. C'est une option à soumettre à la direction si aucun contournement n'existe, pas un premier réflexe.", suivant: 'n3' },
      ],
    },
    n3: {
      texte: "Samedi midi, le portail est corrigé. Est-ce terminé ?",
      choix: [
        { texte: "Oui, la faille est corrigée", points: 0, retour: "La faille était exploitée depuis vendredi matin : il reste à savoir si le portail a été touché avant la correction.", suivant: 'fin' },
        { texte: "Chercher des traces d'exploitation dans les journaux depuis vendredi matin, à partir des indicateurs publiés, et prévenir Nadia de ce qu'on trouve", points: 2, retour: "Corriger ferme la porte ; il faut encore vérifier que personne n'est entré. La formation « Détection et supervision » y revient.", suivant: 'fin' },
        { texte: "Supprimer les journaux de la semaine pour libérer de la place", points: 0, retour: "Ce sont justement les preuves dont on a besoin.", suivant: 'fin' },
      ],
    },
  },
  paliers: [
    { minPoints: 6, etoiles: 3, message: "Excellent : inventaire, contournement, correction, et recherche de traces." },
    { minPoints: 3, etoiles: 2, message: 'Bonne base. Relisez la leçon sur les dépendances, en particulier le tri des alertes.' },
    { minPoints: 0, etoiles: 1, message: 'Relisez les leçons du module, puis rejouez.' },
  ],
};

const revision = fiches('fiches-w4', [
  ['SSRF', 'Le serveur va chercher une adresse fournie, depuis l\'intérieur : services internes, métadonnées du cloud.'],
  ['Contre la SSRF', "Éviter ; sinon liste d'autorisation ; sinon vérifier l'adresse résolue, sans redirection."],
  ['SBOM', 'La liste de tous les composants d\'une version : savoir en minutes qui est concerné.'],
  ['Trier les alertes', 'Exploitée activement, atteignable, gravité et exposition, correctif disponible.'],
  ['Typosquattage', 'Un paquet malveillant au nom presque identique à un paquet connu.'],
  ['Fichier de verrouillage', 'Versions et empreintes figées ; npm ci.'],
  ['En-têtes de sécurité', 'CSP, HSTS, nosniff, frame-ancestors, Referrer-Policy, no-store.'],
  ['CORS', "Ouvre la lecture à d'autres sites : liste fixe, jamais l'origine reçue avec les cookies."],
]);

const qz = quiz('quiz-w4', 'Quiz du module 4', 8, [
  q('q1', "Le portail télécharge le logo à l'adresse fournie par le client. Quelle adresse un attaquant essaiera-t-il ?", [
    ['http://169.254.169.254/, le service de métadonnées du cloud', true], ['https://www.logivia.example/logo.png', false], ["Une image très lourde, pour voir", false], ["Aucune, c'est sans risque", false],
  ], "Il y trouverait les identifiants temporaires du serveur.", ['owasp-ssrf']),
  q('q2', "Pourquoi filtrer le texte « 127.0.0.1 » dans l'adresse ne suffit-il pas contre la SSRF ?", [
    ['Il existe de nombreuses écritures de la même adresse, et des noms de domaine qui y mènent', true], ['Parce que 127.0.0.1 est inoffensive', false], ['Parce que le filtre ralentit le serveur', false], ['Il suffit, si on filtre aussi « localhost »', false],
  ], "C'est l'adresse résolue qu'il faut vérifier, puis s'y connecter."),
  q('q3', 'Deux alertes : CVSS 9,8 dans un outil de test isolé, CVSS 8,6 exploitée activement et atteignable. Laquelle d\'abord ?', [
    ['La 8,6, exploitée et atteignable', true], ['La 9,8, le score est plus élevé', false], ['Les deux en même temps, lundi', false], ['Aucune, les scores sont trop proches', false],
  ], 'Le score mesure la faille, pas le risque pour votre application.', ['cisa-kev']),
  q('q4', "À quoi sert un SBOM le jour où une faille est annoncée ?", [
    ['À savoir en quelques minutes quelles applications utilisent le composant, en quelle version', true], ['À corriger automatiquement la faille', false], ['À bloquer les attaques', false], ['À rien, il sert aux juristes', false],
  ], 'Log4Shell en a fait la démonstration.', ['cyclonedx']),
  vf('q5', "Le paquet « expresss » à côté d'« express » dans les dépendances est probablement une faute de frappe sans conséquence.", false, "C'est la signature d'un typosquattage : ses scripts d'installation ont pu s'exécuter."),
  qm('q6', "Quelles pratiques réduisent le risque de la chaîne d'approvisionnement ? (plusieurs réponses)", [
    ['Un fichier de verrouillage versionné, et npm ci', true], ['Vérifier un nouveau paquet avant de l\'ajouter', true], ['Des mises à jour régulières', true], ['Ne jamais mettre à jour pour ne rien casser', false],
  ], 'Le rattrapage tous les deux ans finit toujours en urgence.', ['owasp-dependances']),
  q('q7', "Un serveur renvoie Access-Control-Allow-Origin égal à l'origine reçue, avec Allow-Credentials: true. Quel risque ?", [
    ["N'importe quel site visité par un utilisateur connecté peut lire ses données", true], ['Aucun, CORS est une protection', false], ['Le site devient plus lent', false], ['Les cookies ne sont plus envoyés', false],
  ], 'CORS ouvre la lecture ; il faut une liste fixe d\'origines.', ['owasp-entetes']),
  q('q8', 'Quel en-tête empêche d\'afficher le site dans un cadre d\'un autre site ?', [
    ["frame-ancestors dans la CSP (ou X-Frame-Options)", true], ['X-Content-Type-Options', false], ['Referrer-Policy', false], ['Strict-Transport-Security', false],
  ], 'Protection contre le clickjacking.'),
  vf('q9', "Un dossier .git publié avec le site permet de télécharger le code et son historique.", true, 'Avec les secrets qui y auraient été commités.'),
  q('q10', "Une faille exploitée activement est corrigée samedi. Que reste-t-il à faire ?", [
    ["Chercher des traces d'exploitation avant la correction", true], ['Rien', false], ['Supprimer les journaux', false], ['Attendre la prochaine alerte', false],
  ], 'Corriger ferme la porte ; il faut vérifier que personne n\'est entré.'),
]);

export default {
  id: 'w4-serveur-dependances-configuration',
  titre: 'SSRF, dépendances et configuration',
  resume: "Quand le serveur va chercher une adresse : la SSRF et ses défenses. Les dépendances : fichier de verrouillage, SBOM, tri des alertes, typosquattage et autres pièges de la chaîne d'approvisionnement. La configuration : erreurs, bannières, fichiers exposés, en-têtes de sécurité et CORS. TP : trier les alertes de dépendances et auditer la configuration. Une alerte un vendredi soir.",
  objectifs: [
    'Repérer une fonction exposée à la SSRF et choisir ses défenses',
    "Trier des alertes de dépendances selon l'exploitation, l'atteignabilité et la gravité",
    "Reconnaître les pièges de la chaîne d'approvisionnement logicielle",
    'Auditer la configuration HTTP d\'une application et ses en-têtes de sécurité',
  ],
  activites: [ssrf, dependances, configuration, tp, scenario, revision, qz],
};
