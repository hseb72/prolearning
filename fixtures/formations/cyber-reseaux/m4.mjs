import { lecon, texte, encadre, approfondir, refs, q, qm, vf, quiz, fiches, ordre } from '../cyber-fondamentaux/h.mjs';

const exposition = lecon('ce-que-voit-internet', "Ce que voit Internet : la surface d'exposition", 10, [
  texte(`
Tout service joignable depuis Internet est **trouvé**, et vite. Des robots balaient en permanence l'ensemble des adresses IPv4 du monde ; des moteurs de recherche spécialisés indexent ce qu'ils trouvent (nom du logiciel, version, certificat) et permettent de chercher, par exemple, « tous les VPN de tel modèle, dans telle version vulnérable ». Les attaquants s'en servent ; les défenseurs aussi.

La **surface d'exposition** d'une organisation, c'est l'ensemble de ce qu'on peut joindre d'elle depuis Internet. Elle est souvent plus grande que prévu :

- les services prévus : site web, messagerie, VPN ;
- les services oubliés : un serveur de test, une ancienne application, l'interface d'administration d'un pare-feu ;
- les services ouverts par d'autres : une redirection de port sur une box d'agence, un prestataire qui a exposé un accès de maintenance, une caméra qui s'ouvre elle-même vers Internet ;
- les services hébergés ailleurs : chez un hébergeur, dans le nuage, sur un sous-domaine confié à une agence.`),
  encadre('cas', "Chez Logivia : l'inventaire vu de l'extérieur", `
Nadia demande à Julien de dresser la liste de **tout** ce qui répond sur les adresses publiques de Logivia et sur ses noms de domaine. Julien s'attendait à quatre services. Il en trouve onze, dont :

- le **bureau à distance (RDP)** d'un ancien serveur comptable, ouvert par redirection de port « pour un dépannage » ;
- l'**interface d'administration** du pare-feu de l'agence de Lyon, accessible depuis Internet avec un mot de passe d'usine changé… en \`Logivia69\` ;
- un sous-domaine \`promo.logivia.example\` qui pointe vers un hébergeur que Logivia n'utilise plus : n'importe qui pourrait y créer un site à son nom.

Les deux premiers sont fermés dans la journée, le sous-domaine supprimé.`),
  texte(`
### Réduire et tenir l'inventaire

1. **Inventorier** ce qui est exposé : adresses publiques, noms de domaine et sous-domaines, services chez les hébergeurs. Le refaire régulièrement, ou utiliser un service qui le fait en continu.
2. **Fermer** ce qui n'a pas de raison d'être : un service fermé n'a pas besoin d'être mis à jour.
3. **Ne jamais exposer directement** les protocoles d'administration (RDP, SSH, interfaces web d'administration), ni les partages de fichiers, ni les bases de données. On y accède par un VPN ou un bastion.
4. **Mettre à jour en priorité** ce qui reste exposé (formation « Fondamentaux », module 3).
5. **Supprimer** les enregistrements DNS qui pointent vers des ressources abandonnées.`),
  encadre('a_retenir', 'À retenir', `
- Tout service exposé est trouvé en quelques heures par des robots.
- La surface d'exposition dépasse souvent ce qu'on croit : services oubliés, redirections de port, prestataires, sous-domaines abandonnés.
- Inventorier, fermer, ne jamais exposer l'administration, mettre à jour en priorité.`),
  approfondir('Les sous-domaines orphelins', `
Quand un enregistrement DNS (\`promo.logivia.example\`) pointe vers un service d'hébergement que l'organisation a cessé d'utiliser, un tiers peut parfois ouvrir un compte chez ce même hébergeur et revendiquer ce nom : il publie alors un site **sous le domaine de l'organisation**, idéal pour l'hameçonnage. On parle de **prise de contrôle de sous-domaine**. La parade est simple : supprimer l'enregistrement DNS en même temps que le service.

L'ANSSI, dans ses recommandations sur l'interconnexion d'un système d'information à Internet, insiste sur la maîtrise de tout ce qui est exposé et sur le passage obligé par des passerelles maîtrisées.`, ['anssi-interconnexion']),
]);

