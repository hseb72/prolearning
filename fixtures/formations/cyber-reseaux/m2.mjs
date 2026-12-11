import { lecon, texte, encadre, approfondir, refs, q, qm, vf, quiz, fiches, association } from '../cyber-fondamentaux/h.mjs';

const local = lecon('reseau-local-arp-dhcp', 'Le réseau local : ARP, DHCP et la confiance par défaut', 10, [
  texte(`
Les protocoles du réseau local ont été conçus à une époque où l'on faisait confiance à tous ceux qui étaient branchés. Ils n'authentifient presque rien. Toute machine présente sur le même réseau peut donc mentir à ses voisines.

### ARP : qui a cette adresse IP ?

Sur un réseau local, une machine qui veut joindre \`10.20.0.1\` (la passerelle) doit connaître son adresse MAC. Le protocole [[ARP]] sert à cela : elle crie à tout le réseau : « Qui a \`10.20.0.1\` ? » La passerelle répond avec son adresse MAC, que la machine garde en mémoire.

Rien ne vérifie la réponse. Un attaquant présent sur le réseau peut répondre à la place de la passerelle, ou envoyer spontanément de fausses réponses : c'est l'**usurpation ARP** (*ARP spoofing*). Les machines lui envoient alors leur trafic, qu'il lit, modifie ou relaie : il s'est placé **au milieu**.

**Schéma : une usurpation ARP place l'attaquant entre le poste et la passerelle.**

\`\`\`text

 Avant :
 Poste ────────▶ Passerelle

 Après :
 Poste ──▶ Attaquant
             │ « Je suis la
             │ passerelle »
             ▼
           Passerelle
\`\`\`

### DHCP : qui me donne une adresse ?

À son arrivée sur le réseau, un appareil demande sa configuration : adresse IP, passerelle, serveur DNS. Le premier serveur [[DHCP]] qui répond gagne. Un **serveur DHCP pirate** (ou simplement une box branchée par erreur) peut donc distribuer une fausse passerelle ou un faux serveur DNS à tout le réseau.

### Les parades

- Les commutateurs administrables savent n'accepter les réponses DHCP que sur les ports prévus (*DHCP snooping*) et vérifier la cohérence des réponses ARP (*inspection ARP dynamique*).
- Le contrôle d'accès au réseau (802.1X) n'autorise que les appareils authentifiés à se brancher.
- Le **cloisonnement** (module 3) limite le nombre de machines qui partagent un même réseau local, donc les victimes possibles.
- Le **chiffrement** des échanges ([[TLS]], [[SSH]]) rend le trafic intercepté illisible et inaltérable, même quand l'attaquant est « au milieu ».`),
  encadre('cas', "Chez Logivia : la box de l'entrepôt", `
Un lundi, la moitié des terminaux de l'entrepôt de Mâcon n'accède plus au logiciel de gestion. Julien découvre qu'un prestataire a branché une box 4G sur une prise réseau pour dépanner une imprimante. La box distribuait ses propres adresses par DHCP, avec elle-même comme passerelle : les terminaux qui l'avaient interrogée en premier sortaient par la 4G.

Ce n'était pas une attaque, mais un attaquant aurait pu faire exactement la même chose. Julien active le DHCP snooping sur les commutateurs de l'entrepôt.`),
  encadre('a_retenir', 'À retenir', `
- ARP et DHCP font confiance à tout le réseau local : n'importe quelle machine branchée peut mentir.
- Usurpation ARP et faux serveur DHCP permettent de se placer **au milieu** du trafic.
- Parades : fonctions de sécurité des commutateurs, 802.1X, cloisonnement, et chiffrement de bout en bout.`),
]);

