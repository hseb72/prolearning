import { lecon, texte, encadre, approfondir, refs, q, qm, vf, quiz, fiches, association, ordre } from '../cyber-fondamentaux/h.mjs';

const couches = lecon('couches-et-adresses', 'Couches, adresses et ports : le minimum à savoir', 12, [
  encadre('cas', 'Logivia, suite', `
Vous retrouvez **Logivia**, le transporteur fictif de la formation « Fondamentaux de la cybersécurité ». Après le premier semestre, Nadia Benali, la responsable de la sécurité, s'attaque au **réseau** : il a grandi au fil des années, sans plan d'ensemble.

- **Julien Roche**, administrateur systèmes et réseaux, le connaît par cœur, mais il est seul.
- **Hugo Perrin**, alternant, rejoint l'équipe pour un an. Il a de bonnes bases en développement, moins en réseau : il pose les questions que vous vous posez peut-être.
- **Karim Haddad**, chef d'équipe à l'entrepôt de Mâcon, dont les terminaux portables passent par le Wi-Fi.
- **Léa Fontaine**, qui développe le portail de suivi des colis, hébergé chez un prestataire.`),
  texte(`
Hugo demande à Julien par où commencer. Réponse : « Par savoir **qui parle à qui, et comment**. Tout le reste en découle. »

### Un réseau, c'est un empilement de couches

Pour qu'une information aille d'une machine à une autre, plusieurs mécanismes se superposent. Chacun ne s'occupe que de sa partie et s'appuie sur celui du dessous. On utilise en pratique le modèle **TCP/IP**, en quatre couches :

| Couche | Rôle | Exemples | Adresse utilisée |
|---|---|---|---|
| **Application** | Ce que veut faire le logiciel | HTTP, DNS, SMTP, SSH | Un nom (\`portail.logivia.example\`) |
| **Transport** | Une conversation entre deux programmes | TCP, UDP | Un **port** (443, 53…) |
| **Réseau** | Acheminer d'un réseau à l'autre | IP (v4 et v6), ICMP | Une **adresse IP** |
| **Accès au réseau** | Transmettre sur le câble ou les ondes | Ethernet, Wi-Fi | Une **[[adresse MAC]]** |

On parle aussi du modèle **OSI**, en sept couches, surtout pour le vocabulaire : on dit d'un pare-feu qu'il filtre « en couche 3 » (adresses IP) ou « en couche 7 » (contenu applicatif).

**Schéma : chaque couche emballe les données de la couche du dessus (encapsulation).**

\`\`\`text

 ┌───────────────────────┐
 │ Données (requête HTTP)│
 └───────────────────────┘
     + en-tête TCP
     (ports source et
      destination)
     + en-tête IP
     (adresses IP)
     + en-tête Ethernet
     (adresses MAC)
         │
         ▼
   sur le câble ou
   par le Wi-Fi
\`\`\`

Pour la sécurité, retenez qu'un équipement ne « voit » que les couches qu'il sait lire : un commutateur regarde les adresses MAC, un routeur les adresses IP, un pare-feu classique les adresses et les ports, un proxy le contenu applicatif.`),
  texte(`
### Les adresses IP

Une adresse **IPv4** s'écrit en quatre nombres de 0 à 255 : \`10.20.0.15\`. Une partie désigne le réseau, le reste la machine ; on l'indique avec un suffixe : \`10.20.0.0/24\` désigne les 256 adresses de \`10.20.0.0\` à \`10.20.0.255\`.

Trois plages sont **privées** : elles ne circulent pas sur Internet et servent à l'intérieur des organisations et des foyers :

- \`10.0.0.0/8\` ;
- \`172.16.0.0/12\` ;
- \`192.168.0.0/16\`.

Pour sortir sur Internet, une machine privée passe par un équipement qui **traduit** son adresse en une adresse publique : c'est la **[[NAT]]**. Effet de bord utile : de l'extérieur, on ne peut pas joindre directement une machine privée… sauf si quelqu'un a ouvert une redirection de port. Attention : la NAT n'est **pas** un dispositif de sécurité en soi, et elle n'empêche rien en sortie.

L'**IPv6** (\`2001:db8::15\`) offre assez d'adresses pour que chaque machine en ait une publique. Elle est souvent activée par défaut sur les postes et les téléphones, même quand personne n'y pense : un réseau « IPv4 seulement » sur le papier peut avoir du trafic IPv6 que personne ne filtre.

### Les ports et les services

Une machine fait tourner plusieurs services. Le **port** (de 0 à 65535) désigne celui à qui l'on parle. Les plus courants ont un numéro convenu :

| Port | Service |
|---|---|
| 22 | SSH (administration à distance chiffrée) |
| 25 | SMTP (envoi d'e-mails entre serveurs) |
| 53 | DNS (traduction des noms en adresses) |
| 80 / 443 | HTTP / HTTPS (web) |
| 445 | SMB (partage de fichiers Windows) |
| 3389 | RDP (bureau à distance Windows) |

Un port « ouvert » sur une machine, c'est un programme qui attend des connexions : **une porte d'entrée possible**. La règle de base est donc simple : **aucun service à l'écoute sans raison, et aucun service accessible de plus loin que nécessaire.**`),
  encadre('a_retenir', 'À retenir', `
- Quatre couches : application, transport (ports), réseau (adresses IP), accès (adresses MAC).
- Plages privées : \`10.0.0.0/8\`, \`172.16.0.0/12\`, \`192.168.0.0/16\`. La NAT n'est pas une protection.
- IPv6 est souvent actif sans qu'on le sache : il faut le filtrer aussi, ou le désactiver en connaissance de cause.
- Un port ouvert est une porte : n'ouvrir que le nécessaire, au plus près.`),
  approfondir('Les plages réservées et la documentation', `
Les plages privées sont définies par la RFC 1918. D'autres plages sont réservées à la **documentation** et aux exemples, et ne sont jamais attribuées : \`192.0.2.0/24\`, \`198.51.100.0/24\` et \`203.0.113.0/24\` en IPv4 (RFC 5737), \`2001:db8::/32\` en IPv6 (RFC 3849). Cette formation les utilise pour les adresses « publiques » de ses exemples, et l'extension \`.example\` pour les noms de domaine : rien de ce que vous lirez ne désigne une vraie machine.

La liste officielle des ports et des services est tenue par l'IANA. Un numéro de port n'est qu'une convention : rien n'empêche un attaquant de faire écouter un serveur web sur le port 53 pour passer un pare-feu peu regardant.`, ['rfc1918', 'iana-ports']),
]);

