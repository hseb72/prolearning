import { lecon, texte, encadre, approfondir, refs, q, qm, vf, quiz, fiches } from '../cyber-fondamentaux/h.mjs';

const injections = lecon('les-injections', 'Les injections : quand une donnée devient une commande', 14, [
  texte(`
Une **injection** se produit quand une application fabrique une commande destinée à un interpréteur (la base de données, le système, un annuaire) en y **collant** une donnée reçue. Si la donnée contient la bonne ponctuation, elle sort de sa place et devient une partie de la commande.

### L'injection SQL

Le portail affiche le suivi d'un colis ainsi :

\`\`\`js
sql = "SELECT numero, statut FROM colis"
  + " WHERE numero = '" + numeroRecu + "'";
\`\`\`

Avec \`numeroRecu = LGV48213\`, tout va bien. Avec \`numeroRecu = x' OR '1'='1\`, la condition devient toujours vraie et la page renvoie **tous** les colis. Avec \`x' UNION SELECT email, mot_de_passe FROM comptes--\`, elle renvoie le contenu d'une autre table. Selon la base et les droits du compte, une **[[injection SQL]]** permet de lire toute la base, de la modifier, parfois d'exécuter des commandes sur le serveur.

### La correction : la requête paramétrée

Une **[[requête paramétrée]]** envoie séparément le texte de la requête, avec des emplacements (\`$1\`, \`?\`), et les valeurs. La base ne lit jamais la valeur comme du SQL, quelle que soit sa ponctuation :

\`\`\`js
db.query('SELECT numero, statut FROM colis WHERE numero = $1', [numeroRecu]);
\`\`\`

- C'est **la** défense. L'échappement manuel des apostrophes, les filtres de mots-clés (\`UNION\`, \`SELECT\`) se contournent.
- Les **ORM** paramètrent pour vous, sauf dans leurs fonctions de requête « brute », où il faut rester vigilant.
- Ce qui ne peut pas être paramétré (un nom de colonne pour trier, le sens du tri) se choisit dans une **liste d'autorisation** : \`tri\` vaut \`date\` ou \`ville\`, rien d'autre.
- En défense en profondeur : un compte de base **limité** (le portail lit les colis, il ne lit pas la table des administrateurs), et des messages d'erreur génériques, qui ne guident pas l'attaquant.

### L'injection de commandes

Le portail génère les étiquettes en appelant un programme :

\`\`\`js
exec('genere-etiquette --colis ' + numeroRecu);
\`\`\`

La fonction \`exec\` passe la chaîne à un **interpréteur de commandes** : avec \`LGV48213; rm -rf /tmp/etiquettes\`, le point-virgule termine la première commande et en lance une seconde. Les défenses, dans l'ordre de préférence :

1. **Ne pas appeler de commande** : utiliser une bibliothèque qui fait le travail dans le programme.
2. Sinon, appeler le programme **sans interpréteur**, avec les arguments dans un tableau (\`execFile('genere-etiquette', ['--colis', numero])\`) : aucun caractère n'a de sens particulier.
3. Et **valider** strictement l'argument : un numéro de colis Logivia, c'est \`LGV\` suivi de cinq chiffres.

### Les autres familles

Le même mécanisme existe partout où une chaîne est interprétée : requêtes d'annuaire LDAP, bases NoSQL (un objet \`{"$ne": null}\` à la place d'un mot de passe), gabarits côté serveur, expressions XPath, en-têtes de messagerie. La règle ne change pas : **séparer les données des commandes**, avec l'outil prévu pour cet interpréteur.`),
  approfondir("L'injection « à l'aveugle »", `
Quand la page n'affiche ni résultat ni erreur, l'attaquant pose des questions par oui ou par non : « si la première lettre du mot de passe de l'administrateur est un *a*, attends dix secondes ». Le temps de réponse, ou une différence minime dans la page, suffit à extraire la base, lettre après lettre, en quelques milliers de requêtes que des outils comme sqlmap automatisent. Dans un journal d'accès, cela se voit : une même adresse, des paramètres étranges, des temps de réponse anormalement longs.`),
  encadre('a_retenir', 'À retenir', `
- Une injection colle une donnée dans une commande ; la ponctuation la fait sortir de sa place.
- SQL : requêtes paramétrées, toujours ; liste d'autorisation pour ce qui ne se paramètre pas.
- Commandes : pas d'interpréteur, arguments dans un tableau, validation stricte.
- Défense en profondeur : compte de base limité, erreurs génériques.`),
  refs('owasp-sqli', 'owasp-injection-commandes'),
]);

