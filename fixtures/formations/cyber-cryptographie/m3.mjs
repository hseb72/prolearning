import { readFileSync } from 'node:fs';
import { lecon, texte, encadre, approfondir, refs, q, qm, vf, quiz, fiches, association } from '../cyber-fondamentaux/h.mjs';

// La PKI fictive du TP, fabriquée une fois par certs/generer.py.
const pem = (f) => readFileSync(new URL(`./certs/${f}`, import.meta.url), 'utf8');
// 11 décembre 2026, 12 h, heure de Paris : la date du TP, quel que soit le jour où on le fait.
const ATTIME = 1796986800;

const certificat = lecon('ce-que-dit-un-certificat', 'Ce que dit un certificat', 11, [
  texte(`
Au module 2, le serveur prouve son identité avec un **certificat**. Mais qu'est-ce qui empêche un attaquant de fabriquer un certificat au nom du portail ?

### Une clé publique, un nom, une signature

Un **[[certificat]]** X.509 est un document qui dit : « la clé publique que voici appartient à \`portail.logivia.example\` », **signé** par une **[[autorité de certification]]** qui l'a vérifié. Il contient notamment :

| Champ | Ce qu'il dit |
|---|---|
| Sujet | Le titulaire (le champ CN n'est plus utilisé par les navigateurs pour vérifier le nom) |
| **Noms alternatifs (SAN)** | **Les** noms pour lesquels le certificat est valable : c'est ce que vérifient les navigateurs |
| Émetteur | L'autorité qui a signé |
| Validité | Date de début et date de fin |
| Clé publique | Son type et sa taille (ECDSA P-256, RSA 2048…) |
| Usages | Serveur web, client, signature de code, autorité (\`CA:TRUE\`)… |
| Signature | Celle de l'émetteur, sur tout ce qui précède |

La clé **privée** n'est jamais dans le certificat : elle reste sur le serveur, et c'est elle qu'il faut protéger.

### La chaîne de confiance

Les navigateurs et les systèmes connaissent quelques dizaines d'**autorités racines**, inscrites dans leur **magasin de confiance**. Une racine signe rarement directement : elle signe des **autorités intermédiaires**, qui signent les certificats des serveurs.

**Schéma : la chaîne qui relie le certificat du portail à une racine de confiance.**

\`\`\`text

 RACINE (magasin de
 confiance du poste)
   │ signe
   ▼
 INTERMÉDIAIRE
 (envoyé par le serveur)
   │ signe
   ▼
 CERTIFICAT DU PORTAIL
 portail.logivia.example
 suivi.logivia.example
\`\`\`

Pour accepter le certificat, le client vérifie que :

1. chaque signature de la **[[chaîne de certification]]** est valide, jusqu'à une racine de son magasin ;
2. la **date** du jour est dans la période de validité de chaque certificat ;
3. le **nom** demandé figure dans les noms alternatifs ;
4. le certificat n'a pas été **révoqué**, quand il sait le vérifier.

Si une seule condition échoue, le navigateur affiche un avertissement, et une application bien écrite refuse la connexion.

### Validation de domaine, d'organisation, étendue

Une autorité publique vérifie au minimum que le demandeur **contrôle le nom de domaine** (validation de domaine, *DV*), en lui faisant publier une valeur sur le site ou dans le DNS. Certaines vérifient aussi l'organisation (*OV*, *EV*), mais les navigateurs ne l'affichent plus de façon visible. Un certificat ne dit donc pas qu'un site est honnête, seulement que celui qui le sert contrôle le nom.`),
  encadre('a_retenir', 'À retenir', `
- Un certificat lie une clé publique à des noms, signé par une autorité.
- Les noms valables sont dans le champ SAN ; la clé privée reste sur le serveur.
- Chaîne : racine (magasin de confiance), intermédiaire (envoyé par le serveur), certificat du serveur.
- Le client vérifie signatures, dates, nom et révocation.`),
  refs('rfc5280'),
]);

