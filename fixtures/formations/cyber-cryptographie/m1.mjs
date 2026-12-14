import { lecon, texte, encadre, approfondir, refs, q, qm, vf, quiz, fiches, association } from '../cyber-fondamentaux/h.mjs';

const briques = lecon('les-briques', 'Les briques de la cryptographie', 12, [
  encadre('cas', 'Logivia et la cryptographie', `
Logivia est le transporteur **fictif** qui sert de fil rouge au cursus. Son portail de suivi des colis doit bientôt s'ouvrir aux destinataires (formation « Gouvernance, risques et conformité »). L'analyse de risque a conclu : chiffrer les échanges, protéger les mots de passe des clients, ranger les secrets de l'application, et ne plus laisser expirer un certificat sans que personne s'en aperçoive.

**Léa Fontaine**, qui développe le portail, et **Julien Roche**, administrateur systèmes et réseaux, s'y mettent avec **Hugo Perrin**, l'alternant de l'équipe sécurité. Aucun des trois n'est cryptographe ; ce n'est pas nécessaire. Il faut savoir **quelle brique** répond à quel besoin, **lesquelles** choisir, et surtout **comment ne pas mal s'en servir**.`),
  texte(`
### Quatre briques, quatre garanties

| Brique | Ce qu'elle fait | Ce qu'elle garantit | Exemples |
|---|---|---|---|
| **[[Chiffrement symétrique]]** | Une même clé chiffre et déchiffre | Confidentialité ; avec le chiffrement authentifié, intégrité aussi | AES, ChaCha20 |
| **[[Chiffrement asymétrique]]** | Une paire de clés : publique (diffusée) et privée (gardée) | Échanger une clé avec quelqu'un qu'on n'a jamais rencontré ; signer | RSA, courbes elliptiques (ECDH, ECDSA, Ed25519) |
| **[[Fonction de hachage]]** | Calcule une empreinte de taille fixe ; impossible de revenir en arrière ou de trouver deux données de même empreinte | Intégrité (si l'empreinte vient d'une source sûre) | SHA-256, SHA-3 |
| **[[Signature numérique]]** | La clé privée signe l'empreinte d'un document ; la clé publique vérifie | Intégrité **et** origine : seul le détenteur de la clé privée a pu signer | ECDSA, Ed25519, RSA-PSS |

Deux compléments servent partout :

- le **code d'authentification de message** (**[[HMAC]]**) : une empreinte calculée **avec une clé secrète**. Elle prouve que le message n'a pas été modifié par quelqu'un qui ne connaît pas la clé. Les jetons de session et les webhooks s'en servent ;
- l'**aléa** : toutes les clés, tous les sels et tous les identifiants de session viennent d'un générateur d'aléa **cryptographique** (\`crypto.randomBytes\`, \`secrets\` en Python, \`/dev/urandom\`), jamais de \`Math.random()\` ou d'un horodatage.

### Comment elles se combinent

Le chiffrement asymétrique est lent ; le symétrique est rapide. Les protocoles les combinent : on se met d'accord sur une **clé de session** grâce à l'asymétrique, puis on chiffre les données avec le symétrique. C'est ce que fait TLS (module 2) à chaque connexion.

**Schéma : comment deux parties qui ne se connaissent pas finissent par partager une clé secrète.**

\`\`\`text

 NAVIGATEUR        PORTAIL
     │  ── part publique ──►  │
     │  ◄── part publique ──  │
     │  + certificat signé    │
     │                        │
 chacun calcule, avec sa part
 privée, la MÊME clé de
 session, sans l'envoyer
     │                        │
     │ ◄═ données chiffrées ═►│
     │    (AES ou ChaCha20)   │
\`\`\`

### Ce que la cryptographie ne fait pas

Elle déplace le problème : protéger des données revient à protéger **des clés**. Une base chiffrée dont la clé est dans le même dossier n'est pas protégée. Et elle ne corrige ni un mot de passe faible, ni un poste compromis : un logiciel malveillant lit les données **avant** qu'elles soient chiffrées.`),
  encadre('a_retenir', 'À retenir', `
- Symétrique : une clé, rapide, pour les données. Asymétrique : une paire, pour échanger une clé ou signer.
- Hachage : une empreinte, pour l'intégrité. HMAC : une empreinte avec une clé, pour l'authenticité.
- Signature : intégrité et origine, vérifiable par tous avec la clé publique.
- L'aléa vient toujours d'un générateur cryptographique.
- Chiffrer, c'est déplacer le problème vers la protection des clés.`),
]);