const tcpUdp = lecon('tcp-udp-et-connexions', 'TCP, UDP et ce qui se passe quand on ouvre un site', 10, [
  texte(`
### Deux façons de converser

- **TCP** établit une **connexion** avant d'échanger. Il garantit que tout arrive, dans l'ordre, et redemande ce qui se perd. Il sert au web, à la messagerie, à SSH, à la plupart des applications.
- **UDP** envoie des messages **sans connexion** ni garantie. C'est plus léger et plus rapide ; il sert au DNS, à la voix et à la vidéo, à la synchronisation de l'heure (NTP), et à certains VPN.

L'ouverture d'une connexion TCP se fait en trois temps, la **poignée de main** :

**Schéma : la poignée de main TCP entre un poste et un serveur.**

\`\`\`text

 Poste            Serveur
   │  SYN            │
   │ ──────────────▶ │
   │  SYN-ACK        │
   │ ◀────────────── │
   │  ACK            │
   │ ──────────────▶ │
   │ connexion établie│
\`\`\`

Cette mécanique a deux conséquences pour la sécurité :

- un **pare-feu à états** retient les connexions établies : il laisse passer les réponses à une connexion sortante autorisée, sans règle supplémentaire ;
- un **balayage de ports** consiste à envoyer des SYN sur de nombreux ports et à noter ceux qui répondent SYN-ACK. C'est ainsi que les robots trouvent, en quelques minutes, un RDP ouvert sur Internet.`),
  texte(`
### Ce qui se passe quand vous ouvrez un site

Hugo tape \`https://portail.logivia.example\` dans son navigateur. En une fraction de seconde :

1. Le poste demande au **DNS** l'adresse IP de \`portail.logivia.example\` (UDP, port 53).
2. Le poste ouvre une **connexion TCP** vers cette adresse, port 443 (poignée de main).
3. Poste et serveur négocient une session **TLS** : le serveur présente son certificat, ils conviennent de clés de chiffrement.
4. Le navigateur envoie sa requête **HTTP**, chiffrée dans la session TLS, et reçoit la page.

Chaque étape est une occasion d'attaque, et une occasion d'observation : la requête DNS révèle le nom du site, la connexion TCP l'adresse du serveur, la négociation TLS le nom demandé et le certificat. Le contenu, lui, est chiffré. Le module 2 détaille ce que chacun protège.`),
  encadre('exemple', 'Chez Logivia : « pourquoi le portail est-il lent le lundi ? »', `
Léa Fontaine soupçonnait le serveur. Julien a regardé les journaux réseau : chaque lundi à 8 h, un logiciel de l'entrepôt ouvrait des milliers de connexions TCP vers le portail sans jamais les refermer proprement. Rien de malveillant, mais la même méthode (qui parle à qui, combien, quand) sert à repérer une attaque. Vous la retrouverez au module 5.`),
  encadre('a_retenir', 'À retenir', `
- TCP : connexion, fiabilité, poignée de main SYN, SYN-ACK, ACK. UDP : messages sans connexion.
- Ouvrir un site : DNS, connexion TCP, négociation TLS, requête HTTP.
- Chaque étape laisse des traces observables, même quand le contenu est chiffré.`),
]);