const distance = lecon('acces-a-distance', 'Accéder à distance : VPN, bastion et au-delà', 12, [
  texte(`
Télétravailleurs, commerciaux en déplacement, prestataires, administrateurs d'astreinte : il faut accéder au système d'information depuis l'extérieur, sans l'exposer.

### Le VPN

Un **[[VPN]]** (réseau privé virtuel) crée un tunnel chiffré entre un appareil et le réseau de l'organisation. Une fois connecté, l'appareil se comporte presque comme s'il était branché au bureau. Les technologies courantes sont **IPsec**, les VPN fondés sur **TLS**, et **WireGuard**, plus récent et plus simple.

Le VPN est indispensable, mais il présente deux faiblesses à connaître :

- c'est un **équipement exposé**, très ciblé : ses failles sont exploitées dans les jours qui suivent leur annonce. Il se met à jour en priorité absolue ;
- une fois connecté, l'utilisateur, ou l'attaquant qui a volé son mot de passe, accède souvent à **tout le réseau**. D'où la double authentification obligatoire, et un filtrage des zones accessibles selon le profil (un commercial n'a pas besoin de la zone d'administration).

### Le bastion d'administration

Les administrateurs et les prestataires de maintenance ont des droits puissants. Leurs accès passent par un **[[bastion]]** : un serveur dédié, dans la zone d'administration, par lequel transitent **toutes** les sessions d'administration.

**Schéma : toutes les sessions d'administration passent par le bastion.**

\`\`\`text

 Administrateur
 ou prestataire
      │ VPN + double
      │ authentification
      ▼
 ┌──────────┐
 │ Bastion  │ journalise,
 │          │ enregistre
 └────┬─────┘
      │ SSH, RDP
  ┌───┼────┐
  ▼   ▼    ▼
 Srv Entr Paie
\`\`\`

Le bastion **authentifie** fortement, **n'autorise** que les machines prévues pour chacun, **journalise** et peut **enregistrer** les sessions. Les serveurs, eux, n'acceptent les connexions d'administration que depuis le bastion. L'accès d'un prestataire s'ouvre pour la durée de l'intervention, puis se referme.`),
  texte(`
### Au-delà du VPN : vérifier chaque accès

L'approche « ne jamais faire confiance par défaut » (*zero trust*, formation « Fondamentaux », module 4) remplace progressivement l'accès au réseau entier par un **accès à chaque application**, décidé à chaque connexion selon l'identité, l'état de l'appareil (à jour, chiffré, géré par l'entreprise) et le contexte. On parle d'accès réseau « zéro confiance » (*ZTNA*). Pour l'utilisateur, l'application est simplement disponible ; pour l'attaquant qui vole un mot de passe, il n'y a plus de réseau à explorer.

### SSH et ses clés

Pour administrer des serveurs Linux et des équipements réseau, on utilise **SSH**. Deux mécanismes protègent la connexion :

- le serveur prouve son identité par sa **clé d'hôte** : à la première connexion, le client affiche son **empreinte** et demande de la confirmer. On la compare à celle publiée par l'administrateur ; une empreinte qui change sans explication signale une machine remplacée… ou un attaquant au milieu ;
- l'utilisateur s'authentifie de préférence par une **paire de clés** : la clé **privée** reste sur son poste, protégée par une phrase de passe ; la clé **publique** est déposée sur les serveurs. Plus de mot de passe à voler sur le réseau ou à deviner. Le TP qui suit vous fait créer une paire de clés.`),
  encadre('a_retenir', 'À retenir', `
- VPN : tunnel chiffré, avec double authentification, mis à jour en priorité, et limité aux zones utiles.
- Bastion : point de passage unique, journalisé, des accès d'administration et de maintenance.
- Zéro confiance : un accès par application, décidé à chaque connexion.
- SSH : vérifier l'empreinte de la clé d'hôte, s'authentifier par clé protégée par une phrase de passe.`),
  approfondir('Pour aller plus loin', `
- L'ANSSI a publié des recommandations sur l'**administration sécurisée** des systèmes d'information (réseau d'administration dédié, postes d'administration, bastions) et sur l'**usage sécurisé d'OpenSSH**.
- Le NIST décrit l'architecture « zéro confiance » dans sa publication SP 800-207.`, ['anssi-admin', 'anssi-openssh', 'nist-zta']),
]);