const xss = lecon('le-cross-site-scripting', 'Le cross-site scripting (XSS)', 14, [
  texte(`
Le **[[XSS]]** (*cross-site scripting*) est une injection dans la **page HTML** : une donnée insérée telle quelle devient du code que le **navigateur de la victime** exécute, avec ses droits sur le site. Le script peut lire la page, agir au nom de la victime (changer son adresse de livraison), afficher un faux formulaire de connexion, ou voler un cookie s'il n'est pas protégé.

### Trois variantes

| Variante | D'où vient le script | Exemple sur le portail |
|---|---|---|
| **Réfléchie** | De la requête, renvoyé aussitôt dans la réponse | \`/recherche?q=<script>…</script>\` : la page affiche « Résultats pour » suivi du script. L'attaquant envoie le lien piégé à sa victime |
| **Stockée** | De la base, où un utilisateur l'a déposé | Les « instructions de livraison » d'un destinataire, affichées sur la tablette du livreur et dans l'outil du service client |
| **Dans le DOM** | Du JavaScript de la page, qui insère une donnée avec \`innerHTML\` | Le numéro lu dans l'adresse (\`#LGV48213\`) et écrit dans la page |

La variante stockée est la plus dangereuse : elle frappe toutes les personnes qui affichent la donnée, sans qu'il faille les piéger une à une. Dans l'exemple, ce sont les **agents du service client**, dont les droits sont étendus.

### La défense principale : encoder en sortie, selon le contexte

Avant d'insérer une donnée dans la page, on la transforme pour qu'elle reste du **texte** : \`<\` devient \`&lt;\`, \`"\` devient \`&quot;\`. Le bon encodage dépend de **l'endroit** où la donnée arrive : contenu d'une balise, valeur d'un attribut, chaîne JavaScript, adresse. Une valeur placée dans un attribut \`href\` doit en plus commencer par \`https:\` : \`javascript:alert(1)\` n'a aucun caractère spécial, et s'exécute au clic.

En pratique, on ne l'écrit pas soi-même :

- Les **cadriciels modernes** (Angular, React, Vue) et les moteurs de gabarits encodent **par défaut** tout ce qu'on affiche.
- Les failles viennent des **contournements** : \`innerHTML\`, \`dangerouslySetInnerHTML\`, \`bypassSecurityTrustHtml\`, la triple accolade \`{{{ }}}\` de Handlebars, le filtre \`|safe\` de Jinja. Chacun doit être justifié en revue de code.
- Quand il faut **vraiment** afficher du HTML fourni par un utilisateur (un texte mis en forme), on le passe dans un **assainisseur** reconnu (DOMPurify), qui ne garde qu'une liste fermée de balises et d'attributs.

### La défense en profondeur : la CSP

La **[[CSP]]** (*Content Security Policy*) est un en-tête par lequel le serveur dit au navigateur quelles sources de script il doit accepter. Avec \`script-src 'self'\`, un script glissé dans la page n'est pas exécuté s'il est écrit **dans** la page : seuls les fichiers servis par le site le sont. La CSP ne corrige pas la faille, elle en limite les effets ; elle demande de ne plus mettre de script en ligne dans les pages.

\`\`\`http
Content-Security-Policy: default-src 'self'; script-src 'self'; object-src 'none'; base-uri 'self'; frame-ancestors 'none'
\`\`\`

Et un cookie de session marqué \`HttpOnly\` (module 3) n'est pas lisible par un script : le XSS ne peut plus le voler, même s'il peut toujours agir dans la page.`),
  encadre('exemple', 'Pourquoi filtrer la balise script ne suffit pas', `
Un filtre qui retire \`<script>\` laisse passer \`<img src=x onerror=alert(1)>\`, \`<svg onload=…>\`, \`<ScRiPt>\`, ou \`<scr<script>ipt>\` qui se reconstitue après le filtrage. Il existe des centaines de variantes : une liste d'interdits perd toujours. L'encodage, lui, neutralise tous les caractères spéciaux, quelle que soit la forme de l'attaque.`),
  encadre('a_retenir', 'À retenir', `
- XSS : une donnée devient du script dans le navigateur de la victime, avec ses droits.
- Réfléchie, stockée (la plus dangereuse), dans le DOM.
- Encoder en sortie selon le contexte ; laisser faire le cadriciel ; justifier chaque contournement.
- Du HTML utilisateur à afficher : un assainisseur reconnu.
- CSP et cookies HttpOnly en défense en profondeur.`),
  refs('owasp-xss', 'mdn-csp'),
]);