const cycle = lecon('cycle-de-vie-des-certificats', 'Le cycle de vie des certificats', 11, [
  texte(`
### La panne la plus bête du monde

Un certificat expiré arrête un service aussi sûrement qu'une attaque. Les pannes célèbres ne manquent pas : opérateurs, banques, services en ligne entiers, à cause d'un certificat oublié, souvent un certificat **interne** que personne ne surveillait.

### Des durées de plus en plus courtes

Les navigateurs et les autorités (réunis au sein du CA/Browser Forum) raccourcissent la durée maximale des certificats publics : 398 jours jusqu'en mars 2026, **200 jours** depuis, puis 100 jours en 2027 et 47 jours en 2029. Une durée courte limite les dégâts d'une clé volée ou d'une erreur ; elle rend surtout le renouvellement **à la main** intenable.

### Automatiser

Le protocole **ACME** (RFC 8555), popularisé par l'autorité Let's Encrypt, automatise tout : le serveur prouve qu'il contrôle le nom, obtient le certificat, l'installe et le renouvelle bien avant l'échéance, sans intervention. Les grands hébergeurs, les répartiteurs de charge et Kubernetes (cert-manager) le prennent en charge. Pour les certificats qui ne peuvent pas l'être, il reste l'**inventaire** :

| À tenir pour chaque certificat | Pourquoi |
|---|---|
| Noms, emplacement (serveur, équipement, application) | Savoir où il est installé, souvent à plusieurs endroits |
| Émetteur, date d'expiration | Anticiper |
| Propriétaire | Une personne qui sera prévenue |
| Mode de renouvellement | Automatique, ou la procédure manuelle |

Une **supervision** vérifie régulièrement les dates, de l'extérieur, et alerte à trente jours puis à sept.

### La révocation

Si la clé privée fuite, on **révoque** le certificat avant son terme : l'autorité le publie dans une liste de révocation (CRL), ou répond aux demandes de vérification (OCSP). En pratique, la **[[révocation]]** est vérifiée de façon inégale par les clients, et certaines autorités publiques abandonnent OCSP. C'est une raison de plus pour des certificats de courte durée : un certificat volé cesse vite d'être utilisable.

### Une autorité interne

Pour les noms internes (\`wms.logivia.example\`, les terminaux, les services entre eux), une entreprise monte souvent sa propre **autorité interne**, dont la racine est installée sur ses postes et ses équipements. Elle doit être traitée comme le bien le plus sensible du système : clé de la racine **hors ligne**, au coffre, intermédiaires sur des serveurs durcis, émission tracée. Qui détient sa clé peut se faire passer pour n'importe quel serveur interne.

### La transparence des certificats

Toutes les autorités publiques inscrivent les certificats qu'elles émettent dans des **journaux publics** (*Certificate Transparency*). On peut y chercher les certificats émis pour son propre domaine, par exemple sur crt.sh, et y repérer un certificat qu'on n'a pas demandé, ou des noms internes qu'on ne voulait pas rendre publics.`),
  encadre('cas', "Chez Logivia : la nuit du 30 novembre", `
Le 1er décembre au matin, les terminaux de l'entrepôt de Mâcon n'arrivent plus à se synchroniser avec le logiciel d'entrepôt : « certificat expiré ». Karim Haddad fait travailler son équipe sur papier toute la journée. Le prestataire propose de « désactiver la vérification des certificats sur les terminaux, en attendant ». Julien refuse, et le TP de ce module reprend l'enquête.`),
  encadre('a_retenir', 'À retenir', `
- Un certificat expiré arrête un service : inventaire, propriétaire, supervision.
- Durées maximales de plus en plus courtes : automatiser avec ACME.
- Révocation inégalement vérifiée : les durées courtes limitent les dégâts.
- Une autorité interne se protège comme le bien le plus sensible du système.
- Surveiller les journaux de transparence pour son domaine.`),
  refs('rfc8555', 'lets-encrypt', 'crt-sh'),
]);