const ports = association('ports-et-services', 'Ports et services', 3, 'Associez chaque port à son service habituel.', [
  ['22', 'SSH : administration à distance chiffrée'],
  ['25', 'SMTP : envoi d\'e-mails entre serveurs'],
  ['53', 'DNS : traduction des noms en adresses'],
  ['443', 'HTTPS : web chiffré'],
  ['445', 'SMB : partage de fichiers Windows'],
  ['3389', 'RDP : bureau à distance Windows'],
], "Ces numéros sont des conventions, reconnues par tous les outils. Les ports 445 et 3389 n'ont rien à faire ouverts sur Internet : ce sont des cibles privilégiées des robots d'attaque.");

const visite = ordre('ouvrir-un-site', 'Dans quel ordre ?', 3,
  "Remettez dans l'ordre les étapes de l'ouverture de https://portail.logivia.example.", [
    "Le poste demande au DNS l'adresse IP du nom portail.logivia.example",
    'Le poste envoie un SYN vers cette adresse, port 443',
    'Le serveur répond SYN-ACK, le poste confirme par ACK',
    'Le serveur présente son certificat et la session TLS se négocie',
    'Le navigateur envoie la requête HTTP, chiffrée, et reçoit la page',
  ], "Il faut l'adresse avant de se connecter, la connexion avant de chiffrer, et le chiffrement avant d'envoyer la requête : c'est l'empilement des couches, du bas vers le haut.");

