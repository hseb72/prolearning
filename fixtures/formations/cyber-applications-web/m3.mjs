import { lecon, texte, encadre, approfondir, refs, q, qm, vf, quiz, fiches } from '../cyber-fondamentaux/h.mjs';

const sessions = lecon('sessions-et-cookies', 'Sessions et cookies', 12, [
  texte(`
HTTP ne garde aucun souvenir d'une requête à l'autre. Après la connexion, l'application remet au navigateur un **identifiant de session**, le plus souvent dans un cookie, qu'il renverra à chaque requête. Pour le serveur, **qui présente cet identifiant est l'utilisateur** : le voler ou l'imposer, c'est prendre sa place, sans mot de passe ni second facteur.

### Un identifiant imprévisible, renouvelé à la connexion

- L'identifiant vient d'un **générateur cryptographique**, avec au moins 128 bits d'aléa ; il ne contient ni identifiant de compte, ni date, ni rien qu'on puisse deviner.
- Il **change à la connexion**, et à chaque changement de privilèges. Sinon, un attaquant qui a fait accepter son propre identifiant à la victime avant qu'elle se connecte (par un lien, un sous-domaine compromis) se retrouve connecté avec elle : c'est la **[[fixation de session]]**.
- Il **expire** : après une période d'inactivité (trente minutes pour le portail), et au bout d'une durée maximale, même active.
- La **déconnexion** détruit la session **sur le serveur**. Effacer le cookie dans le navigateur ne suffit pas : une copie volée resterait valable.

### Les attributs du cookie

\`\`\`http
Set-Cookie: __Host-sid=9Jq…; Path=/; Secure; HttpOnly; SameSite=Lax
\`\`\`

| Attribut | Effet |
|---|---|
| \`Secure\` | Le cookie ne part que sur HTTPS |
| \`HttpOnly\` | Un script de la page ne peut pas le lire : un XSS ne le vole pas |
| \`SameSite=Lax\` ou \`Strict\` | Le cookie n'accompagne pas les requêtes déclenchées par un autre site (voir la leçon sur le CSRF) |
| Préfixe \`__Host-\` | Le navigateur exige \`Secure\`, \`Path=/\` et l'absence de \`Domain\` : un sous-domaine ne peut pas l'écraser |
| Pas de \`Domain\` | Le cookie reste au seul site qui l'a posé, pas à tous les sous-domaines |

### Et les jetons JWT ?

Beaucoup d'API remplacent la session côté serveur par un **jeton signé** (JWT) que le client présente. Les pièges, vus dans la formation « Identités et accès » : vérifier **toujours** la signature avec un algorithme imposé par le serveur (jamais celui annoncé par le jeton, jamais \`none\`), vérifier l'émetteur, l'audience et l'expiration, garder des durées courtes puisqu'un jeton ne se révoque pas facilement. Et dans un navigateur, un jeton rangé dans \`localStorage\` est lisible par n'importe quel script : pour une application web classique, un cookie \`HttpOnly\` reste le meilleur rangement.`),
  encadre('a_retenir', 'À retenir', `
- Qui présente l'identifiant de session est l'utilisateur.
- Aléatoire (128 bits au moins), renouvelé à la connexion, expirant, détruit côté serveur à la déconnexion.
- Cookie Secure, HttpOnly, SameSite, préfixe __Host-, sans Domain.
- JWT : signature vérifiée avec un algorithme imposé, durée courte, pas de localStorage dans un navigateur.`),
  refs('owasp-sessions'),
]);