const dns = lecon('dns-et-web', 'DNS et HTTPS : ce qui est protégé, et ce qui ne l\'est pas', 12, [
  texte(`
### Le DNS, annuaire d'Internet

Le DNS traduit un nom (\`portail.logivia.example\`) en adresse IP. Le poste interroge un **résolveur** (celui de l'entreprise ou du fournisseur d'accès), qui interroge à son tour les serveurs qui font autorité pour ce domaine, puis garde la réponse en cache.

Le DNS intéresse les attaquants à plusieurs titres :

- **Détourner** : fausser une réponse (résolveur compromis, faux serveur DHCP, empoisonnement de cache) envoie la victime vers un faux site, même si elle a tapé la bonne adresse.
- **Prendre le contrôle d'un domaine** : un compte volé chez le bureau d'enregistrement du domaine permet de modifier toutes ses adresses. C'est pourquoi ce compte mérite une double authentification robuste.
- **Communiquer en douce** : un logiciel malveillant peut faire passer des données dans des noms de domaine interrogés (\`a8f3c2.x7q.example\`) ; le DNS sort presque toujours, même des réseaux les plus fermés.

Et pour le défenseur, le DNS est une mine d'or : les **journaux du résolveur** montrent quelles machines ont cherché quels noms, et quand.`),
  encadre('definition', 'DNSSEC, DoT, DoH', `
- **[[DNSSEC]]** ajoute une **signature** aux réponses DNS : le résolveur peut vérifier qu'elles viennent bien du propriétaire du domaine. Il protège l'**intégrité**, pas la confidentialité : les requêtes restent lisibles.
- **DNS chiffré** (DNS sur TLS, *DoT*, ou sur HTTPS, *DoH*) protège la **confidentialité** entre le poste et le résolveur. Revers pour l'entreprise : un navigateur réglé sur un résolveur public chiffré échappe à ses journaux et à ses filtres. Les organisations configurent donc les postes pour utiliser leur propre résolveur.`),
  texte(`
### HTTPS : ce que TLS protège

Quand un site est en HTTPS, la session **TLS** apporte trois garanties :

- **confidentialité** : personne sur le trajet ne lit le contenu (pages, formulaires, mots de passe, cookies) ;
- **intégrité** : personne ne peut le modifier sans que ce soit détecté ;
- **authentification du serveur** : le certificat prouve que le serveur détient bien le nom demandé, à condition que le navigateur ne signale aucune erreur.

### Ce que TLS ne protège pas

| Reste visible sur le réseau | Pourquoi |
|---|---|
| L'adresse IP et le port du serveur | Nécessaires à l'acheminement |
| Le **nom du site** demandé | Envoyé en clair au début de la négociation (extension [[SNI]]), et souvent déjà visible dans la requête DNS |
| Les horaires, la durée et le volume des échanges | Nécessaires au transport |

Et surtout, TLS ne dit **rien de l'honnêteté du site** : une page d'hameçonnage a, elle aussi, un certificat valide pour son propre nom. Le cadenas signifie « connexion chiffrée avec le serveur de ce nom », pas « site digne de confiance ».`),
  encadre('attention', "Ne jamais passer outre un avertissement de certificat", `
Si le navigateur affiche « Votre connexion n'est pas privée » ou une erreur de certificat sur un site que vous utilisez d'habitude, **arrêtez-vous** et prévenez le support. C'est exactement ce que voit une victime quand un attaquant s'est placé au milieu. Cliquer sur « Continuer quand même » annule toutes les garanties de TLS.`),
  approfondir('Pourquoi le nom du site reste visible', `
Un même serveur héberge souvent des centaines de sites ; il doit savoir lequel est demandé **avant** de choisir le certificat à présenter. Le navigateur l'indique donc en clair au début de la négociation TLS : c'est l'extension **SNI** (*Server Name Indication*). Une évolution, **ECH** (*Encrypted Client Hello*), chiffre cette information ; son déploiement progresse chez les grands hébergeurs et navigateurs, mais n'est pas généralisé.

Pour les équipes de sécurité, cela a une conséquence pratique : on peut filtrer ou journaliser les noms de sites sans déchiffrer le trafic. Le déchiffrement par un proxy d'entreprise est possible techniquement, mais il soulève des questions juridiques et de confiance (données personnelles, sites de santé ou de banque) et doit être encadré.

La formation « Cryptographie appliquée » du cursus détaille TLS et les certificats.`, ['rfc8446']),
  encadre('a_retenir', 'À retenir', `
- Le DNS peut être détourné, servir à exfiltrer des données, et ses journaux sont précieux pour la détection.
- DNSSEC protège l'intégrité des réponses ; DoT et DoH, leur confidentialité.
- TLS protège le contenu (confidentialité, intégrité) et authentifie le serveur ; l'adresse, le nom du site et le volume restent visibles.
- Le cadenas ne prouve pas qu'un site est honnête. Un avertissement de certificat, on s'arrête.`),
]);