const journal = `# journal-acces.txt - preproduction du portail, 8 decembre 2026
# Format : adresse - - [date] "requete" statut octets duree_en_secondes
# 203.0.113.45 est l'adresse du prestataire de test d'intrusion mandate.
203.0.113.45 - - [08/Dec/2026:22:14:03 +0100] "GET /suivi?numero=LGV48213 HTTP/1.1" 200 1843 0.012
203.0.113.45 - - [08/Dec/2026:22:14:19 +0100] "GET /suivi?numero=LGV48213%27 HTTP/1.1" 500 2307 0.009
203.0.113.45 - - [08/Dec/2026:22:14:41 +0100] "GET /suivi?numero=x%27%20OR%20%271%27%3D%271 HTTP/1.1" 200 918244 0.640
203.0.113.45 - - [08/Dec/2026:22:15:12 +0100] "GET /suivi?numero=x%27%20UNION%20SELECT%20email%2Cmot_de_passe%2Cnull%20FROM%20comptes-- HTTP/1.1" 200 41576 0.031
203.0.113.45 - - [08/Dec/2026:22:21:57 +0100] "GET /etiquette?numero=LGV48213 HTTP/1.1" 200 15520 0.230
203.0.113.45 - - [08/Dec/2026:22:22:30 +0100] "GET /etiquette?numero=LGV48213%3Bsleep%2010%3B HTTP/1.1" 500 2291 10.244
203.0.113.45 - - [08/Dec/2026:22:30:02 +0100] "GET /recherche?q=Macon HTTP/1.1" 200 6120 0.020
203.0.113.45 - - [08/Dec/2026:22:30:48 +0100] "GET /recherche?q=%3Cscript%3Ealert(document.domain)%3C%2Fscript%3E HTTP/1.1" 200 412 0.015
203.0.113.45 - - [08/Dec/2026:22:36:15 +0100] "POST /compte/instructions HTTP/1.1" 302 0 0.018
203.0.113.45 - - [08/Dec/2026:22:36:16 +0100] "GET /suivi?numero=LGV48213 HTTP/1.1" 200 1902 0.011
`;

const routes = `// routes/suivi.js - portail de suivi des colis (Logivia, fictif), extrait
const { exec } = require('node:child_process');

// Suivi d'un colis par son numero
app.get('/suivi', async (req, res) => {
  const sql = "SELECT numero, statut, ville, instructions FROM colis WHERE numero = '" + req.query.numero + "'";
  try {
    const { rows } = await db.query(sql);
    res.render('suivi', { colis: rows });
  } catch (err) {
    res.status(500).send('Erreur : ' + err.message);
  }
});

// Etiquette PDF d'un colis
app.get('/etiquette', (req, res) => {
  exec('genere-etiquette --colis ' + req.query.numero + ' --format pdf', { encoding: 'buffer' }, (err, stdout) => {
    if (err) return res.status(500).send('Erreur : ' + err.message);
    res.type('application/pdf').send(stdout);
  });
});

// Recherche des colis par ville
app.get('/recherche', async (req, res) => {
  const q = req.query.q;
  const { rows } = await db.query('SELECT numero, ville FROM colis WHERE ville ILIKE $1', ['%' + q + '%']);
  res.send('<h1>Resultats pour ' + q + '</h1>' + rows.map((c) => '<p>' + c.numero + '</p>').join(''));
});
`;

const gabarit = `{{!-- views/suivi.hbs - gabarit Handlebars de la page de suivi, extrait --}}
{{#each colis}}
  <h2>Colis {{numero}}</h2>
  <p>Statut : {{statut}} - {{ville}}</p>
  <p>Instructions de livraison : {{{instructions}}}</p>
{{/each}}
`;