const csrf = lecon('la-falsification-de-requete', 'La falsification de requête intersite (CSRF)', 9, [
  texte(`
Le navigateur joint les cookies d'un site à **toutes** les requêtes vers ce site, y compris celles qu'une **autre** page déclenche. Un formulaire caché sur un site piégé, envoyé automatiquement, part donc vers le portail **avec la session de la victime** : c'est le **[[CSRF]]** (*cross-site request forgery*).

**Schéma : la victime, connectée au portail, visite un site piégé.**

\`\`\`text

 SITE PIÉGÉ
 formulaire caché :
 POST portail/adresse
 adresse=entrepôt pirate
        │ envoyé tout seul
        ▼
 NAVIGATEUR DE LA VICTIME
 joint le cookie du portail
        │
        ▼
 PORTAIL
 « requête authentifiée »,
 l'adresse est changée
\`\`\`

L'attaquant ne lit pas la réponse : il ne vole pas de données, il fait **agir** la victime. Sur le portail, changer l'adresse de livraison d'un colis de valeur suffit à le détourner.

### Les défenses

1. **[[SameSite]]** : un cookie \`SameSite=Lax\` n'est pas joint aux requêtes \`POST\` venues d'un autre site ; \`Strict\` ne l'est à aucune. Certains navigateurs (Chrome, Edge) appliquent \`Lax\` par défaut à un cookie qui ne dit rien, pas tous : on le pose donc explicitement. Attention : \`Lax\` laisse passer les \`GET\` de navigation, donc **une requête \`GET\` ne doit jamais modifier quoi que ce soit**.
2. **Un jeton anti-CSRF** : une valeur aléatoire liée à la session, placée dans chaque formulaire ou envoyée dans un en-tête, que le site piégé ne peut pas connaître. Les cadriciels le fournissent : il suffit de ne pas le désactiver.
3. **Vérifier l'origine** : refuser une requête qui modifie quelque chose si son en-tête \`Origin\` (ou \`Sec-Fetch-Site\`) indique un autre site.
4. Pour les opérations sensibles (changer d'adresse e-mail ou de mot de passe), **redemander une preuve** : mot de passe actuel ou second facteur.

Une API qui n'accepte que du JSON avec un jeton dans l'en-tête \`Authorization\`, et pas de cookie, n'est pas exposée au CSRF : un site piégé ne peut pas ajouter cet en-tête. Elle l'est de nouveau si elle accepte aussi un formulaire classique, ou si sa configuration CORS est trop permissive (module 4).`),
  encadre('a_retenir', 'À retenir', `
- Le navigateur joint les cookies aux requêtes déclenchées par d'autres sites : la victime agit sans le savoir.
- SameSite=Lax ou Strict, et jamais de modification par une requête GET.
- Jeton anti-CSRF du cadriciel, vérification de l'en-tête Origin.
- Redemander une preuve pour les opérations sensibles.`),
  refs('owasp-csrf'),
]);