const enClair = lecon('protocoles-en-clair', 'Les protocoles en clair et les services trop bavards', 8, [
  texte(`
Certains protocoles anciens transmettent tout **en clair**, mots de passe compris. Ils restent très présents dans les réseaux internes : équipements anciens, imprimantes, automates, scripts écrits il y a quinze ans.

| Protocole en clair | Remplaçant chiffré |
|---|---|
| Telnet (23) : administration à distance | SSH (22) |
| FTP (21) : transfert de fichiers | SFTP (sur SSH) ou HTTPS |
| HTTP (80) : interfaces web d'administration | HTTPS (443) |
| POP3, IMAP, SMTP sans chiffrement | Les mêmes avec TLS |
| LDAP (389) avec authentification simple | LDAPS (636) ou LDAP avec StartTLS |
| SNMP v1 et v2c : supervision, « communauté » en clair | SNMP v3, avec authentification et chiffrement |

Toute personne capable de lire le trafic (usurpation ARP, port de commutateur en miroir, Wi-Fi mal protégé, machine compromise) récupère les identifiants au passage. Et ces identifiants ouvrent souvent bien d'autres portes, car ils sont réutilisés.`),
  texte(`
### Les services trop bavards

D'autres protocoles ne transmettent pas de mot de passe en clair, mais en disent trop :

- les **protocoles de découverte** (LLMNR, NetBIOS, mDNS) font crier aux postes Windows et Mac des noms à tout le réseau local quand le DNS ne répond pas ; un attaquant peut y répondre et récupérer des empreintes de mots de passe ;
- les **bannières** des services annoncent leur nom et leur version exacte, ce qui aide un attaquant à choisir la faille à exploiter ;
- les interfaces d'administration laissées accessibles à tout le réseau, souvent avec le mot de passe d'usine.`),
  encadre('cas', "Chez Logivia : l'inventaire de Hugo", `
Julien confie à Hugo l'inventaire des protocoles en clair, à partir des journaux du pare-feu interne et des équipements. Résultat après une semaine : les terminaux de l'entrepôt envoient leurs inventaires en **FTP** avec un compte unique, trois imprimantes ont une interface d'administration en **HTTP** avec le mot de passe d'usine, et la supervision utilise **SNMP v2c** avec la communauté \`public\`.

Ils planifient le passage en SFTP et en SNMP v3, changent les mots de passe des imprimantes et réservent leurs interfaces d'administration au réseau d'administration (module 3).`),
  encadre('a_retenir', 'À retenir', `
- Telnet, FTP, HTTP, LDAP simple, SNMP v1/v2c : identifiants en clair sur le réseau. Chacun a un remplaçant chiffré.
- Désactiver les protocoles de découverte inutiles (LLMNR, NetBIOS) et masquer les versions.
- Un réseau interne n'est pas un réseau de confiance : on y chiffre aussi.`),
  approfondir("Pourquoi LLMNR et NetBIOS sont recommandés à la désactivation", `
Quand un poste Windows ne trouve pas un nom par le DNS (une faute de frappe dans un chemin de partage, par exemple), il demande à tout le réseau local par LLMNR ou NetBIOS : « Quelqu'un est-il \`serveurr\` ? » Un attaquant présent répond « oui, c'est moi » ; le poste tente alors de s'authentifier auprès de lui et lui transmet une empreinte du mot de passe de l'utilisateur, que l'attaquant peut tenter de casser ou de relayer vers un autre serveur.

Les guides de durcissement, dont ceux de l'ANSSI pour les environnements Active Directory, recommandent de désactiver ces protocoles quand le DNS de l'organisation fonctionne correctement. La formation « Durcir les systèmes » revient sur ces réglages.`, ['anssi-ad']),
]);

const remplacants = association('protocole-et-remplacant', 'Le bon remplaçant', 3, 'Associez chaque protocole en clair à son remplaçant chiffré.', [
  ['Telnet', 'SSH'],
  ['FTP', 'SFTP'],
  ['HTTP', 'HTTPS'],
  ['LDAP avec authentification simple', 'LDAPS'],
  ['SNMP v2c', 'SNMP v3'],
], "Chaque remplaçant chiffre l'ensemble de l'échange, identifiants compris, et authentifie le serveur. Les anciennes versions ne devraient plus circuler, même sur un réseau interne.");