const tp = {
  id: 'tp-corriger-les-injections',
  type: 'pratique',
  titre: 'TP : lire le journal du testeur et corriger les injections',
  dureeEstimeeMinutes: 22,
  objectif: "À la fin de ce TP, vous saurez **reconnaître des tentatives d'injection et de XSS** dans un journal d'accès, **retrouver** la ligne de code responsable de chacune, et la **corriger** avec la bonne technique : requête paramétrée, appel sans interpréteur, encodage en sortie.",
  environnement: "- Un éditeur de texte.\n- `journal-acces.txt` : le journal de la préproduction du portail pendant la première soirée du test d'intrusion. L'adresse 203.0.113.45 est celle du prestataire mandaté.\n- `portail/routes/suivi.js` et `portail/views/suivi.hbs` : le code des trois pages testées. Les instructions de livraison saisies par un destinataire (`POST /compte/instructions`) sont enregistrées telles quelles dans la colonne `instructions`.\n- Le code est un extrait fictif pour Node.js ; il ne s'exécute pas seul, et rien n'est à installer.",
  fichiers: [
    { nom: 'journal-acces.txt', langage: 'texte', description: "Le journal d'accès de la préproduction.", contenu: journal },
    { nom: 'portail/routes/suivi.js', langage: 'texte', description: 'Les routes de suivi, d\'étiquette et de recherche.', contenu: routes },
    { nom: 'portail/views/suivi.hbs', langage: 'texte', description: 'Le gabarit de la page de suivi.', contenu: gabarit },
  ],
  etapes: [
    {
      titre: 'Lire le journal',
      markdown: "Décodez les paramètres (`%27` est une apostrophe, `%20` une espace, `%3B` un point-virgule, `%3C` et `%3E` les chevrons). Pour chaque ligne suspecte, notez ce que le testeur a essayé, et **si cela a marché** : regardez le statut, la **taille** de la réponse et la **durée**.",
      resultat: "Quatre attaques. Sur `/suivi`, l'apostrophe seule provoque une erreur 500 (signe d'une injection), `OR '1'='1` renvoie 918 Ko au lieu de 2 Ko (tous les colis), et `UNION SELECT` renvoie 41 Ko : le contenu de la table `comptes`. Sur `/etiquette`, `;sleep 10;` fait durer la réponse **10,2 s** : la commande a été exécutée. Sur `/recherche`, le script est renvoyé dans la page. Enfin, le testeur enregistre des instructions de livraison puis réaffiche le colis : la page grossit de 59 octets, il a probablement déposé un script.",
    },
    {
      titre: 'Trouver la ligne responsable',
      markdown: "Dans `suivi.js` et `suivi.hbs`, retrouvez pour chaque attaque la ligne qui la permet, et nommez la faille.",
      resultat: "Injection SQL : la concaténation de `req.query.numero` dans `sql`. Injection de commandes : `exec` avec une chaîne concaténée. XSS réfléchi : `q` collé dans le `<h1>` de `/recherche` (la requête SQL de cette route, elle, est bien paramétrée). XSS stocké : la triple accolade `{{{instructions}}}`, qui désactive l'encodage de Handlebars. En plus, les `catch` renvoient `err.message` : le message de la base aide l'attaquant.",
    },
    {
      titre: 'Corriger',
      markdown: "Réécrivez les trois routes et la ligne du gabarit. Ajoutez une validation du numéro de colis (`LGV` suivi de cinq chiffres).",
      resultat: "Une requête paramétrée pour `/suivi`, `execFile` avec un tableau d'arguments pour `/etiquette`, un numéro validé avant tout appel, la recherche rendue par le gabarit (ou encodée), deux accolades dans `suivi.hbs`, et des erreurs génériques.",
    },
    {
      titre: 'Vérifier et prévenir la suite',
      markdown: "Rejouez chaque ligne du journal contre votre code corrigé : que se passe-t-il ? Puis notez ce qu'il faut faire **en plus** du correctif.",
      resultat: "Les apostrophes deviennent des caractères d'un numéro introuvable, le `;sleep` est refusé par la validation (400), les chevrons s'affichent comme du texte. En plus : nettoyer les instructions déjà enregistrées, ajouter ces requêtes aux tests automatisés, chercher les mêmes motifs ailleurs dans le code, limiter les droits du compte de base, et activer une CSP.",
    },
  ],
  verification: [
    { id: 'v1', texte: "J'ai identifié les quatre attaques et lesquelles ont réussi, grâce à la taille et à la durée des réponses" },
    { id: 'v2', texte: "J'ai corrigé /suivi avec une requête paramétrée" },
    { id: 'v3', texte: "J'ai corrigé /etiquette sans interpréteur de commandes, avec un numéro validé" },
    { id: 'v4', texte: "J'ai corrigé les deux XSS, dont la triple accolade du gabarit" },
    { id: 'v5', texte: "J'ai remplacé les messages d'erreur détaillés par un message générique" },
  ],
  solution: {
    titre: 'Le code corrigé',
    markdown: "```js\nconst { execFile } = require('node:child_process');\nconst NUMERO = /^LGV\\d{5}$/;\n\napp.get('/suivi', async (req, res) => {\n  const numero = String(req.query.numero ?? '');\n  if (!NUMERO.test(numero)) return res.status(400).render('erreur', { message: 'Numéro de colis invalide.' });\n  try {\n    const { rows } = await db.query(\n      'SELECT numero, statut, ville, instructions FROM colis WHERE numero = $1', [numero]);\n    res.render('suivi', { colis: rows });\n  } catch (err) {\n    req.log.error(err);\n    res.status(500).render('erreur', { message: 'Une erreur est survenue.' });\n  }\n});\n\napp.get('/etiquette', (req, res) => {\n  const numero = String(req.query.numero ?? '');\n  if (!NUMERO.test(numero)) return res.status(400).send('Numéro de colis invalide.');\n  execFile('genere-etiquette', ['--colis', numero, '--format', 'pdf'], { encoding: 'buffer' }, (err, stdout) => {\n    if (err) { req.log.error(err); return res.status(500).send('Une erreur est survenue.'); }\n    res.type('application/pdf').send(stdout);\n  });\n});\n\napp.get('/recherche', async (req, res) => {\n  const q = String(req.query.q ?? '').slice(0, 100);\n  const { rows } = await db.query('SELECT numero, ville FROM colis WHERE ville ILIKE $1', ['%' + q + '%']);\n  res.render('recherche', { q, colis: rows }); // le gabarit encode {{q}}\n});\n```\n\nEt dans `suivi.hbs` : `<p>Instructions de livraison : {{instructions}}</p>`.\n\n**Remarques :**\n\n- La validation par liste d'autorisation ne remplace pas la requête paramétrée : les deux se complètent.\n- La recherche gardait une requête paramétrée : la faille était **à l'affichage**, pas dans la base. Une même donnée peut être sûre pour un interpréteur et dangereuse pour un autre.\n- Le testeur a lu la table `comptes` de la **préproduction** : si elle contient des copies de vraies données, c'est un incident à signaler à Nadia, et une raison de plus pour que les environnements de test n'utilisent que des données fictives.\n- Les instructions déjà enregistrées contiennent peut-être des scripts ; une fois le gabarit corrigé, elles s'affichent comme du texte, mais l'outil du service client doit être vérifié aussi.\n- Des tests automatisés qui envoient `'`, `;sleep 1;` et `<script>` à chaque route empêchent la régression.",
  },
  nettoyage: "Rien à remettre en état : le journal, le code et les données sont fictifs.",
  references: ['owasp-sqli', 'owasp-injection-commandes', 'owasp-xss'],
};

