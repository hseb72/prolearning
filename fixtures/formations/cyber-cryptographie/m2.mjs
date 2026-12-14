import { lecon, texte, encadre, approfondir, refs, q, qm, vf, quiz, fiches, ordre } from '../cyber-fondamentaux/h.mjs';

const tls = lecon('tls-de-pres', 'TLS de plus près', 12, [
  texte(`
Dans « Réseaux et protocoles », vous avez vu ce que [[TLS]] protège (le contenu des échanges, l'identité du serveur) et ce qu'il laisse voir (le nom du site, l'adresse, les volumes). Ici, on regarde **comment** il le fait, pour savoir le configurer.

### La poignée de main de TLS 1.3

**Schéma : la poignée de main de TLS 1.3, en un aller-retour.**

\`\`\`text

 CLIENT              SERVEUR
   │ ClientHello          │
   │ versions, suites,    │
   │ part d'échange de clé│
   ├─────────────────────►│
   │                      │
   │ ServerHello          │
   │ suite choisie, part  │
   │ d'échange de clé     │
   │ + certificat signé   │
   │ + preuve de clé      │
   │   privée             │
   │◄─────────────────────┤
   │ vérifie le certificat│
   │ et calcule la clé    │
   │                      │
   │◄═ données chiffrées ═►
\`\`\`

En un aller-retour, client et serveur :

1. **s'accordent** sur une version et une suite d'algorithmes ;
2. **échangent** chacun une part publique de clé éphémère (ECDH), dont ils tirent la même clé de session ;
3. le serveur **prouve son identité** : il présente son certificat, et signe la conversation avec la clé privée qui correspond à ce certificat ;
4. tout le reste est chiffré avec un **chiffrement authentifié** (AES-GCM ou ChaCha20-Poly1305).

### La confidentialité persistante

Les clés d'échange sont **éphémères** : jetées à la fin de la connexion. Un attaquant qui volerait plus tard la clé privée du serveur ne pourrait pas déchiffrer les échanges qu'il a enregistrés. C'est la **[[confidentialité persistante]]** (*forward secrecy*). TLS 1.3 l'impose ; avec TLS 1.2, elle dépend des suites choisies (celles qui commencent par ECDHE).

### Les versions

| Version | Statut |
|---|---|
| SSL 2, SSL 3 | Cassés, à désactiver partout |
| TLS 1.0, TLS 1.1 | Officiellement dépréciés depuis 2021 (RFC 8996) ; à désactiver |
| TLS 1.2 | Acceptable, avec des suites ECDHE et un chiffrement authentifié |
| TLS 1.3 | Recommandé : plus simple, plus rapide, sans les options dangereuses |

### Forcer HTTPS : HSTS

Un utilisateur qui tape \`portail.logivia.example\` arrive d'abord en HTTP, en clair : un attaquant sur le même Wi-Fi peut intercepter cette première requête et le garder en HTTP. Deux mesures ferment cette porte :

- le port 80 ne sert **qu'une redirection** vers HTTPS ;
- l'en-tête **[[HSTS]]** (\`Strict-Transport-Security\`) dit au navigateur de n'utiliser **que** HTTPS pour ce site, pendant une durée donnée (un an, souvent). Le navigateur ne tentera plus jamais HTTP, et refusera de passer outre une erreur de certificat.`),
  encadre('attention', 'Désactiver la vérification du certificat', `
\`curl -k\`, \`verify=False\` en Python, \`rejectUnauthorized: false\` en Node.js, \`InsecureSkipVerify\` en Go : ces options chiffrent toujours, mais **sans vérifier à qui on parle**. N'importe qui au milieu peut se faire passer pour le serveur. Elles n'ont rien à faire dans du code qui part en production. Si un certificat interne n'est pas reconnu, on ajoute **l'autorité interne** au magasin de confiance de l'application, on ne coupe pas la vérification.`),
  encadre('a_retenir', 'À retenir', `
- TLS 1.3 : un aller-retour, un échange de clés éphémères, un certificat qui prouve l'identité du serveur, un chiffrement authentifié.
- Confidentialité persistante : une clé privée volée plus tard ne déchiffre pas les échanges passés.
- TLS 1.2 et 1.3 seulement ; plus de SSL, ni de TLS 1.0 ou 1.1.
- Le port 80 redirige, HSTS impose HTTPS.
- On ne désactive jamais la vérification du certificat.`),
  refs('rfc8446', 'rfc8996', 'rfc6797'),
]);