// Extrait de capture fictif, au format de la sortie résumée de tshark. Adresses MAC de documentation
// (RFC 7042 : 00:00:5e:00:53:xx), adresses IP privées de l'entrepôt et de documentation (RFC 5737).
const capture = `CAPTURE RESEAU - ENTREPOT DE MACON - extrait du mardi 8 decembre 2026
Port du commutateur en miroir sur le reseau de l'entrepot (10.20.0.0/24).
Passerelle legitime : 10.20.0.1, adresse MAC 00:00:5e:00:53:01.
Resolveur DNS de Logivia : 10.10.0.53.
Les adresses MAC des terminaux reprennent le dernier nombre de leur adresse IP
(ex. 10.20.0.41 -> 00:00:5e:00:53:41). ff:ff:ff:ff:ff:ff = diffusion a tout le reseau.
Format : numero  heure  source -> destination  protocole  resume

  1  09:14:02.118  00:00:5e:00:53:41 -> ff:ff:ff:ff:ff:ff  ARP   Who has 10.20.0.1? Tell 10.20.0.41
  2  09:14:02.119  00:00:5e:00:53:01 -> 00:00:5e:00:53:41  ARP   10.20.0.1 is at 00:00:5e:00:53:01
  3  09:14:05.402  10.20.0.41 -> 10.10.0.53      DNS   Standard query A wms.logivia.example
  4  09:14:05.404  10.10.0.53 -> 10.20.0.41      DNS   Standard query response A 10.10.0.20
  5  09:14:05.410  10.20.0.41 -> 10.10.0.20      TCP   51544 -> 443 [SYN]
  6  09:14:05.411  10.10.0.20 -> 10.20.0.41      TCP   443 -> 51544 [SYN, ACK]
  7  09:14:05.411  10.20.0.41 -> 10.10.0.20      TCP   51544 -> 443 [ACK]
  8  09:14:05.415  10.20.0.41 -> 10.10.0.20      TLS   Client Hello (SNI=wms.logivia.example)
  9  09:14:05.421  10.10.0.20 -> 10.20.0.41      TLS   Server Hello, Certificate
 10  09:14:05.430  10.20.0.41 -> 10.10.0.20      TLS   Application Data
 11  09:15:30.006  10.20.0.57 -> 10.10.0.30      TCP   49822 -> 21 [SYN]
 12  09:15:30.012  10.10.0.30 -> 10.20.0.57      FTP   Response: 220 Serveur FTP inventaires
 13  09:15:30.020  10.20.0.57 -> 10.10.0.30      FTP   Request: USER entrepot
 14  09:15:30.031  10.10.0.30 -> 10.20.0.57      FTP   Response: 331 Password required
 15  09:15:30.040  10.20.0.57 -> 10.10.0.30      FTP   Request: PASS Macon2024!
 16  09:15:30.052  10.10.0.30 -> 10.20.0.57      FTP   Response: 230 Login successful
 17  09:15:30.061  10.20.0.57 -> 10.10.0.30      FTP   Request: STOR inventaire-T57.csv
 18  09:16:11.700  00:00:5e:00:53:88 -> ff:ff:ff:ff:ff:ff  ARP   Gratuitous ARP for 10.20.0.1 (Reply)  10.20.0.1 is at 00:00:5e:00:53:88
 19  09:16:11.701  00:00:5e:00:53:88 -> ff:ff:ff:ff:ff:ff  ARP   Gratuitous ARP for 10.20.0.1 (Reply)  10.20.0.1 is at 00:00:5e:00:53:88
 20  09:16:12.705  00:00:5e:00:53:88 -> ff:ff:ff:ff:ff:ff  ARP   Gratuitous ARP for 10.20.0.1 (Reply)  10.20.0.1 is at 00:00:5e:00:53:88
 21  09:16:40.233  10.20.0.63 -> 10.20.0.30      HTTP  GET /admin/config HTTP/1.1  Authorization: Basic YWRtaW46YWRtaW4=
 22  09:16:40.240  10.20.0.30 -> 10.20.0.63      HTTP  HTTP/1.1 200 OK (text/html)  Server: PrintServ/2.1
 23  09:20:00.002  10.20.0.88 -> 10.10.0.53      DNS   Standard query TXT q1x9f2a7c3.c2.x7q.example
 24  09:21:00.004  10.20.0.88 -> 10.10.0.53      DNS   Standard query TXT q1x9f2a7c4.c2.x7q.example
 25  09:22:00.001  10.20.0.88 -> 10.10.0.53      DNS   Standard query TXT q1x9f2a7c5.c2.x7q.example
 26  09:23:00.003  10.20.0.88 -> 10.10.0.53      DNS   Standard query TXT q1x9f2a7c6.c2.x7q.example
 27  09:23:14.880  10.20.0.41 -> 10.10.0.53      DNS   Standard query A www.transports-partenaire.example
 28  09:23:14.884  10.10.0.53 -> 10.20.0.41      DNS   Standard query response A 198.51.100.24
`;