const wifi = lecon('wifi', 'Le Wi-Fi : invités, entreprise et objets', 8, [
  texte(`
Le Wi-Fi traverse les murs : n'importe qui, sur le parking, peut tenter de s'y connecter ou écouter ce qui y circule. Trois choses comptent.

### Le chiffrement

- **WPA3** est la norme actuelle ; **WPA2** reste acceptable avec une configuration correcte. Les anciens WEP et WPA ne protègent plus rien.
- Avec une **clé partagée** (le même mot de passe pour tous, mode « personnel »), quiconque la connaît peut rejoindre le réseau ; elle finit affichée sur un post-it, et la changer oblige à reconfigurer tous les appareils. Si on l'utilise, elle est longue et on la change au départ d'un salarié ou d'un prestataire.
- En mode **entreprise** (802.1X), chaque personne ou chaque appareil s'authentifie avec ses propres identifiants ou un **certificat**. On peut retirer un accès sans toucher aux autres, et savoir qui est connecté.

### La séparation des réseaux

Un même équipement Wi-Fi diffuse plusieurs réseaux, chacun rattaché à sa zone (module 3) :

- un réseau **entreprise** pour les appareils gérés ;
- un réseau **invités**, Internet seulement, appareils isolés entre eux ;
- un réseau dédié pour les **objets** (terminaux, imprimantes, capteurs), avec des flux minimaux.

### Les faux points d'accès

Un attaquant peut diffuser un réseau qui porte le même nom que celui de l'entreprise ou d'un lieu public (\`Logivia-Invites\`, \`Gare-WiFi-Gratuit\`). Les appareils s'y connectent parfois automatiquement. En mode entreprise, les appareils vérifient le **certificat** du réseau avant de s'authentifier, ce qui déjoue ce piège ; sur un Wi-Fi public, le **VPN** protège les échanges.`),
  encadre('cas', "Chez Logivia : le Wi-Fi de l'entrepôt", `
Les terminaux de l'entrepôt se connectaient à un réseau Wi-Fi à clé partagée, que tous les intérimaires connaissaient. Julien les fait passer en mode entreprise, avec un **certificat** installé sur chaque terminal : un terminal perdu ou volé se révoque individuellement, et le mot de passe affiché dans le local de pause ne sert plus à rien.`),
  encadre('a_retenir', 'À retenir', `
- WPA3, ou WPA2 bien configuré ; jamais WEP ni WPA.
- Le mode entreprise (802.1X, certificats) permet de retirer un accès individuellement.
- Un réseau Wi-Fi par zone : entreprise, invités, objets.
- Sur un Wi-Fi public, VPN ou partage de connexion du téléphone.`),
  approfondir('Les recommandations Wi-Fi', `
L'ANSSI a publié des recommandations de sécurité relatives aux réseaux Wi-Fi : choix du mode d'authentification, séparation des réseaux, configuration des postes clients, durcissement des bornes et du contrôleur. Elles recommandent notamment le mode entreprise pour les réseaux internes.`, ['anssi-wifi']),
]);

const ordreBastion = ordre('intervention-prestataire', "L'intervention d'un prestataire, dans l'ordre", 3,
  "Le prestataire de maintenance des terminaux doit intervenir sur un serveur de l'entrepôt. Remettez les étapes dans l'ordre.", [
    "Logivia ouvre l'accès du prestataire pour la durée prévue de l'intervention",
    'Le prestataire se connecte au VPN avec sa double authentification',
    "Il ouvre sa session sur le bastion, qui ne l'autorise que vers le serveur concerné",
    'Il intervient en SSH ; le bastion journalise et enregistre la session',
    "Logivia referme l'accès et vérifie le journal de l'intervention",
  ], "L'accès n'existe que pendant l'intervention, passe par des contrôles successifs (VPN, double authentification, bastion), ne mène qu'au serveur prévu, et laisse une trace complète.");