const tp = {
  id: 'tp-observer-ses-connexions',
  type: 'pratique',
  titre: 'TP : observer les connexions et les résolutions DNS de son poste',
  dureeEstimeeMinutes: 20,
  objectif: "À la fin de ce TP, vous saurez **lister les connexions réseau** de votre poste et les **services qui y écoutent**, relier une connexion au programme qui l'a ouverte, et **interroger le DNS** pour voir à quelle adresse correspond un nom. Ce sont les gestes de base de tout diagnostic réseau, et de toute investigation.",
  environnement: "- Votre poste de travail, avec un terminal : **PowerShell** sous Windows, **Terminal** sous macOS ou Linux. Aucun droit d'administrateur n'est nécessaire, aucun outil à installer.\n- Un navigateur ouvert sur un site de votre choix.\n- Règle de prudence : vous **observez** uniquement votre propre poste. Ne balayez pas d'autres machines ni le réseau de votre organisation : c'est une action qui doit être autorisée par écrit, même avec de bonnes intentions.\n- Le fichier `releve-connexions.txt`, pour noter vos observations.",
  fichiers: [
    { nom: 'releve-connexions.txt', langage: 'texte', description: 'La grille à remplir au fil des étapes.', contenu: `RELEVE - TP : observer les connexions de son poste

1. CONNEXIONS ETABLIES
   Nombre de connexions etablies ...........................
   Une connexion vers le port 443 : adresse distante .......
   Programme qui l'a ouverte (si visible) ..................

2. SERVICES A L'ECOUTE
   Ports a l'ecoute sur toutes les interfaces (0.0.0.0, ::, *)
   .........................................................
   Ports a l'ecoute seulement en local (127.0.0.1, ::1) ...
   .........................................................
   Un service que vous ne savez pas expliquer ? ............

3. DNS
   Nom interroge ...........................................
   Adresse(s) IPv4 obtenue(s) ..............................
   Adresse(s) IPv6 obtenue(s) ..............................
   Serveur DNS qui a repondu ...............................
` },
  ],
  etapes: [
    {
      titre: 'Lister les connexions établies',
      markdown: "Ouvrez un site dans votre navigateur, puis, dans le terminal :\n\n**Windows PowerShell**\n\n```bash\nGet-NetTCPConnection -State Established | Sort-Object RemotePort | Format-Table LocalPort, RemoteAddress, RemotePort, OwningProcess\n```\n\n**macOS**\n\n```bash\nlsof -nP -iTCP -sTCP:ESTABLISHED\n```\n\n**Linux**\n\n```bash\nss -tnp state established\n```\n\nRepérez une connexion vers le **port 443** (HTTPS) et notez l'adresse distante.",
      resultat: "Plusieurs lignes s'affichent, dont une ou plusieurs vers le port 443 (souvent beaucoup plus que vous ne l'imaginiez : messagerie, synchronisation, mises à jour…). L'adresse distante est publique.",
    },
    {
      titre: 'Relier une connexion à un programme',
      markdown: "Sous **macOS**, `lsof` affiche déjà le nom du programme en première colonne. Sous **Linux**, `ss -p` l'indique pour vos propres programmes.\n\nSous **Windows**, la colonne `OwningProcess` donne un numéro de processus. Retrouvez son nom :\n\n```bash\nGet-Process -Id 1234\n```\n\nRemplacez `1234` par le numéro relevé.",
      resultat: "Vous identifiez le programme (navigateur, client de messagerie, outil de synchronisation…) qui a ouvert la connexion. Certains processus système peuvent rester anonymes sans droits d'administrateur : c'est normal.",
    },
    {
      titre: "Lister les services à l'écoute",
      markdown: "**Windows PowerShell**\n\n```bash\nGet-NetTCPConnection -State Listen | Sort-Object LocalPort | Format-Table LocalAddress, LocalPort, OwningProcess\n```\n\n**macOS**\n\n```bash\nlsof -nP -iTCP -sTCP:LISTEN\n```\n\n**Linux**\n\n```bash\nss -tlnp\n```\n\nDistinguez deux cas :\n\n- un service qui écoute sur `127.0.0.1` ou `::1` n'est joignable **que depuis votre poste** ;\n- un service qui écoute sur `0.0.0.0`, `::` ou `*` est joignable **depuis le réseau**, si le pare-feu du poste le permet.",
      resultat: "Vous obtenez une liste de ports à l'écoute. Sous Windows, on trouve presque toujours 135 et 445 (services Windows) ; ailleurs, souvent des services locaux sur 127.0.0.1. Notez ceux qui écoutent sur toutes les interfaces.",
    },
    {
      titre: 'Interroger le DNS',
      markdown: "Demandez l'adresse d'un nom, par exemple celui du site ouvert à l'étape 1 :\n\n```bash\nnslookup www.wikipedia.org\n```\n\n`nslookup` existe sous Windows, macOS et Linux. Sous PowerShell, vous pouvez aussi utiliser :\n\n```bash\nResolve-DnsName www.wikipedia.org\n```\n\nNotez le serveur DNS qui a répondu (première ligne de `nslookup`) et les adresses obtenues.",
      resultat: "Le serveur DNS de votre réseau répond avec une ou plusieurs adresses IPv4, et souvent aussi IPv6. Pour un grand site, plusieurs adresses ou un nom intermédiaire (« alias ») apparaissent : la même adresse ne sert pas tout le monde.",
    },
  ],
  verification: [
    { id: 'v1', texte: "J'ai listé les connexions établies de mon poste et repéré une connexion vers le port 443" },
    { id: 'v2', texte: "J'ai relié au moins une connexion au programme qui l'a ouverte" },
    { id: 'v3', texte: "J'ai listé les services à l'écoute et distingué ceux qui ne sont joignables que localement" },
    { id: 'v4', texte: "J'ai obtenu l'adresse d'un nom avec nslookup et noté le serveur DNS qui a répondu" },
    { id: 'v5', texte: "Je sais qu'observer mon propre poste est permis, mais que balayer d'autres machines doit être autorisé" },
  ],
  solution: {
    titre: 'Repères et dépannage',
    markdown: "**Pourquoi tant de connexions ?** Un poste moderne en ouvre en permanence : messagerie, agenda, stockage en ligne, mises à jour, télémétrie, extensions du navigateur. C'est pour cela qu'on surveille plutôt les connexions **inhabituelles** (destination nouvelle, port rare, volume anormal) que les connexions en général.\n\n**Les ports 135 et 445 sous Windows** servent aux services de partage et d'administration de Windows. Ils doivent être bloqués par le pare-feu du poste depuis les réseaux non fiables (Wi-Fi public) et ne jamais être exposés à Internet.\n\n**Un service inconnu à l'écoute** : notez le programme et demandez à votre support. Ce n'est pas forcément un problème (un logiciel de visioconférence, un outil de développement), mais c'est exactement le genre de question qu'il faut savoir poser.\n\n**Dépannage.**\n\n- *`Get-NetTCPConnection` introuvable* : vous êtes dans l'invite de commandes classique ; ouvrez PowerShell, ou utilisez `netstat -ano`.\n- *`ss` introuvable sous Linux* : utilisez `netstat -tnp` (paquet `net-tools`).\n- *`nslookup` ne répond pas* : votre réseau impose peut-être un serveur DNS particulier ; notez le message d'erreur et réessayez depuis un autre réseau.",
  },
  nettoyage: "Rien à remettre en état : toutes les commandes de ce TP ne font que lire. Supprimez le relevé si vous ne souhaitez pas le garder.",
  references: ['iana-ports'],
};