const configurer = lecon('configurer-tls', 'Configurer TLS sur un serveur', 10, [
  texte(`
### Partir d'une configuration de référence

Personne ne choisit ses suites à la main. On part d'une **configuration de référence**, tenue à jour par des spécialistes :

- le **générateur de configuration de Mozilla**, qui propose trois profils (moderne : TLS 1.3 seulement ; intermédiaire : TLS 1.2 et 1.3, pour la plupart des sites ; ancien : pour de très vieux clients) et produit la configuration de nginx, Apache, HAProxy et d'autres ;
- les **recommandations de l'ANSSI** relatives à TLS, qui classent versions, suites et paramètres.

Pour le portail de Logivia, ouvert au grand public, Julien retient le profil **intermédiaire**.

### Ce que doit contenir la configuration

| Élément | Pourquoi |
|---|---|
| Versions TLS 1.2 et 1.3 | Les autres sont cassées ou dépréciées |
| Suites ECDHE avec AES-GCM ou ChaCha20-Poly1305 pour TLS 1.2 | Confidentialité persistante et chiffrement authentifié |
| La **chaîne complète** (certificat du serveur et intermédiaire) | Sans l'intermédiaire, certains clients ne peuvent pas vérifier le certificat (module 3) |
| Redirection du port 80 vers 443 | Pas de contenu servi en clair |
| En-tête HSTS | Le navigateur n'essaie plus HTTP |
| Clé privée lisible par le seul service | Qui a la clé peut se faire passer pour le serveur |

### Vérifier de l'extérieur

Une configuration se **vérifie** depuis l'extérieur, comme un client la voit, avec un outil d'analyse : \`testssl.sh\` (libre, en ligne de commande), \`openssl s_client\` pour un test ponctuel, ou les services d'analyse en ligne pour un site public. On le fait à la mise en service, après chaque changement, et régulièrement : les recommandations évoluent.

\`\`\`bash
openssl s_client -connect portail.logivia.example:443 -servername portail.logivia.example -tls1_1 </dev/null
\`\`\`

Si la connexion en TLS 1.1 échoue, c'est bon signe : la version est bien refusée.

### TLS partout, pas seulement sur le site public

Les échanges **internes** aussi : entre le portail et sa base, entre les terminaux d'entrepôt et le logiciel d'entrepôt, entre les services d'une application. Un réseau interne n'est pas un réseau de confiance. Entre deux services, TLS **mutuel** (*mTLS*) authentifie aussi le client par un certificat : chacun prouve son identité à l'autre.`),
  encadre('exemple', "L'inspection TLS", `
Certaines entreprises déchiffrent le trafic web de leurs salariés sur un proxy, pour y chercher des logiciels malveillants : le proxy présente au poste un certificat fabriqué à la volée par une autorité interne installée sur les postes. C'est un choix lourd : le proxy voit tout (mots de passe, données de santé, banque), devient une cible de choix, et doit lui-même vérifier correctement les certificats des sites. Il se décide avec le juridique et les représentants du personnel, avec des exceptions (banques, santé), et ne se fait jamais à l'insu des salariés.`),
  encadre('a_retenir', 'À retenir', `
- On part d'une configuration de référence (Mozilla, ANSSI), jamais d'un choix à la main.
- Versions, suites, chaîne complète, redirection, HSTS, clé privée protégée.
- On vérifie de l'extérieur, après chaque changement et régulièrement.
- TLS aussi en interne ; mTLS entre services.`),
  refs('mozilla-tls', 'anssi-tls', 'testssl'),
]);