const choisir = lecon('choisir-ses-algorithmes', 'Choisir ses algorithmes, et ne jamais les inventer', 11, [
  texte(`
### Ne pas inventer

Le principe de **Kerckhoffs**, énoncé en 1883, tient toujours : un système doit rester sûr même si l'adversaire connaît tout de son fonctionnement, sauf la clé. Les algorithmes reconnus sont publics, et ont résisté à des années d'attaques par des spécialistes. Un « algorithme maison », gardé secret, n'a résisté à personne.

Deux règles en découlent :

- on n'invente **ni algorithme, ni protocole, ni assemblage** : on utilise une bibliothèque reconnue (celle du langage, OpenSSL, libsodium) et ses fonctions **de haut niveau** ;
- l'**encodage n'est pas du chiffrement** : Base64, l'hexadécimal ou un « XOR avec une clé fixe » se décodent sans effort.

### Les choix d'aujourd'hui

Le guide de l'ANSSI sur la sélection des algorithmes cryptographiques et ses équivalents (NIST, BSI) convergent. Pour un nouveau projet :

| Besoin | Recommandé | À ne plus utiliser |
|---|---|---|
| Chiffrer des données | **AES-GCM** (128 ou 256 bits) ou **ChaCha20-Poly1305** : du **[[chiffrement authentifié]]** | DES, 3DES, RC4 ; AES en mode ECB ; AES-CBC sans contrôle d'intégrité |
| Hacher | SHA-256, SHA-384, SHA-3 | MD5, SHA-1 |
| Échanger une clé | ECDH sur des courbes reconnues (X25519, P-256) | Échange RSA sans confidentialité persistante, Diffie-Hellman de moins de 2048 bits |
| Signer | Ed25519, ECDSA P-256, RSA-PSS 3072 bits | RSA de moins de 2048 bits, signatures sur SHA-1 |
| Stocker un mot de passe | Argon2id, scrypt, bcrypt, PBKDF2 (module 5) | Un simple hachage, même salé ; un chiffrement réversible |

Le **chiffrement authentifié** compte plus qu'on ne le croit : sans lui, un attaquant qui ne peut pas lire les données peut souvent les **modifier** sans être détecté, ou se servir des messages d'erreur pour les déchiffrer petit à petit.

### Le mode ECB, ou le pingouin

Le mode ECB chiffre chaque bloc de 16 octets indépendamment : deux blocs identiques donnent deux blocs chiffrés identiques. Une image chiffrée en ECB laisse voir sa forme. C'est le premier piège des bibliothèques de bas niveau, où ECB est parfois le mode par défaut.

### Les ordinateurs quantiques

Un ordinateur quantique assez puissant casserait RSA et les courbes elliptiques ; il affaiblirait beaucoup moins AES et SHA-256 (on double la taille des clés). Personne ne sait quand il existera, mais un attaquant peut **enregistrer aujourd'hui** des échanges pour les déchiffrer plus tard. Le NIST a publié en 2024 les premières normes de **[[cryptographie post-quantique]]** (ML-KEM pour l'échange de clés, ML-DSA et SLH-DSA pour les signatures). L'ANSSI recommande une transition **hybride** : combiner un algorithme classique et un algorithme post-quantique, pour ne rien perdre si l'un des deux tombe. Les navigateurs récents utilisent déjà un échange de clés hybride avec de nombreux sites.

Pour une entreprise comme Logivia, le travail d'aujourd'hui est de **savoir où elle utilise quoi** (un inventaire cryptographique) et de choisir des produits capables de changer d'algorithme sans tout refaire : c'est la **crypto-agilité**.`),
  encadre('attention', 'Les paramètres par défaut', `
Une bibliothèque de bas niveau qui demande de choisir le mode, le vecteur d'initialisation et le remplissage laisse mille façons de se tromper. Préférez les fonctions qui choisissent pour vous (« secretbox » de libsodium, « Fernet » en Python, AES-GCM dans l'API Web Crypto) et lisez leur documentation jusqu'au bout.`),
  encadre('a_retenir', 'À retenir', `
- On n'invente rien : algorithmes publics, bibliothèques reconnues, fonctions de haut niveau.
- Encoder n'est pas chiffrer.
- Aujourd'hui : AES-GCM ou ChaCha20-Poly1305, SHA-256, ECDH et Ed25519 ou ECDSA ; plus de MD5, SHA-1, DES, RC4, ni de mode ECB.
- Post-quantique : inventorier, viser la crypto-agilité, suivre la transition hybride.`),
  approfondir('Les recommandations officielles', `
L'ANSSI publie un guide de sélection d'algorithmes cryptographiques, avec les tailles de clés et les durées d'usage recommandées, et un avis sur la migration vers la cryptographie post-quantique. Le NIST publie les normes FIPS 203 (ML-KEM), 204 (ML-DSA) et 205 (SLH-DSA). Ces documents sont révisés régulièrement : vérifiez toujours la version en vigueur.`, ['anssi-mecanismes', 'anssi-post-quantique', 'nist-pqc']),
]);