const revision = fiches('fiches-w2', [
  ['Injection', "Une donnée collée dans une commande en sort grâce à sa ponctuation et devient du code."],
  ['Requête paramétrée', 'Le texte de la requête et les valeurs voyagent séparément : la valeur reste une donnée.'],
  ["Ce qui ne se paramètre pas", 'Nom de colonne, sens du tri : liste d\'autorisation.'],
  ['Injection de commandes', 'Pas de shell : execFile et tableau d\'arguments, validation stricte.'],
  ['XSS stocké', 'Script déposé en base, exécuté chez tous ceux qui affichent la donnée.'],
  ['Encodage en sortie', '< devient &lt; ; le bon encodage dépend du contexte (balise, attribut, script, adresse).'],
  ['Contournements à justifier', 'innerHTML, bypassSecurityTrustHtml, {{{ }}}, |safe.'],
  ['CSP', "script-src 'self' : un script écrit dans la page n'est pas exécuté."],
]);

const qz = quiz('quiz-w2', 'Quiz du module 2', 8, [
  q('q1', "Quelle est la défense principale contre l'injection SQL ?", [
    ['Les requêtes paramétrées', true], ['Le filtrage des mots UNION et SELECT', false], ['Le doublement des apostrophes à la main', false], ['Le chiffrement de la base', false],
  ], 'Les filtres et échappements maison se contournent.', ['owasp-sqli']),
  q('q2', "L'utilisateur choisit la colonne de tri (date ou ville). Comment la mettre dans la requête ?", [
    ['Avec une liste d\'autorisation : date ou ville, sinon refus', true], ['Comme paramètre $1', false], ['Telle quelle, ce n\'est qu\'un nom de colonne', false], ['En la mettant entre apostrophes', false],
  ], 'Un nom de colonne ne peut pas être paramétré.'),
  q('q3', "Une requête avec « ;sleep 10; » répond en 10,2 secondes. Qu'est-ce que cela indique ?", [
    ['Une injection de commandes qui a réussi', true], ['Un serveur surchargé', false], ['Une injection SQL', false], ['Rien de particulier', false],
  ], "Le serveur a exécuté la commande sleep : c'est la preuve d'une injection à l'aveugle."),
  qm('q4', "Comment appeler un programme externe sans risque d'injection ? (plusieurs réponses)", [
    ['Sans interpréteur de commandes, avec un tableau d\'arguments', true], ["En validant strictement l'argument", true], ['En utilisant une bibliothèque à la place du programme, si elle existe', true], ['En retirant les points-virgules', false],
  ], 'Retirer un caractère laisse passer les autres (&&, |, retour à la ligne, $()).', ['owasp-injection-commandes']),
  q('q5', 'Quelle variante de XSS frappe tous ceux qui affichent une donnée, sans qu\'il faille les piéger un à un ?', [
    ['Le XSS stocké', true], ['Le XSS réfléchi', false], ['Le XSS dans le DOM', false], ["Aucune, il faut toujours un lien piégé", false],
  ], "Le script est en base et s'exécute à chaque affichage."),
  vf('q6', "Angular encode par défaut les données affichées, sauf quand on contourne ce mécanisme.", true, "Les contournements (innerHTML, bypassSecurityTrustHtml) doivent être justifiés en revue de code.", ['owasp-xss']),
  q('q7', "Un filtre retire `<script>` des commentaires. Est-ce suffisant ?", [
    ["Non : des centaines d'autres formes existent ; il faut encoder en sortie", true], ['Oui, le script ne peut plus être exécuté', false], ['Oui, si le filtre ignore la casse', false], ['Oui, avec HTTPS', false],
  ], '`<img onerror>`, `<svg onload>`… une liste d\'interdits perd toujours.'),
  q('q8', "Que fait la directive CSP script-src 'self' ?", [
    ["Elle n'autorise que les scripts servis par le site, pas ceux écrits dans la page", true], ['Elle chiffre les scripts', false], ['Elle corrige les failles XSS', false], ['Elle bloque toutes les images externes', false],
  ], "Défense en profondeur : elle limite les effets d'un XSS, sans corriger la faille.", ['mdn-csp']),
  q('q9', "Il faut afficher un texte mis en forme saisi par l'utilisateur. Que faire ?", [
    ['Le passer dans un assainisseur reconnu, qui ne garde qu\'une liste fermée de balises', true], ["L'insérer avec innerHTML", false], ['Retirer les balises `<script>`', false], ["L'encoder en Base64", false],
  ], 'DOMPurify, par exemple.'),
  vf('q10', "Une donnée sûre pour une requête SQL paramétrée est forcément sûre à afficher dans une page HTML.", false, "Chaque interpréteur a son encodage : la recherche du TP était paramétrée en SQL, mais vulnérable au XSS."),
]);

export default {
  id: 'w2-injections-et-xss',
  titre: 'Injections et cross-site scripting',
  resume: "Quand une donnée devient une commande : l'injection SQL et la requête paramétrée, l'injection de commandes et l'appel sans interpréteur, les autres familles. Le XSS réfléchi, stocké et dans le DOM ; l'encodage en sortie, les contournements à surveiller, l'assainisseur et la CSP. TP : lire le journal d'un test d'intrusion et corriger les injections.",
  objectifs: [
    "Expliquer le mécanisme commun à toutes les injections",
    'Corriger une injection SQL et une injection de commandes',
    'Distinguer les trois variantes du XSS et les corriger par l\'encodage en sortie',
    "Reconnaître des tentatives d'injection dans un journal d'accès",
  ],
  activites: [injections, xss, tp, revision, qz],
};