const poignee = ordre('poignee-de-main', 'La poignée de main, dans l\'ordre', 3,
  "Remettez dans l'ordre l'établissement d'une connexion TLS 1.3 au portail.", [
    'Le navigateur propose ses versions, ses suites et sa part d\'échange de clé',
    'Le serveur choisit une suite et envoie sa part d\'échange de clé',
    'Le serveur présente son certificat et signe la conversation avec sa clé privée',
    'Le navigateur vérifie le certificat : chaîne, dates, nom du site',
    'Les deux calculent la même clé de session, sans l\'avoir envoyée',
    'Les requêtes et les pages circulent, chiffrées et authentifiées',
  ], "On s'accorde, on échange les parts de clé, le serveur prouve son identité, le client vérifie, puis tout est chiffré.");

const conf = `# /etc/nginx/sites-enabled/portail.conf (extrait) - Logivia, fictif

server {
    listen 80;
    server_name portail.logivia.example suivi.logivia.example;

    location / {
        proxy_pass http://127.0.0.1:8080;
    }
}

server {
    listen 443 ssl;
    http2 on;
    server_name portail.logivia.example suivi.logivia.example;

    ssl_certificate     /etc/nginx/tls/portail.crt;
    ssl_certificate_key /etc/nginx/tls/portail.key;

    ssl_protocols TLSv1 TLSv1.1 TLSv1.2;
    ssl_ciphers HIGH:!aNULL:!MD5:ECDHE-ECDSA-DES-CBC3-SHA;
    ssl_prefer_server_ciphers on;

    location / {
        proxy_pass http://127.0.0.1:8080;
    }
}
`;

const rapport = `RAPPORT D'ANALYSE TLS - portail.logivia.example:443
Outil : testssl.sh (sortie resumee et traduite pour la formation)
Date : 2 decembre 2026, 10:12

Protocoles
  SSLv2      non propose               OK
  SSLv3      non propose               OK
  TLS 1.0    propose                   DEPRECIE
  TLS 1.1    propose                   DEPRECIE
  TLS 1.2    propose                   OK
  TLS 1.3    non propose               A ACTIVER

Suites de chiffrement (TLS 1.2), extrait
  ECDHE-ECDSA-AES256-GCM-SHA384       OK
  ECDHE-ECDSA-AES128-SHA              mode CBC, sans chiffrement authentifie
  ECDHE-ECDSA-DES-CBC3-SHA            3DES, vulnerable (SWEET32)

Certificat
  Sujet         CN=portail.logivia.example
  Noms (SAN)    portail.logivia.example, suivi.logivia.example
  Emetteur      Logivia Serveurs Demo (intermediaire)
  Chaine        INCOMPLETE : l'intermediaire n'est pas envoye
  Expire le     19 mars 2027

En-tetes HTTP
  Strict-Transport-Security   absent
  Port 80                     sert le portail en clair (HTTP 200),
                              pas de redirection vers HTTPS

Fichiers sur le serveur (verifies par Julien)
  /etc/nginx/tls/portail.key   -rw-r--r--  root root
`;