const tp = {
  id: 'tp-cles-ssh',
  type: 'pratique',
  titre: 'TP : créer une paire de clés SSH et lire son empreinte',
  dureeEstimeeMinutes: 15,
  objectif: "À la fin de ce TP, vous saurez **créer une paire de clés SSH** protégée par une phrase de passe, distinguer la **clé privée** (à ne jamais partager) de la **clé publique** (à déposer sur les serveurs), et **lire l'empreinte** d'une clé pour la comparer à une empreinte attendue. C'est le même geste que celui qui permet de vérifier l'identité d'un serveur à la première connexion.",
  environnement: "- Un terminal avec le client OpenSSH : il est installé par défaut sous macOS, sous la plupart des distributions Linux, et sous Windows 10 et 11 (commande `ssh-keygen` dans PowerShell). Aucun droit d'administrateur n'est nécessaire.\n- Aucun serveur n'est nécessaire : vous ne vous connectez nulle part.\n- Pour ne **pas toucher à vos éventuelles clés existantes**, vous travaillez dans un dossier vide créé pour l'occasion, avec un nom de fichier dédié (`tp-logivia`).",
  etapes: [
    {
      titre: 'Créer un dossier de travail',
      markdown: "```bash\nmkdir tp-ssh\ncd tp-ssh\n```\n\nLa commande est la même sous PowerShell, macOS et Linux.",
      resultat: "Vous êtes dans un dossier `tp-ssh` vide (`ls` n'affiche rien).",
    },
    {
      titre: 'Générer la paire de clés',
      markdown: "```bash\nssh-keygen -t ed25519 -f tp-logivia -C \"tp-logivia\"\n```\n\n- `-t ed25519` choisit un algorithme moderne, aux clés courtes et robustes ;\n- `-f tp-logivia` donne le nom du fichier, dans le dossier courant ;\n- `-C` ajoute un commentaire qui aide à reconnaître la clé.\n\nQuand la commande demande une **phrase de passe** (*passphrase*), saisissez-en une, par exemple quatre ou cinq mots, puis confirmez-la. Rien ne s'affiche pendant la saisie : c'est normal.",
      resultat: "La commande affiche « Your identification has been saved in tp-logivia », « Your public key has been saved in tp-logivia.pub », puis une empreinte qui commence par `SHA256:` et un petit dessin en caractères (*randomart*).",
    },
    {
      titre: 'Comparer la clé privée et la clé publique',
      markdown: "Listez le dossier, puis affichez la **clé publique** :\n\n```bash\nls\ncat tp-logivia.pub\n```\n\nSous PowerShell, `cat` fonctionne aussi. N'affichez pas la clé privée : en situation réelle, elle ne quitte jamais votre poste et ne se copie nulle part, pas même dans un ticket ou un e-mail.",
      resultat: "Deux fichiers : `tp-logivia` (clé privée) et `tp-logivia.pub` (clé publique). La clé publique tient sur une ligne : `ssh-ed25519 AAAA… tp-logivia`. C'est cette ligne qu'on dépose sur un serveur, dans le fichier `authorized_keys` du compte.",
    },
    {
      titre: "Lire l'empreinte de la clé",
      markdown: "```bash\nssh-keygen -lf tp-logivia.pub\n```\n\nComparez le résultat à l'empreinte affichée à l'étape 2.",
      resultat: "La commande affiche `256 SHA256:… tp-logivia (ED25519)`, avec la même empreinte qu'à l'étape 2. C'est cette valeur qu'un administrateur compare quand il dépose une clé, et que le client SSH affiche pour la clé d'un serveur à la première connexion.",
    },
    {
      titre: 'Vérifier que la phrase de passe protège la clé privée',
      markdown: "Demandez à `ssh-keygen` de recalculer la clé publique à partir de la clé privée :\n\n```bash\nssh-keygen -y -f tp-logivia\n```",
      resultat: "La commande demande la phrase de passe. Avec la bonne, elle affiche la même ligne que `tp-logivia.pub`. Avec une mauvaise, elle refuse : sans la phrase de passe, la clé privée volée est inutilisable.",
    },
  ],
  verification: [
    { id: 'v1', texte: "J'ai créé une paire de clés ed25519 protégée par une phrase de passe" },
    { id: 'v2', texte: "Je sais quel fichier est la clé privée et lequel est la clé publique" },
    { id: 'v3', texte: "J'ai lu l'empreinte SHA256 de la clé et constaté qu'elle est identique à celle affichée à la création" },
    { id: 'v4', texte: "J'ai vérifié que la clé privée ne s'utilise pas sans sa phrase de passe" },
    { id: 'v5', texte: "Je sais qu'à la première connexion à un serveur, on compare l'empreinte de sa clé d'hôte à celle publiée par l'administrateur" },
  ],
  solution: {
    titre: 'Explications et dépannage',
    markdown: "**Pourquoi des clés plutôt qu'un mot de passe ?** La clé privée ne circule jamais : le serveur envoie un défi que seul le détenteur de la clé privée sait signer. Rien à intercepter, rien à deviner, et une clé se révoque en retirant une ligne du fichier `authorized_keys`.\n\n**La phrase de passe** chiffre la clé privée sur le disque. Pour ne pas la retaper sans cesse, on utilise l'**agent SSH** (`ssh-agent`), qui la garde déverrouillée en mémoire pendant la session.\n\n**La clé d'hôte du serveur.** À la première connexion, le client affiche par exemple :\n\n```text\n\nThe authenticity of host\n'srv-entrepot' can't be\nestablished.\nED25519 key fingerprint is\nSHA256:…\nAre you sure you want to\ncontinue connecting?\n```\n\nOn ne répond `yes` qu'après avoir comparé l'empreinte à celle communiquée par l'administrateur. Si, plus tard, le client affiche « REMOTE HOST IDENTIFICATION HAS CHANGED », on s'arrête et on prévient : soit le serveur a été réinstallé, soit quelqu'un s'est placé au milieu.\n\n**Dépannage.**\n\n- *`ssh-keygen` introuvable sous Windows* : le client OpenSSH est une fonctionnalité facultative de Windows, normalement présente ; votre organisation l'a peut-être retirée. Demandez à votre support.\n- *« Saving key failed: No such file or directory »* : vérifiez que vous êtes bien dans le dossier `tp-ssh`.",
    references: ['openssh-keygen'],
  },
  nettoyage: "Ces clés ne servent qu'au TP : supprimez le dossier.\n\n**macOS et Linux**\n\n```bash\ncd ..\nrm -r tp-ssh\n```\n\n**Windows PowerShell**\n\n```bash\ncd ..\nRemove-Item -Recurse tp-ssh\n```",
  references: ['anssi-openssh', 'openssh-keygen'],
};