const grille = `GRILLE D'ANALYSE - TP : lire une capture reseau

Pour chaque constat : numeros de trames, ce que vous voyez, gravite (faible / moyenne / forte),
et ce que vous proposez.

A. Connexion normale au logiciel de gestion d'entrepot (trames 1 a 10)
   Etapes reconnues ......................................................
   Que voit-on du contenu ? ..............................................

B. Transfert d'inventaire (trames 11 a 17)
   Constat ...............................................................
   Gravite ......  Proposition ...........................................

C. Messages ARP de 10.20.0.88 (trames 18 a 20)
   Constat ...............................................................
   Gravite ......  Proposition ...........................................

D. Interface d'une imprimante (trames 21 et 22)
   Constat (indice : decodez la valeur apres "Basic") .....................
   Gravite ......  Proposition ...........................................

E. Requetes DNS de 10.20.0.88 (trames 23 a 26)
   Constat (regardez l'heure, le nom et le type) .........................
   Gravite ......  Proposition ...........................................

F. Quelle machine faut-il isoler en premier, et pourquoi ? ..................
`;

const tp = {
  id: 'tp-lire-une-capture',
  type: 'pratique',
  titre: 'TP : lire une capture réseau',
  dureeEstimeeMinutes: 25,
  objectif: "À la fin de ce TP, vous saurez lire un **extrait de capture réseau** et y reconnaître une connexion normale (DNS, poignée de main TCP, TLS), des **identifiants transmis en clair**, une **usurpation ARP** et des **requêtes DNS suspectes**. Vous proposerez pour chaque constat une gravité et une mesure.",
  environnement: "- Un éditeur de texte pour lire la capture et remplir la grille. Aucun outil réseau n'est nécessaire : la capture est fournie sous forme de texte, comme l'affiche l'outil `tshark` (la version en ligne de commande de Wireshark).\n- Pour l'étape 4, un moyen de **décoder du Base64** : la commande fournie (PowerShell, macOS ou Linux), sans site web.\n- La capture est **fictive** : elle a été écrite pour la formation, avec des adresses de documentation. Dans la vraie vie, capturer le trafic d'un réseau demande une autorisation écrite : on y voit des données personnelles et des secrets.",
  fichiers: [
    { nom: 'capture-entrepot.txt', langage: 'texte', description: "L'extrait de capture du réseau de l'entrepôt de Mâcon, 28 trames.", contenu: capture },
    { nom: 'grille-capture.txt', langage: 'texte', description: 'La grille à remplir.', contenu: grille },
  ],
  etapes: [
    {
      titre: 'Reconnaître une connexion normale',
      markdown: "Ouvrez `capture-entrepot.txt`. Lisez l'en-tête : il donne l'adresse MAC de la **passerelle légitime** et l'adresse du **résolveur DNS** de Logivia.\n\nSuivez les trames 1 à 10 : le terminal `10.20.0.41` se connecte au logiciel de gestion d'entrepôt. Retrouvez les étapes vues au module 1 : résolution ARP de la passerelle, requête DNS, poignée de main TCP, négociation TLS, données chiffrées. Remplissez la partie A.",
      resultat: "Trames 1-2 : ARP, réponse de la passerelle légitime. Trames 3-4 : DNS. Trames 5-7 : SYN, SYN-ACK, ACK. Trames 8-9 : négociation TLS, avec le nom `wms.logivia.example` visible (SNI). Trame 10 : données chiffrées, contenu illisible.",
    },
    {
      titre: 'Repérer des identifiants en clair',
      markdown: "Examinez les trames 11 à 17. Quel protocole est utilisé, et que voit-on passer ? Remplissez la partie B.",
      resultat: "Le terminal `10.20.0.57` envoie un inventaire en **FTP**. L'identifiant `entrepot` et le mot de passe `Macon2024!` passent **en clair** (trames 13 et 15) : quiconque voit ce trafic peut les réutiliser.",
    },
    {
      titre: "Détecter l'usurpation ARP",
      markdown: "Examinez les trames 18 à 20. Quelle machine les envoie (voir la convention des adresses MAC dans l'en-tête) ? Comparez l'adresse MAC annoncée pour `10.20.0.1` à celle de la passerelle légitime indiquée dans l'en-tête. Remplissez la partie C.",
      resultat: "La machine d'adresse MAC `…:53:88`, c'est-à-dire `10.20.0.88`, annonce spontanément, et à répétition, que `10.20.0.1` est à **sa** propre adresse MAC (`…:53:88`) au lieu de `…:53:01`. C'est une **usurpation ARP** : elle cherche à recevoir le trafic destiné à la passerelle.",
    },
    {
      titre: "Décoder l'authentification de l'imprimante",
      markdown: "La trame 21 contient un en-tête `Authorization: Basic` suivi d'une valeur. L'authentification « Basic » de HTTP n'est pas un chiffrement : c'est un simple encodage **Base64** de `identifiant:mot de passe`. Décodez-la :\n\n**Windows PowerShell**\n\n```bash\n[Text.Encoding]::UTF8.GetString([Convert]::FromBase64String('YWRtaW46YWRtaW4='))\n```\n\n**macOS ou Linux**\n\n```bash\necho 'YWRtaW46YWRtaW4=' | base64 --decode\n```\n\nSous macOS, si `--decode` n'est pas reconnu, utilisez `base64 -D`. Remplissez la partie D (la trame 22 donne aussi une information sur le logiciel du serveur).",
      resultat: "La valeur décodée est `admin:admin` : l'interface d'administration de l'imprimante `10.20.0.30` est en **HTTP**, avec le **mot de passe d'usine**. La réponse annonce aussi le logiciel et sa version (`PrintServ/2.1`).",
    },
    {
      titre: 'Analyser les requêtes DNS et conclure',
      markdown: "Examinez les trames 23 à 26 : l'heure de chaque requête, le nom demandé, le type de requête (`TXT`), et la machine qui les envoie. Comparez avec la trame 27, une requête ordinaire.\n\nRemplissez la partie E, puis la partie F : quelle machine isoler en premier ?",
      resultat: "La même machine `10.20.0.88` interroge **toutes les minutes pile** des sous-domaines aléatoires de `c2.x7q.example`, en type `TXT` (qui permet de recevoir du texte en réponse). C'est la signature typique d'un logiciel malveillant qui **contacte son serveur de commande** par le DNS. Cumulé à l'usurpation ARP, `10.20.0.88` est la machine à isoler en priorité.",
    },
  ],
  verification: [
    { id: 'v1', texte: "J'ai reconnu, dans une connexion normale, les étapes DNS, TCP et TLS, et constaté que le contenu est chiffré" },
    { id: 'v2', texte: "J'ai trouvé l'identifiant et le mot de passe FTP transmis en clair" },
    { id: 'v3', texte: "J'ai identifié l'usurpation ARP de la passerelle par la machine 10.20.0.88" },
    { id: 'v4', texte: "J'ai décodé l'authentification Basic de l'imprimante et trouvé le mot de passe d'usine" },
    { id: 'v5', texte: "J'ai repéré les requêtes DNS régulières vers des sous-domaines aléatoires et compris ce qu'elles suggèrent" },
    { id: 'v6', texte: "J'ai désigné la machine à isoler en premier et justifié ce choix" },
  ],
  solution: {
    titre: 'Grille corrigée',
    markdown: "**A. Connexion normale.** ARP (1-2), DNS (3-4), TCP (5-7), TLS (8-9), données chiffrées (10). On voit le nom du service (SNI), les adresses, l'heure ; pas le contenu.\n\n**B. FTP en clair.** Gravité **forte** : le compte `entrepot` est partagé par tous les terminaux, et son mot de passe peut servir ailleurs. Proposition : passer en SFTP, un compte par terminal ou un certificat, changer le mot de passe immédiatement.\n\n**C. Usurpation ARP.** Gravité **forte** : `10.20.0.88` tente de se placer au milieu du trafic de l'entrepôt. Proposition : isoler la machine, activer l'inspection ARP dynamique et le DHCP snooping sur les commutateurs.\n\n**D. Imprimante.** `admin:admin` en HTTP, logiciel et version annoncés. Gravité **moyenne** (forte si l'imprimante est joignable depuis d'autres réseaux). Proposition : changer le mot de passe, passer l'interface en HTTPS, la réserver au réseau d'administration, mettre à jour le logiciel.\n\n**E. DNS suspect.** Requêtes à intervalle fixe d'une minute, noms aléatoires, type TXT, toujours vers le même domaine inconnu : balisage (*beaconing*) d'un logiciel malveillant vers son serveur de commande. Gravité **forte**. Proposition : isoler la machine, bloquer le domaine au résolveur, chercher dans les journaux DNS les autres machines qui l'ont interrogé.\n\n**F.** `10.20.0.88`, qui cumule l'usurpation ARP et le balisage DNS : elle est très probablement compromise. On l'**isole du réseau sans l'éteindre** et on alerte l'équipe sécurité (formation « Fondamentaux », module 5).\n\n**À noter.** Le chiffrement n'empêche pas l'analyse : même sans lire le contenu des trames 8 à 10, on aurait pu repérer une destination anormale. Et sans capture, les **journaux du résolveur DNS** auraient suffi à révéler les trames 23 à 26.",
  },
  nettoyage: "Rien à remettre en état. Supprimez les deux fichiers si vous ne souhaitez pas les garder.",
  references: ['wireshark-doc'],
};