const besoins = association('quelle-brique', 'Quelle brique pour quel besoin ?', 3,
  'Associez chaque besoin de Logivia à la brique cryptographique qui y répond.', [
    ['Rendre illisibles les sauvegardes de la base de suivi', 'Chiffrement symétrique authentifié (AES-GCM)'],
    ["Prouver qu'une mise à jour des terminaux d'entrepôt vient bien de Logivia", 'Signature numérique'],
    ["Vérifier qu'un fichier téléchargé n'a pas été modifié, avec l'empreinte publiée sur le site", 'Fonction de hachage (SHA-256)'],
    ["Vérifier qu'une notification envoyée par un partenaire vient bien de lui, grâce à un secret partagé", 'HMAC'],
    ['Se mettre d\'accord sur une clé de session avec un navigateur inconnu', 'Échange de clés (ECDH)'],
  ], "Chaque brique répond à un besoin précis. La signature prouve l'origine à tout le monde ; le HMAC seulement à ceux qui partagent le secret.");

const scenario = {
  id: 'logivia-chiffrement-maison',
  type: 'scenario',
  titre: 'Logivia : le chiffrement maison du prestataire',
  dureeEstimeeMinutes: 6,
  contexte: "Un prestataire livre à Logivia un module qui exporte chaque nuit la liste des colis vers un partenaire transporteur. Sa documentation annonce : « données protégées par notre algorithme de chiffrement propriétaire ». Léa vous montre un fichier exporté : il commence par « bm9tO2FkcmVzc2U7dGVs… ». Vous l'aidez à répondre.",
  debut: 'n1',
  noeuds: {
    n1: {
      texte: "Que pensez-vous de ce fichier ?",
      choix: [
        { texte: "Il a l'air illisible, la protection semble suffisante", points: 0, retour: "Illisible pour un humain ne veut pas dire chiffré. Cette suite de caractères ressemble beaucoup à du Base64.", suivant: 'n2' },
        { texte: "Essayer de le décoder en Base64 avant toute chose", points: 2, retour: "Bon réflexe : décodé, il donne « nom;adresse;tel… ». Ce n'est pas du chiffrement, c'est un encodage.", suivant: 'n2' },
        { texte: "Demander au prestataire le code de son algorithme pour l'auditer", points: 1, retour: "Utile, mais même un algorithme maison bien écrit n'a résisté à personne. Et ici, un simple essai suffisait.", suivant: 'n2' },
      ],
    },
    n2: {
      texte: "Le prestataire répond : « C'est une première couche ; la vraie protection, c'est que personne ne connaît notre format. » Que demandez-vous ?",
      choix: [
        { texte: "Rien : le secret du format suffit", points: 0, retour: "C'est l'inverse du principe de Kerckhoffs : la sécurité ne doit reposer que sur la clé. Le format se devine en une minute.", suivant: 'n3' },
        { texte: "Un échange sur un canal chiffré reconnu (SFTP ou HTTPS avec authentification du partenaire), et si les fichiers sont stockés, un chiffrement authentifié par une bibliothèque reconnue", points: 2, retour: "Vous remplacez l'invention par des briques éprouvées, sur le transport et au repos.", suivant: 'n3' },
        { texte: "Qu'il passe en AES en mode ECB, c'est un standard", points: 0, retour: "AES, oui ; le mode ECB, non : il laisse voir les répétitions et ne protège pas l'intégrité.", suivant: 'n3' },
      ],
    },
    n3: {
      texte: "Le prestataire accepte de passer en SFTP. Que faites-vous encore ?",
      choix: [
        { texte: "Vérifier qu'aucun export en clair des mois passés ne traîne sur le serveur d'échange, et ajouter au contrat les exigences cryptographiques", points: 2, retour: "Les anciens fichiers sont toujours exposés, et la clause évite que la question revienne au prochain module livré.", suivant: 'fin' },
        { texte: "Rien, le problème est réglé", points: 0, retour: "Les exports déjà déposés restent lisibles par quiconque accède au serveur d'échange.", suivant: 'fin' },
        { texte: "Chiffrer en plus le fichier avec un mot de passe envoyé dans le même e-mail que le lien", points: 0, retour: "Le mot de passe voyage avec ce qu'il protège : il ne protège rien.", suivant: 'fin' },
      ],
    },
  },
  paliers: [
    { minPoints: 6, etoiles: 3, message: 'Excellent : vous distinguez encodage et chiffrement, et vous remplacez l\'invention par des briques reconnues.' },
    { minPoints: 3, etoiles: 2, message: 'Bonne base. Relisez « Choisir ses algorithmes, et ne jamais les inventer ».' },
    { minPoints: 0, etoiles: 1, message: 'Relisez les leçons du module, puis rejouez.' },
  ],
};