const revision = fiches('fiches-r4', [
  ["Surface d'exposition", 'Tout ce qu\'on peut joindre de l\'organisation depuis Internet, y compris les services oubliés et ceux des prestataires.'],
  ['Ce qui ne s\'expose jamais directement', 'Administration (RDP, SSH, interfaces web), partages de fichiers, bases de données.'],
  ['Sous-domaine orphelin', 'Un nom qui pointe vers un hébergement abandonné : un tiers peut s\'en emparer. On supprime l\'enregistrement DNS avec le service.'],
  ['Les deux faiblesses du VPN', 'Équipement exposé très ciblé (à mettre à jour en priorité) ; accès souvent trop large une fois connecté.'],
  ['Bastion', 'Point de passage unique et journalisé de toutes les sessions d\'administration et de maintenance.'],
  ['Zéro confiance (ZTNA)', 'Un accès par application, décidé à chaque connexion selon l\'identité, l\'appareil et le contexte.'],
  ['Clé SSH privée et publique', 'La **privée** reste sur le poste, protégée par une phrase de passe ; la **publique** se dépose sur les serveurs.'],
  ['« REMOTE HOST IDENTIFICATION HAS CHANGED »', 'On s\'arrête et on prévient : serveur réinstallé ou attaquant au milieu.'],
  ['Wi-Fi en mode entreprise', '802.1X : chaque personne ou appareil s\'authentifie individuellement, souvent par certificat.'],
]);