const revision = fiches('fiches-r2', [
  ['Usurpation ARP', "Une machine du réseau local prétend être la passerelle et reçoit le trafic des autres : elle se place **au milieu**."],
  ['Faux serveur DHCP', 'Distribue une fausse passerelle ou un faux DNS. Parade : *DHCP snooping* sur les commutateurs.'],
  ['DNSSEC ou DNS chiffré ?', '**DNSSEC** : intégrité des réponses (signature). **DoT / DoH** : confidentialité entre le poste et le résolveur.'],
  ['Ce que TLS protège', 'Le contenu (confidentialité, intégrité) et l\'identité du serveur.'],
  ['Ce que TLS laisse voir', "L'adresse et le port du serveur, le **nom du site** (SNI), les horaires et volumes."],
  ['Le cadenas du navigateur', 'Connexion chiffrée avec le serveur de ce nom. **Pas** une preuve que le site est honnête.'],
  ['Protocoles en clair et remplaçants', 'Telnet → SSH, FTP → SFTP, HTTP → HTTPS, LDAP → LDAPS, SNMP v2c → v3.'],
  ['Authentification « Basic » de HTTP', 'Un simple encodage Base64 de `identifiant:mot de passe`. Lisible par quiconque voit le trafic.'],
  ['Balisage DNS', 'Requêtes régulières vers des sous-domaines aléatoires d\'un même domaine : un logiciel malveillant contacte son serveur.'],
]);