const tp = {
  id: 'tp-configurer-tls',
  type: 'pratique',
  titre: 'TP : corriger la configuration TLS du portail',
  dureeEstimeeMinutes: 20,
  objectif: "À la fin de ce TP, vous saurez **lire un rapport d'analyse TLS**, relier chaque problème à une ligne de la configuration d'un serveur web, et écrire une **configuration corrigée** conforme au profil intermédiaire de Mozilla : versions, suites, chaîne complète, redirection, HSTS, droits sur la clé privée.",
  environnement: "- Un éditeur de texte. Aucun serveur n'est nécessaire : la configuration et le rapport sont fournis.\n- `portail.conf` : la configuration nginx du portail de suivi des colis, telle qu'elle est en production.\n- `rapport-tls.txt` : le résultat d'une analyse du portail par `testssl.sh`, résumé et traduit.\n- Facultatif : un accès au générateur de configuration TLS de Mozilla (voir les références), pour comparer.\n- Le portail, ses noms et son serveur sont fictifs.",
  fichiers: [
    { nom: 'portail.conf', langage: 'texte', description: 'La configuration nginx du portail, à corriger.', contenu: conf },
    { nom: 'rapport-tls.txt', langage: 'texte', description: "Le rapport d'analyse TLS du portail.", contenu: rapport },
  ],
  etapes: [
    {
      titre: 'Lister les problèmes du rapport',
      markdown: "Lisez `rapport-tls.txt` et notez chaque ligne qui n'est pas « OK ». Pour chacune, écrivez en une phrase le risque.",
      resultat: "Sept problèmes : TLS 1.0 et 1.1 proposés, TLS 1.3 absent, deux suites faibles (une en mode CBC, sans chiffrement authentifié ; une en 3DES), chaîne incomplète, HSTS absent, portail servi en clair sur le port 80, clé privée lisible par tous les comptes du serveur.",
    },
    {
      titre: 'Relier chaque problème à la configuration',
      markdown: "Dans `portail.conf`, trouvez la directive (ou le fichier) responsable de chaque problème.",
      resultat: "`ssl_protocols` (versions), `ssl_ciphers` (suites), `ssl_certificate` qui pointe vers le certificat seul (chaîne), le premier bloc `server` qui sert le site sur le port 80, l'absence de `add_header Strict-Transport-Security`, et les droits du fichier `portail.key`.",
    },
    {
      titre: 'Écrire la configuration corrigée',
      markdown: "Réécrivez `portail.conf` en corrigeant chaque point. Pour les suites, reprenez celles du profil intermédiaire de Mozilla pour TLS 1.2 (ECDHE avec AES-GCM ou ChaCha20-Poly1305). Notez aussi la commande qui corrige les droits de la clé.",
      resultat: "Un bloc HTTP qui ne fait que rediriger, un bloc HTTPS avec TLS 1.2 et 1.3, des suites ECDHE, la chaîne complète et l'en-tête HSTS, et une clé privée lisible par root seul.",
    },
    {
      titre: 'Prévoir la vérification',
      markdown: "Écrivez les vérifications à faire après le rechargement de nginx : quelle commande, quel résultat attendu.",
      resultat: "`nginx -t` avant de recharger ; puis une nouvelle analyse `testssl.sh`, ou au moins `openssl s_client` avec `-tls1_1` (doit échouer) et `-tls1_3` (doit réussir), et `curl -I http://portail.logivia.example` (doit répondre par une redirection 301).",
    },
  ],
  verification: [
    { id: 'v1', texte: "J'ai limité les versions à TLS 1.2 et TLS 1.3" },
    { id: 'v2', texte: "J'ai retiré la suite en mode CBC et la suite 3DES" },
    { id: 'v3', texte: "J'ai fait pointer ssl_certificate vers la chaîne complète" },
    { id: 'v4', texte: 'Le port 80 ne fait plus que rediriger vers HTTPS, et HSTS est ajouté' },
    { id: 'v5', texte: "J'ai rendu la clé privée lisible par root seul" },
  ],
  solution: {
    titre: 'Une configuration corrigée',
    markdown: "```nginx\nserver {\n    listen 80;\n    server_name portail.logivia.example suivi.logivia.example;\n    return 301 https://$host$request_uri;\n}\n\nserver {\n    listen 443 ssl;\n    http2 on;\n    server_name portail.logivia.example suivi.logivia.example;\n\n    # Certificat du serveur suivi de l'intermédiaire, dans cet ordre\n    ssl_certificate     /etc/nginx/tls/portail-fullchain.crt;\n    ssl_certificate_key /etc/nginx/tls/portail.key;\n\n    # Profil intermédiaire de Mozilla\n    ssl_protocols TLSv1.2 TLSv1.3;\n    ssl_ciphers ECDHE-ECDSA-AES128-GCM-SHA256:ECDHE-RSA-AES128-GCM-SHA256:ECDHE-ECDSA-AES256-GCM-SHA384:ECDHE-RSA-AES256-GCM-SHA384:ECDHE-ECDSA-CHACHA20-POLY1305:ECDHE-RSA-CHACHA20-POLY1305;\n    ssl_prefer_server_ciphers off;\n\n    # Un an ; includeSubDomains seulement si tous les sous-domaines sont en HTTPS\n    add_header Strict-Transport-Security \"max-age=31536000\" always;\n\n    location / {\n        proxy_pass http://127.0.0.1:8080;\n    }\n}\n```\n\nLa chaîne complète se construit en mettant bout à bout le certificat du serveur puis l'intermédiaire :\n\n```bash\ncat portail.crt intermediaire-logivia.crt > /etc/nginx/tls/portail-fullchain.crt\nchmod 600 /etc/nginx/tls/portail.key\nnginx -t && systemctl reload nginx\n```\n\n**Pourquoi `ssl_prefer_server_ciphers off`** : toutes les suites restantes sont solides ; on laisse le client choisir celle qu'il exécute le plus vite (ChaCha20 sur les téléphones sans accélération AES).\n\n**Pourquoi la clé reste lisible par root** : nginx lit la clé au démarrage, avec les droits de root, avant de passer sous un compte sans privilèges pour servir les pages.\n\n**HSTS avec prudence** : une fois l'en-tête envoyé, les navigateurs refuseront HTTP pendant un an. On commence volontiers par une durée courte (une journée), puis on l'allonge quand tout fonctionne.\n\n**Et le certificat** : il expire le 19 mars 2027. Le module 3 explique comment ne plus le découvrir le jour de l'expiration.",
  },
  nettoyage: 'Rien à remettre en état : les fichiers sont fictifs.',
  references: ['mozilla-tls', 'testssl', 'rfc6797'],
};