const acces = lecon('le-controle-d-acces', "Le contrôle d'accès", 12, [
  texte(`
Le **[[contrôle d'accès]]** décide si **cet** utilisateur peut faire **cette** action sur **cet** objet. C'est la faille la plus fréquente des applications web, et elle ne se voit pas dans l'interface : tout semble normal tant qu'on n'essaie pas l'adresse d'à côté.

### Les formes les plus courantes

| Faille | Exemple sur le portail |
|---|---|
| **Accès direct à l'objet d'un autre** ([[IDOR]]) | \`GET /api/colis/48214\` renvoie le colis d'un autre destinataire, avec son nom, son adresse et son téléphone : le serveur vérifie qu'on est connecté, pas que le colis est le sien |
| **Fonction réservée accessible** | Un destinataire appelle \`/api/admin/exports\` parce que l'adresse figure dans le JavaScript du portail |
| **[[Assignation de masse]]** | \`PUT /api/compte\` avec \`{"telephone": "…", "role": "admin"}\` : le serveur enregistre tous les champs reçus, y compris celui qui n'était pas dans le formulaire |
| **Contrôle dans l'interface seulement** | Le bouton « Annuler la livraison » est masqué pour les colis déjà partis, mais la route l'accepte |
| **Confiance dans un paramètre** | \`?role=agent\` ou un cookie \`admin=false\` que le client peut modifier |

L'OWASP appelle la première **BOLA** (*Broken Object Level Authorization*) dans son Top 10 des API, où elle est en tête : une API expose des identifiants à chaque réponse, et il suffit de les incrémenter.

### Les règles

- **Vérifier à chaque requête, côté serveur**, l'action **et** l'objet : « ce colis appartient-il au compte connecté ? ». Le plus sûr est de l'écrire dans la requête elle-même : \`WHERE id = $1 AND destinataire_id = $2\`.
- **Refuser par défaut** : une route sans règle est fermée.
- **Centraliser** la règle (un intergiciel, une politique par type d'objet) plutôt que de la recopier dans chaque route : on oublie toujours une copie.
- **N'accepter que les champs attendus** : une liste d'autorisation des champs modifiables par l'utilisateur ; le rôle ne se change que par une route d'administration.
- **Ne renvoyer que le nécessaire** : pas de \`SELECT *\` renvoyé tel quel ; un destinataire n'a pas besoin du coût de transport ni de l'identifiant interne du livreur.
- Des identifiants **imprévisibles** (UUID) compliquent l'énumération, mais **ne remplacent pas** la vérification : un identifiant finit toujours par circuler.
- **Tester avec deux comptes** : chaque route, appelée avec le compte A sur un objet du compte B, doit répondre 403 ou 404. Ce test s'automatise.`),
  encadre('cas', 'Chez Logivia', `
Hugo a créé deux comptes de test, Alice et Bruno, sur la préproduction. Avant le test d'intrusion, Léa lui demande de rejouer toutes les routes de l'API du portail avec le compte d'Alice sur les colis de Bruno. Le résultat est dans le travail pratique qui suit.`),
  encadre('a_retenir', 'À retenir', `
- Cet utilisateur, cette action, cet objet : vérifié côté serveur, à chaque requête.
- IDOR (BOLA) : la faille la plus courante ; la règle va dans la requête (AND destinataire_id = …).
- Liste d'autorisation des champs modifiables contre l'assignation de masse.
- Ne renvoyer que le nécessaire ; des UUID ne remplacent pas la vérification.
- Tester chaque route avec deux comptes, et l'automatiser.`),
  refs('owasp-autorisation', 'owasp-api-top10'),
]);