const revision = fiches('fiches-r1', [
  ['Les quatre couches TCP/IP', 'Application, transport (ports), réseau (adresses IP), accès au réseau (adresses MAC).'],
  ['Les trois plages IPv4 privées', '`10.0.0.0/8`, `172.16.0.0/12`, `192.168.0.0/16`.'],
  ['La NAT protège-t-elle ?', "Pas en soi : elle masque les adresses internes, mais n'empêche rien en sortie et une redirection de port suffit à exposer un service."],
  ['IPv6 sur un réseau « IPv4 seulement »', 'Souvent actif par défaut sur les postes : à filtrer aussi, ou à désactiver en connaissance de cause.'],
  ['La poignée de main TCP', '**SYN**, **SYN-ACK**, **ACK**.'],
  ['TCP ou UDP ?', 'TCP : connexion et fiabilité (web, SSH). UDP : messages sans connexion (DNS, voix, NTP).'],
  ['Ouvrir un site, dans l\'ordre', 'DNS, connexion TCP, négociation TLS, requête HTTP.'],
  ['Écoute sur 127.0.0.1 ou sur 0.0.0.0 ?', '127.0.0.1 : joignable du poste seul. 0.0.0.0 : joignable depuis le réseau.'],
]);

const qz = quiz('quiz-r1', 'Quiz du module 1', 8, [
  q('q1', "Quelle couche utilise les numéros de port ?", [
    ['La couche transport (TCP, UDP)', true], ['La couche réseau (IP)', false], ["La couche d'accès au réseau (Ethernet, Wi-Fi)", false], ['Aucune, ce sont des conventions du navigateur', false],
  ], "Les ports identifient les programmes qui conversent ; ils figurent dans l'en-tête TCP ou UDP."),
  q('q2', "Laquelle de ces adresses est privée ?", [
    ['`172.20.4.10`', true], ['`172.32.4.10`', false], ['`8.8.8.8`', false], ['`203.0.113.10`', false],
  ], "La plage `172.16.0.0/12` va de 172.16.0.0 à 172.31.255.255. `203.0.113.0/24` est réservée à la documentation, pas aux réseaux privés."),
  vf('q3', "La NAT empêche toute connexion depuis Internet vers les machines internes, donc elle remplace un pare-feu.", false, "La NAT n'est pas conçue pour la sécurité : une redirection de port expose un service, IPv6 peut la contourner, et elle ne filtre rien en sortie."),
  q('q4', "Dans quel ordre se déroule la poignée de main TCP ?", [
    ['SYN, SYN-ACK, ACK', true], ['ACK, SYN, SYN-ACK', false], ['SYN, ACK, FIN', false], ['HELLO, CERT, DONE', false],
  ], "Le poste demande (SYN), le serveur accepte (SYN-ACK), le poste confirme (ACK)."),
  q('q5', "Quel protocole utilise principalement UDP ?", [
    ['DNS', true], ['SSH', false], ['HTTPS en HTTP/1.1', false], ['SMB', false],
  ], "Les requêtes DNS courantes passent en UDP sur le port 53 ; SSH, SMB et HTTP/1.1 utilisent TCP."),
  qm('q6', "Lesquels de ces services ne devraient jamais être exposés directement sur Internet ? (plusieurs réponses)", [
    ['SMB (445)', true], ['RDP (3389)', true], ['Le site web public en HTTPS (443)', false], ['Une base de données PostgreSQL (5432)', true],
  ], "Partage de fichiers, bureau à distance et bases de données sont des services internes, cibles favorites des robots. Seul le site public a vocation à être joint par tous."),
  q('q7', "Un service écoute sur `127.0.0.1:5432`. Qui peut s'y connecter ?", [
    ['Seulement les programmes du poste lui-même', true], ['Toutes les machines du réseau local', false], ["Tout Internet", false], ['Personne', false],
  ], "`127.0.0.1` est l'adresse de bouclage : elle désigne le poste lui-même."),
  vf('q8', "Quand le contenu d'une connexion est chiffré par TLS, on ne peut plus rien observer d'utile sur le réseau.", false, "Le nom demandé au DNS, l'adresse et le port du serveur, le volume et l'horaire des échanges restent visibles. C'est précieux pour la détection."),
  q('q9', "Un robot envoie des SYN sur des milliers de ports d'une adresse et note ceux qui répondent. Comment s'appelle cette technique ?", [
    ['Un balayage de ports', true], ['Une attaque par saturation', false], ["Un empoisonnement DNS", false], ['Une usurpation ARP', false],
  ], "C'est un balayage de ports (*port scan*) : il révèle les services à l'écoute. Les robots balaient Internet en permanence."),
  q('q10', "Pourquoi faut-il penser à IPv6 sur un réseau prévu « en IPv4 seulement » ?", [
    ['Les postes l\'activent souvent par défaut, et un trafic non filtré peut passer à côté des règles', true], ['IPv6 est toujours plus vulnérable qu\'IPv4', false], ['IPv6 désactive le pare-feu du poste', false], ["Ce n'est pas nécessaire", false],
  ], "Le risque n'est pas IPv6 en soi, mais un protocole actif que personne ne surveille ni ne filtre."),
]);

export default {
  id: 'r1-ce-qui-circule',
  titre: 'Ce qui circule sur un réseau',
  resume: "Le minimum de réseau pour raisonner en sécurité : les couches, les adresses IP et MAC, les ports et les services, TCP et UDP, et ce qui se passe réellement quand on ouvre un site. TP : observer les connexions, les services à l'écoute et les résolutions DNS de son propre poste.",
  objectifs: [
    'Situer un protocole ou un équipement dans les couches du modèle TCP/IP',
    'Reconnaître les plages d\'adresses privées et expliquer les limites de la NAT',
    'Associer les principaux ports à leurs services',
    "Décrire les étapes de l'ouverture d'un site web et ce qu'elles laissent voir",
    "Lister les connexions et les services à l'écoute de son poste",
  ],
  activites: [couches, tcpUdp, ports, visite, tp, revision, qz],
};