const revision = fiches('fiches-c2', [
  ['TLS 1.3 en une phrase', "Un aller-retour : échange de clés éphémères, certificat signé, puis chiffrement authentifié."],
  ['Confidentialité persistante', 'Une clé privée volée plus tard ne déchiffre pas les échanges enregistrés.'],
  ['Versions acceptables', 'TLS 1.2 et TLS 1.3 ; SSL, TLS 1.0 et 1.1 désactivés.'],
  ['HSTS', 'En-tête qui impose HTTPS au navigateur pour une durée donnée.'],
  ['Configuration de référence', 'Le générateur de Mozilla (profil intermédiaire) ou les recommandations de l\'ANSSI.'],
  ['Chaîne complète', 'Le serveur envoie son certificat et l\'intermédiaire.'],
  ['curl -k, verify=False', 'Chiffre sans vérifier à qui on parle : jamais en production.'],
  ['mTLS', 'Le client aussi présente un certificat : authentification mutuelle entre services.'],
]);

const qz = quiz('quiz-c2', 'Quiz du module 2', 8, [
  q('q1', 'Que garantit la confidentialité persistante ?', [
    ["Une clé privée du serveur volée plus tard ne permet pas de déchiffrer les échanges passés", true], ['Les données restent chiffrées sur le disque', false], ['Le certificat ne peut pas expirer', false], ['Le nom du site reste caché', false],
  ], "Les clés d'échange sont éphémères et jetées à la fin de la connexion."),
  q('q2', 'Quelles versions de TLS garder activées sur le portail ?', [
    ['TLS 1.2 et TLS 1.3', true], ['TLS 1.0 à 1.3, pour la compatibilité', false], ['SSL 3 et TLS 1.0', false], ['TLS 1.3 seulement, obligatoirement', false],
  ], "TLS 1.3 seul est possible (profil moderne), mais le profil intermédiaire garde TLS 1.2 pour les clients plus anciens."),
  q('q3', 'À quoi sert l\'en-tête Strict-Transport-Security ?', [
    ["À imposer au navigateur d'utiliser uniquement HTTPS pour ce site", true], ['À chiffrer les cookies', false], ['À bloquer les sites malveillants', false], ['À accélérer TLS', false],
  ], "C'est HSTS : il ferme la porte de la première requête en clair."),
  vf('q4', "Ajouter verify=False dans un appel HTTPS en Python garde la connexion sûre, puisqu'elle reste chiffrée.", false, "Sans vérification, n'importe qui au milieu peut se faire passer pour le serveur : le chiffrement ne protège plus rien."),
  q('q5', "Le rapport signale une chaîne incomplète. Que faire ?", [
    ["Configurer le serveur pour qu'il envoie son certificat suivi de l'intermédiaire", true], ['Demander aux utilisateurs d\'ignorer l\'avertissement', false], ['Désactiver TLS 1.3', false], ['Changer de nom de domaine', false],
  ], "Sans l'intermédiaire, certains clients ne peuvent pas remonter jusqu'à une racine de confiance."),
  q('q6', 'Pourquoi partir d\'une configuration de référence plutôt que de choisir ses suites ?', [
    ['Elle est tenue à jour par des spécialistes et évite les combinaisons dangereuses', true], ['Elle est obligatoire', false], ['Elle est plus rapide à taper', false], ['Elle désactive le chiffrement', false],
  ], "Mozilla et l'ANSSI publient des profils révisés régulièrement."),
  q('q7', 'Que fait un serveur bien configuré sur le port 80 ?', [
    ['Il renvoie seulement une redirection vers HTTPS', true], ['Il sert le site normalement', false], ['Il ferme la connexion sans rien dire', false], ['Il sert une version allégée du site', false],
  ], "Aucun contenu ne doit être servi en clair."),
  qm('q8', 'Quels échanges devraient aussi être protégés par TLS ? (plusieurs réponses)', [
    ['Entre le portail et sa base de données', true], ["Entre les terminaux d'entrepôt et le logiciel d'entrepôt", true], ["Entre deux services d'une même application", true], ['Aucun : le réseau interne est de confiance', false],
  ], "Un réseau interne n'est pas un réseau de confiance ; mTLS authentifie aussi le client."),
  q('q9', "Comment vérifier qu'un serveur refuse bien TLS 1.1 ?", [
    ['Tenter une connexion avec openssl s_client -tls1_1 : elle doit échouer', true], ['Regarder le cadenas du navigateur', false], ['Lire la configuration seulement', false], ['Redémarrer le serveur', false],
  ], "On vérifie de l'extérieur, comme un client voit le serveur."),
  vf('q10', "L'inspection TLS par un proxy d'entreprise est un choix sans conséquence pour la confidentialité des salariés.", false, "Le proxy voit tout ce qui passe ; c'est un choix lourd, à décider avec le juridique et les représentants du personnel, avec des exceptions."),
]);

export default {
  id: 'c2-tls-en-pratique',
  titre: 'TLS en pratique',
  resume: "Comment TLS 1.3 établit une connexion sûre en un aller-retour, ce qu'apporte la confidentialité persistante, quelles versions garder. Configurer un serveur à partir d'une référence (Mozilla, ANSSI), forcer HTTPS avec HSTS, vérifier de l'extérieur, chiffrer aussi en interne, et ne jamais désactiver la vérification des certificats. TP : corriger la configuration TLS du portail.",
  objectifs: [
    'Décrire la poignée de main de TLS 1.3 et la confidentialité persistante',
    'Configurer TLS sur un serveur web à partir d\'une configuration de référence',
    "Lire un rapport d'analyse TLS et corriger une configuration",
    'Expliquer pourquoi on ne désactive jamais la vérification des certificats',
  ],
  activites: [tls, configurer, poignee, tp, revision, qz],
};