const echanges = `# echanges-http.txt - preproduction du portail, comptes de test d'Alice et de Bruno
# Capture faite par Hugo Perrin le 9 decembre 2026 (extraits, en-tetes raccourcis).
# Les colis 48213 et 48215 sont a Alice ; le colis 48214 est a Bruno.

### 1. Premiere visite, puis connexion d'Alice
GET / HTTP/1.1
Host: preprod.portail.logivia.example

HTTP/1.1 200 OK
Set-Cookie: sid=s7Kq2vXw9LmA4pTzR8nB1cYe; Path=/

POST /connexion HTTP/1.1
Cookie: sid=s7Kq2vXw9LmA4pTzR8nB1cYe
Content-Type: application/x-www-form-urlencoded

email=alice%40exemple.example&mot_de_passe=********

HTTP/1.1 302 Found
Location: /mes-colis

### 2. Alice consulte son colis, puis celui d'a cote
GET /api/colis/48213 HTTP/1.1
Cookie: sid=s7Kq2vXw9LmA4pTzR8nB1cYe

HTTP/1.1 200 OK
{"id":48213,"numero":"LGV48213","destinataire":"Alice Martin","adresse":"4 rue des Lilas, 71000 Macon","telephone":"06 00 00 00 01","statut":"en livraison","cout_transport":7.42,"livreur_id":118}

GET /api/colis/48214 HTTP/1.1
Cookie: sid=s7Kq2vXw9LmA4pTzR8nB1cYe

HTTP/1.1 200 OK
{"id":48214,"numero":"LGV48214","destinataire":"Bruno Petit","adresse":"12 avenue Foch, 69006 Lyon","telephone":"06 00 00 00 02","statut":"en entrepot","cout_transport":9.10,"livreur_id":131}

### 3. Alice tente l'export reserve au service client
GET /api/admin/exports HTTP/1.1
Cookie: sid=s7Kq2vXw9LmA4pTzR8nB1cYe

HTTP/1.1 403 Forbidden

### 4. Alice modifie son telephone, avec un champ en plus
PUT /api/compte HTTP/1.1
Cookie: sid=s7Kq2vXw9LmA4pTzR8nB1cYe
Content-Type: application/json

{"telephone":"06 00 00 00 03","role":"agent"}

HTTP/1.1 200 OK
{"id":2051,"email":"alice@exemple.example","telephone":"06 00 00 00 03","role":"agent"}

### 5. Changement d'adresse de livraison (formulaire du portail)
POST /colis/48215/adresse HTTP/1.1
Cookie: sid=s7Kq2vXw9LmA4pTzR8nB1cYe
Origin: https://preprod.portail.logivia.example
Content-Type: application/x-www-form-urlencoded

adresse=4+rue+des+Lilas%2C+71000+Macon

HTTP/1.1 302 Found
Location: /mes-colis
# Le formulaire ne contient aucun champ cache ; la meme requete envoyee
# avec "Origin: https://site-quelconque.example" recoit aussi 302 Found.

### 6. Deconnexion, puis reutilisation de l'ancien cookie
POST /deconnexion HTTP/1.1
Cookie: sid=s7Kq2vXw9LmA4pTzR8nB1cYe

HTTP/1.1 302 Found
Set-Cookie: sid=; Path=/; Expires=Thu, 01 Jan 1970 00:00:00 GMT
Location: /

GET /api/compte HTTP/1.1
Cookie: sid=s7Kq2vXw9LmA4pTzR8nB1cYe

HTTP/1.1 200 OK
{"id":2051,"email":"alice@exemple.example","telephone":"06 00 00 00 03","role":"agent"}
`;

const code = `// routes/compte.js - portail (Logivia, fictif), extrait
app.get('/api/colis/:id', exigerConnexion, async (req, res) => {
  const { rows } = await db.query('SELECT * FROM colis WHERE id = $1', [req.params.id]);
  if (rows.length === 0) return res.sendStatus(404);
  res.json(rows[0]);
});

app.put('/api/compte', exigerConnexion, async (req, res) => {
  const compte = await Compte.findByPk(req.session.compteId);
  await compte.update(req.body);
  res.json(compte);
});

app.get('/api/admin/exports', exigerConnexion, exigerRole('service-client'), exporterColis);

app.post('/deconnexion', (req, res) => {
  res.clearCookie('sid');
  res.redirect('/');
});
`;