const revision = fiches('fiches-c1', [
  ['Chiffrement symétrique', 'Une même clé chiffre et déchiffre ; rapide ; AES, ChaCha20.'],
  ['Chiffrement asymétrique', 'Clé publique diffusée, clé privée gardée ; pour échanger une clé ou signer.'],
  ['Fonction de hachage', 'Une empreinte de taille fixe, non réversible ; SHA-256.'],
  ['HMAC', 'Une empreinte calculée avec une clé secrète : intégrité et authenticité entre ceux qui partagent la clé.'],
  ['Signature numérique', 'La clé privée signe, la clé publique vérifie : intégrité et origine.'],
  ['Chiffrement authentifié', 'Confidentialité et intégrité en une seule opération : AES-GCM, ChaCha20-Poly1305.'],
  ['À ne plus utiliser', 'MD5, SHA-1, DES, 3DES, RC4, le mode ECB, RSA de moins de 2048 bits.'],
  ['Principe de Kerckhoffs', "La sécurité ne repose que sur la clé, jamais sur le secret de l'algorithme."],
  ['Post-quantique', 'ML-KEM, ML-DSA ; transition hybride ; inventaire et crypto-agilité.'],
]);

const qz = quiz('quiz-c1', 'Quiz du module 1', 8, [
  q('q1', 'Quelle brique permet de prouver à tout le monde qu\'un fichier vient bien de Logivia ?', [
    ['Une signature numérique', true], ['Un HMAC', false], ['Un chiffrement symétrique', false], ['Un encodage Base64', false],
  ], "La signature se vérifie avec la clé publique ; le HMAC ne se vérifie que par ceux qui partagent le secret."),
  vf('q2', 'Encoder des données en Base64 les protège contre la lecture.', false, "Base64 est un encodage, réversible par n'importe qui, sans clé."),
  q('q3', 'Pourquoi les protocoles combinent-ils chiffrement asymétrique et symétrique ?', [
    ["L'asymétrique permet de s'accorder sur une clé, le symétrique chiffre ensuite rapidement les données", true], ['Pour doubler la sécurité', false], ['Parce que le symétrique ne fonctionne pas seul', false], ['Par habitude historique', false],
  ], "C'est exactement ce que fait TLS à chaque connexion."),
  q('q4', 'Quel choix est recommandé pour chiffrer des données aujourd\'hui ?', [
    ['AES-GCM', true], ['AES en mode ECB', false], ['3DES', false], ['RC4', false],
  ], "AES-GCM est un chiffrement authentifié ; ECB laisse voir les répétitions ; 3DES et RC4 sont obsolètes."),
  q('q5', 'Que garantit le chiffrement authentifié, en plus de la confidentialité ?', [
    ["L'intégrité : une modification des données chiffrées est détectée", true], ["L'identité de l'utilisateur", false], ['La disponibilité', false], ['La rapidité', false],
  ], "Sans lui, un attaquant peut souvent modifier les données sans être vu."),
  q('q6', 'Comment générer une clé ou un identifiant de session ?', [
    ["Avec un générateur d'aléa cryptographique (crypto.randomBytes, secrets, /dev/urandom)", true], ['Avec Math.random()', false], ["À partir de l'heure courante", false], ["À partir de l'identifiant de l'utilisateur", false],
  ], "Les autres sources sont prévisibles."),
  qm('q7', 'Lesquels ne doivent plus être utilisés dans un nouveau projet ? (plusieurs réponses)', [
    ['MD5', true], ['SHA-1', true], ['DES', true], ['SHA-256', false],
  ], "SHA-256 reste recommandé."),
  vf('q8', "Un algorithme de chiffrement gardé secret est plus sûr qu'un algorithme public.", false, "Principe de Kerckhoffs : seule la clé doit être secrète. Les algorithmes publics ont résisté à des années d'attaques."),
  q('q9', 'Pourquoi se préoccuper dès aujourd\'hui de la cryptographie post-quantique ?', [
    ['Un attaquant peut enregistrer des échanges maintenant et les déchiffrer plus tard', true], ['Les ordinateurs quantiques cassent déjà AES', false], ['Parce que RSA est interdit depuis 2024', false], ["Ce n'est pas un sujet pour les entreprises", false],
  ], "D'où l'inventaire cryptographique, la crypto-agilité et la transition hybride."),
  q('q10', 'Une base chiffrée a sa clé dans le même dossier que les fichiers. Qu\'en dire ?', [
    ['Elle n\'est pas protégée : protéger des données, c\'est protéger les clés', true], ['Elle est protégée, puisqu\'elle est chiffrée', false], ['C\'est la pratique recommandée', false], ['Il suffit de renommer la clé', false],
  ], "La cryptographie déplace le problème vers la gestion des clés (module 5)."),
]);

export default {
  id: 'c1-les-briques',
  titre: 'Les briques de la cryptographie',
  resume: "Chiffrement symétrique et asymétrique, hachage, HMAC, signature, aléa : ce que chaque brique garantit et comment les protocoles les combinent. Choisir des algorithmes reconnus, ne jamais les inventer, distinguer encodage et chiffrement, éviter les pièges (ECB, MD5, SHA-1). Ce que change la cryptographie post-quantique. Fil rouge : Logivia, qui protège son portail de suivi des colis.",
  objectifs: [
    'Associer chaque brique cryptographique à la garantie qu\'elle apporte',
    'Choisir des algorithmes recommandés et reconnaître ceux qui sont obsolètes',
    'Distinguer encodage et chiffrement, et refuser une cryptographie « maison »',
    'Expliquer pourquoi préparer la transition post-quantique',
  ],
  activites: [briques, choisir, besoins, scenario, revision, qz],
};