const qz = quiz('quiz-r2', 'Quiz du module 2', 8, [
  q('q1', "Pourquoi une usurpation ARP est-elle possible ?", [
    ["ARP ne vérifie pas qui répond : toute machine du réseau local peut annoncer n'importe quelle adresse", true], ['ARP transmet les mots de passe en clair', false], ['Les adresses MAC sont chiffrées', false], ['ARP ne fonctionne qu\'en Wi-Fi', false],
  ], "ARP a été conçu sans authentification. Les commutateurs administrables peuvent vérifier la cohérence des réponses (inspection ARP dynamique)."),
  q('q2', "Une box 4G branchée par erreur distribue des adresses sur le réseau. Quelle fonction des commutateurs l'aurait neutralisée ?", [
    ['Le *DHCP snooping*, qui n\'accepte les réponses DHCP que sur les ports prévus', true], ['La NAT', false], ['DNSSEC', false], ['Le protocole SNMP', false],
  ], "Le DHCP snooping désigne les ports autorisés à répondre aux demandes DHCP : les autres réponses sont ignorées."),
  q('q3', "Qu'apporte DNSSEC ?", [
    ['La vérification que les réponses DNS n\'ont pas été falsifiées', true], ['Le chiffrement des requêtes DNS', false], ['Le blocage des sites malveillants', false], ['La protection contre l\'hameçonnage', false],
  ], "DNSSEC signe les réponses : il protège leur intégrité. Les requêtes restent lisibles ; c'est le rôle de DoT et DoH de les chiffrer."),
  qm('q4', "Sur une connexion HTTPS, qu'est-ce qui reste visible pour quelqu'un qui observe le réseau ? (plusieurs réponses)", [
    ["L'adresse IP du serveur", true], ['Le nom du site demandé, en général', true], ['Le volume et les horaires des échanges', true], ['Le mot de passe saisi dans le formulaire', false],
  ], "Le contenu est chiffré, mais l'acheminement exige l'adresse, la négociation révèle le nom (SNI), et le transport laisse voir volumes et horaires."),
  vf('q5', "Un site affichant un cadenas dans la barre d'adresse est forcément légitime.", false, "Le cadenas prouve que la connexion est chiffrée avec le serveur de ce nom. Une page d'hameçonnage obtient sans difficulté un certificat pour son propre nom."),
  q('q6', "Votre navigateur affiche une erreur de certificat sur la messagerie de l'entreprise, que vous utilisez tous les jours. Que faites-vous ?", [
    ["Je m'arrête et je préviens le support", true], ['Je clique sur « Continuer quand même », je connais ce site', false], ['Je change de navigateur', false], ['Je vide le cache et je recommence', false],
  ], "C'est ce que voit une victime quand un attaquant est placé au milieu. Passer outre annule les garanties de TLS."),
  q('q7', "Quel est le remplaçant chiffré de Telnet ?", [
    ['SSH', true], ['SFTP', false], ['SNMP v3', false], ['LDAPS', false],
  ], "SSH remplace Telnet pour l'administration à distance ; SFTP, qui s'appuie sur SSH, remplace FTP."),
  q('q8', "Dans une capture, vous lisez `Authorization: Basic YWRtaW46YWRtaW4=`. Qu'en concluez-vous ?", [
    ["L'identifiant et le mot de passe circulent en clair, simplement encodés en Base64", true], ['Le mot de passe est chiffré de façon sûre', false], ["C'est une empreinte du mot de passe, impossible à retrouver", false], ['Rien, c\'est un en-tête technique sans importance', false],
  ], "Le Base64 est un encodage, pas un chiffrement : n'importe qui le décode. Ici : `admin:admin`. Sans HTTPS, c'est lisible par tous."),
  q('q9', "Une machine interroge toutes les minutes des noms comme `q1x9f2a7c3.c2.x7q.example`. Que suggère ce comportement ?", [
    ['Un logiciel malveillant qui contacte son serveur de commande par le DNS', true], ['Une mise à jour normale du système', false], ['Un utilisateur qui navigue beaucoup', false], ['Une panne du résolveur DNS', false],
  ], "Régularité parfaite, noms aléatoires, domaine inconnu : c'est un balisage. Les journaux du résolveur DNS permettent de le repérer."),
  q('q10', "Pourquoi recommande-t-on de désactiver LLMNR et NetBIOS sur les postes Windows ?", [
    ["Un attaquant du réseau local peut répondre à leurs requêtes et récupérer des empreintes de mots de passe", true], ['Ils ralentissent le DNS', false], ['Ils transmettent les fichiers en clair', false], ['Ils sont incompatibles avec IPv6', false],
  ], "Quand le DNS échoue, le poste demande à tout le réseau local ; l'attaquant répond et le poste tente de s'authentifier auprès de lui."),
]);

export default {
  id: 'r2-protocoles',
  titre: 'Les protocoles essentiels et leurs faiblesses',
  resume: "ARP, DHCP, DNS, TLS : ce que chacun garantit, ce qu'il laisse passer et comment on l'attaque. Les protocoles qui transmettent encore des mots de passe en clair, et leurs remplaçants. TP : lire une capture réseau de l'entrepôt de Logivia et y repérer identifiants en clair, usurpation ARP et balisage DNS.",
  objectifs: [
    "Expliquer pourquoi ARP et DHCP permettent de se placer au milieu du trafic, et comment s'en protéger",
    'Décrire les usages offensifs et défensifs du DNS, et ce qu\'apportent DNSSEC, DoT et DoH',
    'Dire ce que TLS protège et ce qu\'il laisse visible',
    'Reconnaître les protocoles en clair et citer leurs remplaçants chiffrés',
    'Lire un extrait de capture réseau et y repérer des anomalies',
  ],
  activites: [local, dns, enClair, remplacants, tp, revision, qz],
};