const tp = {
  id: 'tp-tester-le-controle-d-acces',
  type: 'pratique',
  titre: "TP : tester les sessions et le contrôle d'accès avec deux comptes",
  dureeEstimeeMinutes: 20,
  objectif: "À la fin de ce TP, vous saurez **lire des échanges HTTP** pour y repérer les failles de session, de CSRF et de contrôle d'accès, **juger leur gravité**, et proposer pour chacune une **correction** et un **test automatisé** qui empêche son retour.",
  environnement: "- Un éditeur de texte.\n- `echanges-http.txt` : les requêtes et réponses capturées par Hugo sur la préproduction, avec les comptes de test d'Alice et de Bruno.\n- `portail/routes/compte.js` : le code des routes concernées.\n- Les noms, adresses et téléphones sont fictifs.",
  fichiers: [
    { nom: 'echanges-http.txt', langage: 'texte', description: 'Les échanges capturés avec les deux comptes de test.', contenu: echanges },
    { nom: 'portail/routes/compte.js', langage: 'texte', description: 'Les routes du compte et des colis.', contenu: code },
  ],
  etapes: [
    {
      titre: 'Relever les constats',
      markdown: "Lisez les six échanges. Pour chacun, dites ce qui est **normal** et ce qui ne l'est pas. Regardez aussi les attributs des cookies.",
      resultat: "Six constats : le cookie `sid` n'a ni `Secure`, ni `HttpOnly`, ni `SameSite` (échange 1) ; l'identifiant ne change pas à la connexion, donc fixation de session possible (1) ; Alice lit le colis de Bruno, un IDOR (2) ; la réponse contient des champs inutiles au destinataire, `cout_transport` et `livreur_id` (2) ; Alice devient `agent` par assignation de masse (4) ; le changement d'adresse n'a ni jeton anti-CSRF ni vérification de l'origine (5) ; l'ancien cookie reste valable après la déconnexion (6). L'échange 3 est **correct** : la fonction réservée est bien protégée.",
    },
    {
      titre: 'Juger la gravité',
      markdown: "Classez les constats du plus grave au moins grave, en vous demandant : qui peut l'exploiter, avec quel effort, pour quel effet ?",
      resultat: "En tête, l'IDOR (n'importe quel destinataire connecté énumère les numéros et lit les coordonnées de tous : fuite massive de données personnelles) et l'assignation de masse (un destinataire prend le rôle d'agent du service client). Puis le CSRF (détournement d'un colis par un site piégé), la session non détruite et la fixation (prise de session), les attributs du cookie, et enfin les champs en trop.",
    },
    {
      titre: 'Corriger le code',
      markdown: "Dans `compte.js`, proposez la correction de chaque route, et la configuration de session et de cookie.",
      resultat: "Une requête qui filtre sur le propriétaire et une liste de colonnes, une liste d'autorisation des champs modifiables, la destruction de la session à la déconnexion, la régénération à la connexion, les attributs du cookie, et la protection CSRF du cadriciel.",
    },
    {
      titre: 'Écrire les tests',
      markdown: "Décrivez les tests automatisés qui rejoueront ces échanges à chaque version.",
      resultat: "Pour chaque route qui prend un identifiant : le compte A sur un objet du compte B doit recevoir 404. Un `PUT /api/compte` avec `role` ne doit pas le changer. Un `POST` sans jeton ou d'une autre origine doit recevoir 403. Après déconnexion, l'ancien cookie doit recevoir 401. Après connexion, l'identifiant doit avoir changé.",
    },
  ],
  verification: [
    { id: 'v1', texte: "J'ai repéré l'IDOR et l'assignation de masse, et je les ai classés en tête" },
    { id: 'v2', texte: "J'ai repéré la fixation de session, la session non détruite et les attributs manquants du cookie" },
    { id: 'v3', texte: "J'ai repéré l'absence de protection CSRF sur le changement d'adresse" },
    { id: 'v4', texte: "J'ai noté que l'échange 3 est correct" },
    { id: 'v5', texte: 'Ma correction de /api/colis/:id vérifie le propriétaire dans la requête elle-même' },
    { id: 'v6', texte: "J'ai prévu un test automatisé avec deux comptes" },
  ],
  solution: {
    titre: 'Les corrections',
    markdown: "```js\napp.get('/api/colis/:id', exigerConnexion, async (req, res) => {\n  const { rows } = await db.query(\n    'SELECT id, numero, destinataire, adresse, telephone, statut FROM colis WHERE id = $1 AND destinataire_id = $2',\n    [req.params.id, req.session.compteId]);\n  if (rows.length === 0) return res.sendStatus(404); // pas de 403 : ne pas confirmer que le colis existe\n  res.json(rows[0]);\n});\n\nconst CHAMPS_MODIFIABLES = ['telephone', 'adresse_preferee'];\napp.put('/api/compte', exigerConnexion, async (req, res) => {\n  const compte = await Compte.findByPk(req.session.compteId);\n  await compte.update(req.body, { fields: CHAMPS_MODIFIABLES });\n  res.json({ id: compte.id, email: compte.email, telephone: compte.telephone });\n});\n\napp.post('/deconnexion', (req, res) => {\n  req.session.destroy(() => { res.clearCookie('__Host-sid'); res.redirect('/'); });\n});\n\n// À la connexion, après vérification du mot de passe :\nreq.session.regenerate(() => { req.session.compteId = compte.id; res.redirect('/mes-colis'); });\n\n// Configuration de la session :\napp.use(session({ name: '__Host-sid', secret: process.env.SESSION_SECRET, cookie: {\n  secure: true, httpOnly: true, sameSite: 'lax', path: '/', maxAge: 30 * 60 * 1000 }, rolling: true }));\n```\n\nEt pour le changement d'adresse : activer la protection CSRF du cadriciel (un jeton caché dans le formulaire), refuser les requêtes dont l'en-tête `Origin` n'est pas celui du portail, et, pour un colis déjà en livraison, redemander une confirmation.\n\n**Remarques :**\n\n- Répondre **404** plutôt que 403 sur l'objet d'un autre ne dit pas à l'attaquant que le numéro existe.\n- Le compte d'Alice est resté `agent` en préproduction : il faut le remettre `destinataire`, et vérifier en production qu'aucun compte n'a changé de rôle de cette façon (journal des modifications de compte).\n- L'IDOR existe peut-être sur d'autres routes (`/api/colis/:id/etiquette`, `/api/colis/:id/photos`) : la règle doit être centralisée, par exemple un intergiciel `chargerColisDuCompte` utilisé par toutes les routes qui prennent un colis.\n- Le test avec deux comptes, automatisé, est ce qui empêche la faille de revenir à la prochaine route ajoutée.",
  },
  nettoyage: "Rien à remettre en état : les échanges, le code et les comptes sont fictifs.",
  references: ['owasp-sessions', 'owasp-csrf', 'owasp-autorisation'],
};