const qz = quiz('quiz-r4', 'Quiz du module 4', 8, [
  q('q1', "Combien de temps faut-il, en général, pour qu'un service nouvellement exposé sur Internet soit repéré par des robots ?", [
    ["Quelques heures, voire moins", true], ['Plusieurs mois', false], ['Jamais, s\'il n\'a pas de nom de domaine', false], ['Seulement si quelqu\'un publie son adresse', false],
  ], "Des robots balaient en permanence toutes les adresses IPv4. Un service exposé est trouvé très vite, avec ou sans nom de domaine."),
  qm('q2', "Lesquels de ces services ne doivent pas être exposés directement sur Internet ? (plusieurs réponses)", [
    ['Le bureau à distance (RDP) d\'un serveur', true], ["L'interface web d'administration d'un pare-feu", true], ['Le site vitrine de l\'entreprise', false], ['Une base de données', true],
  ], "Administration, bases de données et partages de fichiers s'atteignent par un VPN ou un bastion. Le site vitrine, lui, est fait pour être public."),
  q('q3', "Qu'est-ce qu'un sous-domaine orphelin ?", [
    ["Un nom de l'organisation qui pointe vers un hébergement abandonné, dont un tiers peut s'emparer", true], ['Un sous-domaine sans certificat', false], ['Un sous-domaine qui ne répond plus', false], ['Un sous-domaine créé par un salarié parti', false],
  ], "Le tiers ouvre un compte chez l'hébergeur et publie sous le nom de l'organisation. Parade : supprimer l'enregistrement DNS en même temps que le service."),
  q('q4', "Une faille critique est annoncée dans le modèle de VPN de l'entreprise. Pourquoi est-ce particulièrement urgent ?", [
    ['Le VPN est exposé à Internet et ce type d\'équipement est exploité dans les jours qui suivent', true], ['Les VPN ne reçoivent jamais de correctifs', false], ['Ce n\'est pas plus urgent qu\'une faille sur un poste', false], ['Parce que le VPN chiffre les données', false],
  ], "Équipement exposé, faille connue : c'est la priorité absolue des mises à jour."),
  q('q5', "Quel est le rôle d'un bastion d'administration ?", [
    ["Faire passer toutes les sessions d'administration par un point unique qui authentifie, autorise et journalise", true], ['Remplacer le pare-feu', false], ['Héberger le site web', false], ['Stocker les sauvegardes', false],
  ], "Les serveurs n'acceptent l'administration que depuis le bastion, qui sait qui s'est connecté où, quand, et ce qui a été fait."),
  vf('q6', "Une fois connecté au VPN, un utilisateur doit pouvoir joindre toutes les zones du réseau, pour éviter les tickets.", false, "On limite les zones accessibles selon le profil. Un mot de passe volé ne doit pas ouvrir tout le réseau."),
  q('q7', "En SSH, que doit-on garder secret ?", [
    ['La clé privée, protégée par une phrase de passe', true], ['La clé publique', false], ["L'empreinte de la clé", false], ['Le commentaire de la clé', false],
  ], "La clé publique se dépose sur les serveurs, l'empreinte sert à la vérifier. Seule la clé privée doit rester secrète."),
  q('q8', "Votre client SSH affiche « REMOTE HOST IDENTIFICATION HAS CHANGED » pour un serveur que vous utilisez souvent. Que faites-vous ?", [
    ["Je m'arrête et je préviens l'administrateur avant de continuer", true], ['Je supprime l\'ancienne empreinte et je me reconnecte', false], ['J\'ignore, c\'est fréquent', false], ['Je change ma clé privée', false],
  ], "Soit le serveur a été réinstallé (l'administrateur le confirmera), soit quelqu'un se fait passer pour lui."),
  q('q9', "Quel avantage le Wi-Fi en mode entreprise (802.1X) a-t-il sur une clé partagée ?", [
    ['Chaque personne ou appareil s\'authentifie individuellement, et on peut retirer un accès sans toucher aux autres', true], ['Il est plus rapide', false], ['Il ne demande aucune configuration', false], ['Il remplace le VPN', false],
  ], "Avec une clé partagée, un départ oblige à changer la clé partout ; en mode entreprise, on révoque un compte ou un certificat."),
  q('q10', "Que change l'approche « zéro confiance » (ZTNA) par rapport au VPN classique ?", [
    ["L'accès se fait application par application, décidé à chaque connexion, au lieu d'un accès au réseau entier", true], ['Il n\'y a plus d\'authentification', false], ['Tout le trafic passe en clair', false], ['Le pare-feu devient inutile', false],
  ], "On vérifie l'identité, l'appareil et le contexte pour chaque application : un mot de passe volé ne donne plus un réseau à explorer."),
]);

export default {
  id: 'r4-acces-et-exposition',
  titre: 'Accès à distance et exposition sur Internet',
  resume: "Ce que voit Internet de l'organisation et comment réduire cette surface ; les accès à distance maîtrisés : VPN, bastion d'administration, zéro confiance, SSH et ses clés ; un Wi-Fi séparé et bien authentifié. TP : créer une paire de clés SSH et lire son empreinte.",
  objectifs: [
    "Décrire la surface d'exposition d'une organisation et la façon de la réduire",
    'Expliquer le rôle et les limites du VPN',
    "Expliquer le rôle d'un bastion d'administration",
    "Créer une paire de clés SSH et vérifier une empreinte",
    'Choisir une configuration Wi-Fi adaptée à chaque usage',
  ],
  activites: [exposition, distance, wifi, ordreBastion, tp, revision, qz],
};