const vocab = association('champs-du-certificat', 'Quel champ, quel contrôle ?', 3,
  'Associez chaque élément du certificat au contrôle que le client fait avec.', [
    ['Noms alternatifs (SAN)', 'Le nom demandé y figure-t-il ?'],
    ['Validité', "La date du jour est-elle dans la période ?"],
    ['Émetteur et signature', "Remonte-t-on à une racine de confiance ?"],
    ['Numéro de série', 'Le certificat a-t-il été révoqué ?'],
    ['Usages (CA:TRUE ou non)', 'Ce certificat a-t-il le droit de signer d\'autres certificats ?'],
  ], "Le client contrôle la chaîne, les dates, le nom et, quand il le peut, la révocation (les listes de révocation désignent les certificats par leur numéro de série).");

const tp = {
  id: 'tp-lire-des-certificats',
  type: 'pratique',
  titre: 'TP : lire et vérifier des certificats',
  dureeEstimeeMinutes: 25,
  objectif: "À la fin de ce TP, vous saurez **lire un certificat** (noms, émetteur, dates, clé), **vérifier une chaîne** jusqu'à une racine de confiance, et **diagnostiquer** un certificat qui ne convient pas : chaîne incomplète, certificat autosigné, expiré, ou qui ne porte pas le bon nom.",
  environnement: `- Un terminal avec **OpenSSL** : présent sous Linux et macOS ; sous Windows, il est fourni avec Git for Windows (« Git Bash »). À défaut, \`certutil -dump fichier.pem\` dans PowerShell permet de lire un certificat (étapes 1 et 2). Sous macOS, la commande \`openssl\` fournie par le système (LibreSSL) peut ignorer certaines options ; celle de Homebrew les connaît toutes.\n- Quatre certificats de l'autorité interne **fictive** de Logivia : la racine, l'intermédiaire, le certificat du portail, et celui du logiciel d'entrepôt installé par le prestataire.\n- Les vérifications se font **à la date du 11 décembre 2026, midi** grâce à l'option \`-attime ${ATTIME}\` (le nombre de secondes depuis le 1er janvier 1970) : les résultats sont les mêmes quel que soit le jour où vous faites le TP.\n- Contexte : depuis le 1er décembre, les terminaux de Mâcon refusent de se connecter à \`entrepot-api.logivia.example\`, le nom que le prestataire leur a configuré.`,
  fichiers: [
    { nom: 'racine-logivia.pem', langage: 'texte', description: "La racine de l'autorité interne, installée sur les postes et les terminaux.", contenu: pem('racine-logivia.pem') },
    { nom: 'intermediaire-logivia.pem', langage: 'texte', description: "L'autorité intermédiaire qui signe les certificats des serveurs.", contenu: pem('intermediaire-logivia.pem') },
    { nom: 'portail.pem', langage: 'texte', description: 'Le certificat du portail de suivi des colis.', contenu: pem('portail.pem') },
    { nom: 'api-entrepot.pem', langage: 'texte', description: "Le certificat installé par le prestataire sur le logiciel d'entrepôt.", contenu: pem('api-entrepot.pem') },
  ],
  etapes: [
    {
      titre: 'Lire le certificat du portail',
      markdown: "Placez les quatre fichiers dans un même dossier, ouvrez-y un terminal, puis :\n\n```bash\nopenssl x509 -in portail.pem -noout -subject -issuer -dates\nopenssl x509 -in portail.pem -noout -text\n```\n\nDans la sortie complète, repérez les **noms alternatifs** (*Subject Alternative Name*), le type et la taille de la clé (*Public-Key*), et la ligne *CA:FALSE*.\n\n(Sous Windows sans OpenSSL : `certutil -dump portail.pem`.)",
      resultat: "Sujet `portail.logivia.example`, émetteur `Logivia Serveurs Demo` (l'intermédiaire), valable du 1er septembre 2026 au 19 mars 2027 (200 jours), noms `portail.logivia.example` et `suivi.logivia.example`, clé ECDSA de 256 bits, `CA:FALSE` : c'est un certificat de serveur, pas une autorité.",
    },
    {
      titre: 'Vérifier la chaîne du portail',
      markdown: `Vérifiez d'abord avec la racine seule, puis en fournissant l'intermédiaire :\n\n\`\`\`bash\nopenssl verify -attime ${ATTIME} -CAfile racine-logivia.pem portail.pem\nopenssl verify -attime ${ATTIME} -CAfile racine-logivia.pem -untrusted intermediaire-logivia.pem portail.pem\n\`\`\``,
      resultat: "Sans l'intermédiaire : `error 20 ... unable to get local issuer certificate`. Avec : `portail.pem: OK`. C'est exactement l'erreur d'un client à qui le serveur n'envoie pas la chaîne complète (module 2).",
    },
    {
      titre: 'Vérifier le nom',
      markdown: `Le portail répond aux noms \`suivi.logivia.example\` et, depuis peu, \`colis.logivia.example\`. Vérifiez les deux :\n\n\`\`\`bash\nopenssl verify -attime ${ATTIME} -CAfile racine-logivia.pem -untrusted intermediaire-logivia.pem -verify_hostname suivi.logivia.example portail.pem\nopenssl verify -attime ${ATTIME} -CAfile racine-logivia.pem -untrusted intermediaire-logivia.pem -verify_hostname colis.logivia.example portail.pem\n\`\`\``,
      resultat: "`suivi.logivia.example` : `OK`. `colis.logivia.example` : `error 62 ... hostname mismatch`. Le nouveau nom devra être ajouté au prochain certificat.",
    },
    {
      titre: "Diagnostiquer le certificat du logiciel d'entrepôt",
      markdown: `Lisez puis vérifiez \`api-entrepot.pem\` :\n\n\`\`\`bash\nopenssl x509 -in api-entrepot.pem -noout -subject -issuer -dates\nopenssl x509 -in api-entrepot.pem -noout -text\nopenssl verify -attime ${ATTIME} -CAfile racine-logivia.pem api-entrepot.pem\n\`\`\`\n\nListez tout ce qui empêche les terminaux de s'y connecter.`,
      resultat: "Trois problèmes : le certificat est **autosigné** (émetteur = sujet, `error 18 ... self-signed certificate`), il a **expiré** dans la nuit du 30 novembre au 1er décembre 2026 (`error 10 ... certificate has expired`), et il ne porte que le nom `wms.logivia.example`, pas `entrepot-api.logivia.example`.",
    },
    {
      titre: 'Proposer la correction',
      markdown: "Rédigez en quelques lignes ce que vous demandez au prestataire, et ce que vous changez chez Logivia pour que cela ne se reproduise pas.",
      resultat: "Un nouveau certificat signé par l'autorité interne, avec les bons noms ; une entrée dans l'inventaire avec un propriétaire ; une supervision de l'expiration ; et un refus écrit de désactiver la vérification sur les terminaux.",
    },
  ],
  verification: [
    { id: 'v1', texte: "J'ai lu les noms alternatifs, l'émetteur, les dates et la clé du certificat du portail" },
    { id: 'v2', texte: "J'ai obtenu l'erreur de chaîne incomplète, puis OK en fournissant l'intermédiaire" },
    { id: 'v3', texte: "J'ai constaté que colis.logivia.example n'est pas couvert par le certificat du portail" },
    { id: 'v4', texte: "J'ai trouvé les trois problèmes du certificat du logiciel d'entrepôt" },
    { id: 'v5', texte: "Ma correction ne passe pas par la désactivation de la vérification" },
  ],
  solution: {
    titre: 'Le diagnostic et la correction',
    markdown: `**Pourquoi les terminaux refusent la connexion** : le prestataire avait installé, il y a un an, un certificat **autosigné** que les terminaux n'acceptaient que parce qu'il avait été ajouté un par un à leur magasin de confiance. Il a expiré dans la nuit du 30 novembre ; et il n'a jamais porté le nom \`entrepot-api.logivia.example\` : le prestataire l'avait contourné en désactivant la vérification du nom sur les terminaux.\n\n**Ce qu'on demande au prestataire** :\n\n1. générer une nouvelle clé et une demande de certificat (CSR) pour \`entrepot-api.logivia.example\` et \`wms.logivia.example\` ;\n2. faire signer la demande par l'intermédiaire de l'autorité interne de Logivia, pour une durée courte (90 jours, renouvelés automatiquement si l'outil le permet) ;\n3. installer le certificat **avec l'intermédiaire** ;\n4. retirer de chaque terminal l'ancien certificat autosigné, et **réactiver la vérification du nom**.\n\n**Ce que Logivia change** :\n\n- tous les certificats, internes compris, entrent dans l'**inventaire**, avec un propriétaire ;\n- une **supervision** se connecte chaque jour aux services, vérifie la date d'expiration et alerte à trente jours, puis à sept ;\n- le contrat du prestataire impose des certificats de l'autorité interne, et interdit de désactiver la vérification.\n\n**Pour le portail** : le nouveau nom \`colis.logivia.example\` doit figurer dans le prochain certificat, avant d'être annoncé aux clients.\n\n**Pour aller plus loin** : \`openssl x509 -in portail.pem -noout -fingerprint -sha256\` affiche l'empreinte du certificat ; c'est elle que l'on compare quand on veut s'assurer qu'un certificat reçu est bien celui attendu.`,
  },
  nettoyage: 'Supprimez le dossier de travail : les certificats sont fictifs, et ne contiennent aucune clé privée.',
  references: ['rfc5280'],
};