const revision = fiches('fiches-w3', [
  ['Identifiant de session', '128 bits d\'aléa au moins, renouvelé à la connexion, expirant, détruit côté serveur à la déconnexion.'],
  ['Fixation de session', "L'attaquant impose son identifiant avant la connexion ; parade : le renouveler à la connexion."],
  ['Cookie de session', 'Secure, HttpOnly, SameSite, préfixe __Host-, sans Domain.'],
  ['CSRF', 'Un autre site fait envoyer une requête au portail avec les cookies de la victime.'],
  ['Contre le CSRF', 'SameSite, jeton anti-CSRF, vérification de Origin, pas de modification par GET.'],
  ['IDOR (BOLA)', "Lire l'objet d'un autre en changeant l'identifiant ; vérifier le propriétaire dans la requête."],
  ['Assignation de masse', 'Le serveur enregistre tous les champs reçus ; liste d\'autorisation des champs.'],
  ['Test à deux comptes', "Le compte A sur l'objet du compte B : 404, à chaque route, automatisé."],
]);

const qz = quiz('quiz-w3', 'Quiz du module 3', 8, [
  q('q1', "Pourquoi renouveler l'identifiant de session au moment de la connexion ?", [
    ["Pour empêcher la fixation de session : un identifiant connu de l'attaquant avant la connexion devient inutile", true], ['Pour accélérer le site', false], ['Pour libérer de la mémoire', false], ['Ce n\'est pas utile si le cookie est Secure', false],
  ], 'Il change aussi à chaque changement de privilèges.', ['owasp-sessions']),
  q('q2', "Que garantit l'attribut HttpOnly d'un cookie ?", [
    ['Un script de la page ne peut pas le lire', true], ['Il ne part que sur HTTPS', false], ['Il n\'est pas envoyé par les autres sites', false], ['Il est chiffré', false],
  ], "C'est Secure qui le réserve à HTTPS, SameSite qui le retient pour les autres sites."),
  vf('q3', "Effacer le cookie dans le navigateur suffit pour déconnecter l'utilisateur.", false, "Une copie volée resterait valable : la session doit être détruite sur le serveur."),
  q('q4', "Qu'est-ce qu'une attaque CSRF fait faire à la victime ?", [
    ['Une action sur le portail, avec sa session, sans qu\'elle le sache', true], ['Lire ses données depuis le site piégé', false], ['Donner son mot de passe', false], ['Installer un logiciel', false],
  ], "L'attaquant ne lit pas la réponse : il fait agir."),
  qm('q5', 'Lesquelles protègent contre le CSRF ? (plusieurs réponses)', [
    ['Un cookie SameSite=Lax ou Strict', true], ['Un jeton anti-CSRF lié à la session', true], ["La vérification de l'en-tête Origin", true], ['Un cookie HttpOnly', false],
  ], "HttpOnly protège du vol par un script, pas de l'envoi par un autre site.", ['owasp-csrf']),
  q('q6', "Avec SameSite=Lax, pourquoi une requête GET ne doit-elle jamais modifier de données ?", [
    ['Lax laisse passer les GET de navigation venus d\'un autre site', true], ['Les GET ne sont pas chiffrés', false], ['Les GET sont plus lents', false], ['Ce n\'est qu\'une convention sans effet sur la sécurité', false],
  ], 'Un simple lien sur un site piégé déclencherait la modification.'),
  q('q7', "GET /api/colis/48214 renvoie le colis d'un autre destinataire. Quelle est la meilleure correction ?", [
    ["Filtrer sur le propriétaire dans la requête : WHERE id = $1 AND destinataire_id = $2", true], ['Remplacer les numéros par des UUID', false], ["Masquer le lien dans l'interface", false], ['Vérifier seulement que l\'utilisateur est connecté', false],
  ], 'Les UUID compliquent l\'énumération mais ne remplacent pas la vérification.', ['owasp-autorisation']),
  q('q8', "PUT /api/compte accepte un champ « role » qui n'est pas dans le formulaire. Comment s'appelle cette faille ?", [
    ['Assignation de masse', true], ['Injection SQL', false], ['Fixation de session', false], ['CSRF', false],
  ], "Parade : une liste d'autorisation des champs modifiables."),
  vf('q9', "Une API qui n'accepte qu'un jeton dans l'en-tête Authorization, sans cookie, n'est pas exposée au CSRF classique.", true, 'Un site piégé ne peut pas ajouter cet en-tête à une requête.'),
  q('q10', "Pourquoi répondre 404 plutôt que 403 quand un utilisateur demande le colis d'un autre ?", [
    ["Pour ne pas confirmer que le numéro existe", true], ['Parce que 403 est réservé aux administrateurs', false], ['Parce que 404 est plus rapide', false], ['Il n\'y a aucune différence', false],
  ], "Un 403 dit « ce colis existe, mais pas pour vous » : c'est déjà une information.", ['owasp-api-top10']),
]);

export default {
  id: 'w3-sessions-et-acces',
  titre: "Sessions, CSRF et contrôle d'accès",
  resume: "Gérer les sessions : identifiant imprévisible, renouvelé, expirant, détruit à la déconnexion ; les attributs du cookie et les pièges des JWT. La falsification de requête intersite et ses défenses. Le contrôle d'accès, faille la plus courante : IDOR, fonctions réservées, assignation de masse, et le test avec deux comptes. TP : tester les sessions et le contrôle d'accès avec deux comptes.",
  objectifs: [
    'Configurer une session et son cookie selon les bonnes pratiques',
    'Expliquer le CSRF et choisir ses défenses',
    "Repérer un IDOR et une assignation de masse, et les corriger côté serveur",
    "Tester le contrôle d'accès avec deux comptes, et automatiser ce test",
  ],
  activites: [sessions, csrf, acces, tp, revision, qz],
};