const revision = fiches('fiches-c3', [
  ['Certificat', "Une clé publique liée à des noms, signée par une autorité ; la clé privée reste sur le serveur."],
  ['SAN', 'Les noms pour lesquels le certificat est valable ; c\'est ce que vérifient les navigateurs.'],
  ['Chaîne de certification', 'Racine (magasin de confiance), intermédiaire (envoyé par le serveur), certificat du serveur.'],
  ['Ce que vérifie le client', 'Signatures, dates, nom, et révocation quand il le peut.'],
  ['Certificat autosigné', "Émetteur = sujet : seuls ceux qui l'ont ajouté un par un lui font confiance."],
  ['ACME', 'Protocole qui obtient et renouvelle les certificats automatiquement.'],
  ['Inventaire des certificats', 'Noms, emplacement, émetteur, expiration, propriétaire, mode de renouvellement.'],
  ['Autorité interne', 'Racine hors ligne, au coffre : qui a sa clé peut usurper n\'importe quel serveur interne.'],
  ['Transparence des certificats', 'Journaux publics de tous les certificats émis ; à surveiller pour son domaine.'],
]);

const qz = quiz('quiz-c3', 'Quiz du module 3', 8, [
  q('q1', 'Quel champ du certificat le navigateur utilise-t-il pour vérifier le nom du site ?', [
    ['Les noms alternatifs (SAN)', true], ['Le nom commun (CN) du sujet seulement', false], ["L'émetteur", false], ['Le numéro de série', false],
  ], "Les navigateurs ne regardent plus le CN pour vérifier le nom."),
  vf('q2', 'La clé privée du serveur est contenue dans son certificat.', false, "Le certificat contient la clé publique ; la clé privée reste sur le serveur."),
  q('q3', "openssl verify renvoie « unable to get local issuer certificate » sur le certificat du portail. Cause la plus probable ?", [
    ["L'intermédiaire n'a pas été fourni", true], ['Le certificat a expiré', false], ['Le nom ne correspond pas', false], ['La clé est trop courte', false],
  ], "Sans l'intermédiaire, on ne peut pas remonter jusqu'à la racine."),
  q('q4', 'Pourquoi les durées de validité des certificats publics raccourcissent-elles ?', [
    ["Pour limiter les dégâts d'une clé volée ou d'une erreur, ce qui impose d'automatiser", true], ['Pour que les autorités vendent plus de certificats', false], ['Parce que les clés s\'usent', false], ['Pour ralentir les attaquants', false],
  ], "Avec 200 jours aujourd'hui et 47 jours en 2029, le renouvellement à la main devient intenable."),
  q('q5', 'Que fait le protocole ACME ?', [
    ['Il obtient et renouvelle automatiquement les certificats', true], ['Il chiffre les sauvegardes', false], ['Il remplace TLS', false], ['Il révoque tous les certificats expirés', false],
  ], "Le serveur prouve qu'il contrôle le nom, puis obtient et installe le certificat sans intervention."),
  q('q6', 'Un certificat interne expire et bloque un service. Le prestataire propose de désactiver la vérification. Que répondre ?', [
    ['Non : renouveler le certificat avec les bons noms, et l\'inscrire à l\'inventaire avec une supervision', true], ['Oui, en attendant', false], ['Oui, si le réseau est interne', false], ['Oui, si on change les mots de passe', false],
  ], "Une vérification désactivée « en attendant » le reste souvent des années."),
  qm('q7', "Que faut-il tenir dans l'inventaire des certificats ? (plusieurs réponses)", [
    ['La date d\'expiration', true], ['Le propriétaire', true], ['Où il est installé', true], ['La clé privée', false],
  ], "La clé privée ne se recopie nulle part ailleurs que là où elle sert."),
  q('q8', "Pourquoi protéger la clé de la racine d'une autorité interne comme un bien très sensible ?", [
    ["Qui la détient peut émettre un certificat pour n'importe quel serveur interne", true], ['Parce qu\'elle coûte cher', false], ['Parce qu\'elle expire vite', false], ['Ce n\'est pas nécessaire', false],
  ], "On la garde hors ligne, au coffre, et l'émission se fait par des intermédiaires."),
  q('q9', 'À quoi sert la transparence des certificats ?', [
    ["À repérer les certificats émis pour son domaine, dont ceux qu'on n'a pas demandés", true], ['À chiffrer les certificats', false], ['À cacher les noms internes', false], ['À accélérer la vérification', false],
  ], "Tous les certificats publics sont inscrits dans des journaux publics consultables."),
  q('q10', 'Un certificat de validation de domaine (DV) prouve que…', [
    ['Celui qui sert le site contrôle le nom de domaine', true], ['Le site est honnête', false], ["L'entreprise existe et a été auditée", false], ['Le site ne contient pas de logiciel malveillant', false],
  ], "Un site d'hameçonnage peut avoir un certificat valide pour son propre nom."),
]);

export default {
  id: 'c3-certificats',
  titre: 'Certificats et autorités de certification',
  resume: "Ce que dit un certificat, la chaîne de confiance et ce que vérifie un client. Le cycle de vie : durées de plus en plus courtes, automatisation avec ACME, inventaire et supervision, révocation, autorité interne, transparence des certificats. Fil rouge : les terminaux de Mâcon bloqués par un certificat expiré. TP : lire et vérifier des certificats avec OpenSSL.",
  objectifs: [
    "Lire un certificat : noms, émetteur, dates, clé, usages",
    "Vérifier une chaîne de certification et diagnostiquer un certificat refusé",
    "Organiser le cycle de vie des certificats : automatisation, inventaire, supervision",
    "Expliquer les risques d'une autorité interne et l'intérêt de la transparence des certificats",
  ],
  activites: [certificat, cycle, vocab, tp, revision, qz],
};
