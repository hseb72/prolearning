import { lecon, texte, encadre, approfondir, refs, q, qm, vf, quiz, fiches, association } from '../cyber-fondamentaux/h.mjs';

const zones = lecon('zones-et-segmentation', 'Découper le réseau en zones', 12, [
  texte(`
Le réseau de Logivia a longtemps été **plat** : postes des bureaux, terminaux de l'entrepôt, serveurs, imprimantes et caméras partageaient le même grand réseau. Pratique : tout le monde voit tout. Dangereux pour la même raison : une machine compromise voit, elle aussi, tout le monde.

Dans l'attaque racontée en formation « Fondamentaux », les attaquants ont exploré le réseau pendant dix jours avant d'atteindre l'annuaire et les sauvegardes. Le **cloisonnement** vise à rendre ce déplacement (le *mouvement latéral*) difficile, lent et visible.

### Le principe : des zones, et des flux autorisés entre elles

On regroupe les machines qui ont le **même niveau de sensibilité** et les **mêmes besoins** dans une zone. Entre les zones, un équipement de filtrage (pare-feu) n'autorise que les échanges nécessaires.

Le plan de Nadia et Julien pour Logivia :

| Zone | Contenu | Adresses |
|---|---|---|
| **Serveurs** | Logiciel de gestion, messagerie interne, fichiers, DNS | \`10.10.0.0/24\` |
| **Entrepôt** | Terminaux portables, imprimantes d'étiquettes | \`10.20.0.0/24\` |
| **Paie et RH** | Serveur de paie, dossiers du personnel | \`10.30.0.0/24\` |
| **Administration** | Postes et bastion des administrateurs | \`10.40.0.0/24\` |
| **Bureaux** | Postes des salariés | \`10.50.0.0/24\` |
| **Invités** | Wi-Fi des visiteurs et des chauffeurs : Internet seulement | \`10.60.0.0/24\` |
| **Zone exposée** ([[DMZ]]) | Ce qui doit être joint depuis Internet : relais de messagerie, frontal du VPN | Adresses dédiées |

**Schéma : les zones de Logivia et le pare-feu qui les relie.**

\`\`\`text

          Internet
             │
       ┌─────┴─────┐
       │ Pare-feu  │──── DMZ
       └─────┬─────┘
   ┌───┬───┬─┴─┬───┬───┐
   │   │   │   │   │   │
 Serv Entr Paie Adm Bur Inv
\`\`\`

### Comment on sépare

- Les **[[VLAN]]** découpent un même équipement physique (commutateur, borne Wi-Fi) en plusieurs réseaux logiques. C'est économique, mais un VLAN seul ne filtre rien : c'est le **pare-feu** entre les VLAN qui applique les règles.
- Pour les zones les plus sensibles (administration, systèmes industriels), on peut aller jusqu'à des équipements physiquement séparés.
- À l'intérieur d'une zone, le **pare-feu de chaque poste** limite aussi ce qui peut lui parler : deux postes de bureau n'ont presque jamais besoin de communiquer directement. On parle de **micro-segmentation**.`),
  encadre('a_retenir', 'À retenir', `
- Un réseau plat laisse une machine compromise voir tout le reste.
- On regroupe par sensibilité et par besoin, et on filtre **entre** les zones.
- Les VLAN séparent, le pare-feu filtre.
- Zones à part pour l'**administration**, les **invités**, et ce qui est **exposé à Internet** (DMZ).`),
  approfondir('Le cas des systèmes industriels et des objets connectés', `
Les automates d'un entrepôt automatisé, les caméras, les badgeuses ou la gestion technique du bâtiment ont souvent des logiciels anciens, rarement mis à jour, parfois impossibles à mettre à jour sans l'accord du fabricant. On ne peut pas les durcir comme un poste ; on les **isole** dans leur propre zone, avec des flux très restreints, et on surveille ces flux de près.

L'ANSSI a publié des recommandations sur l'interconnexion d'un système d'information à Internet, qui décrivent l'architecture d'une passerelle (DMZ, relais, filtrage), et un guide d'hygiène dont plusieurs mesures portent sur le cloisonnement.`, ['anssi-interconnexion', 'anssi-hygiene']),
]);

const parefeu = lecon('regles-de-pare-feu', 'Écrire et relire des règles de pare-feu', 11, [
  texte(`
Un pare-feu examine chaque nouvelle connexion et la compare à une liste de **règles**. Une règle dit : pour telle **source**, vers telle **destination**, sur tel **port et protocole**, **accepter** ou **refuser**.

### Quatre principes

1. **Première correspondance.** Les règles sont lues de haut en bas ; la première qui correspond à la connexion s'applique, les suivantes sont ignorées. Une règle large placée trop haut **masque** les règles plus précises placées en dessous.
2. **Refus par défaut.** La dernière règle refuse tout ce qui n'a pas été explicitement autorisé. On décrit ce qui est permis, pas ce qui est interdit.
3. **Au plus juste.** Une source, une destination et un port précis valent mieux que « tout ». Chaque « tout » dans une règle mérite une justification.
4. **Dans les deux sens.** On filtre ce qui **entre**, mais aussi ce qui **sort** : un serveur de paie n'a aucune raison d'ouvrir une connexion vers Internet. Le filtrage en sortie freine l'exfiltration de données et la communication des logiciels malveillants avec leurs serveurs.

Grâce au suivi des connexions (pare-feu **à états**, module 1), on n'écrit que le sens de l'ouverture : la réponse à une connexion autorisée passe automatiquement.

### La matrice des flux

Avant d'écrire des règles, on rédige la **[[matrice des flux]]** : un tableau de tous les échanges nécessaires, avec leur justification et leur responsable. Elle se tient à jour comme un document de référence, et chaque règle du pare-feu doit pouvoir y être rattachée.

| De | Vers | Service | Pourquoi | Responsable |
|---|---|---|---|---|
| Entrepôt | Serveurs (logiciel d'entrepôt) | HTTPS (443) | Préparation des commandes | Karim Haddad |
| Entrepôt | Serveurs (DNS) | DNS (53) | Résolution des noms | Julien Roche |
| Administration | Toutes les zones | SSH (22), RDP (3389) | Administration | Julien Roche |
| Bureaux | Paie et RH | HTTPS (443) vers l'application de paie seulement | Consultation des bulletins | Sophie Lambert |`),
  encadre('exemple', 'Une règle qui en masque une autre', `
\`\`\`text

 1 accepter Bureaux → Serveurs
            tout
 2 refuser  Bureaux → Fichiers
            port 445
 3 refuser  tout → tout
\`\`\`

La règle 2 voulait interdire l'accès direct au serveur de fichiers (port 445) depuis les bureaux. Mais la règle 1, plus large et placée au-dessus, accepte déjà **tout** trafic des bureaux vers les serveurs : la règle 2 n'est **jamais atteinte**. Les outils de gestion de pare-feu signalent ces règles masquées ; un relecteur attentif aussi.`),
  encadre('attention', 'Les règles « temporaires »', `
« Ouvre tout pour le prestataire, c'est juste le temps de l'intervention. » Ces règles restent en place des années, parce que personne ne se souvient de les retirer. Toute règle exceptionnelle doit porter une **date de fin**, un **demandeur** et une **justification**, et la base de règles doit être **relue** régulièrement.`),
  encadre('a_retenir', 'À retenir', `
- Première correspondance : l'ordre des règles compte.
- Refus par défaut, règles au plus juste, filtrage en entrée **et en sortie**.
- Une matrice des flux justifie chaque règle.
- Pas de règle temporaire sans date de fin ; une relecture régulière.`),
]);

const regles = `PARE-FEU INTERNE LOGIVIA - regles appliquees au trafic de la zone ENTREPOT
Extrait du 1er decembre 2026. Les regles sont lues de haut en bas ;
la premiere qui correspond s'applique.

Zones : SERVEURS 10.10.0.0/24   ENTREPOT 10.20.0.0/24   PAIE 10.30.0.0/24
        ADMIN 10.40.0.0/24      BUREAUX 10.50.0.0/24
Serveurs utiles : 10.10.0.20 logiciel d'entrepot (HTTPS)   10.10.0.53 DNS
                  10.10.0.30 inventaires (FTP aujourd'hui, SFTP disponible sur le port 22)
                  10.10.0.80 proxy de mises a jour (port 3128)

 n  action    source           destination      port/proto  commentaire
 1  accepter  10.20.0.0/24     10.10.0.20       443/tcp     terminaux -> logiciel d'entrepot
 2  accepter  10.20.0.0/24     10.10.0.53       53/udp      DNS
 3  accepter  10.20.0.0/24     10.10.0.30       21/tcp      inventaires en FTP
 4  accepter  tout             10.20.0.0/24     tout        TEMPORAIRE maintenance prestataire (2023)
 5  accepter  10.20.0.0/24     tout             tout        acces Internet des terminaux
 6  refuser   10.20.0.0/24     10.30.0.0/24     tout        pas d'acces de l'entrepot a la paie
 7  refuser   tout             tout             tout        refus par defaut
`;

const tp = {
  id: 'tp-relire-des-regles',
  type: 'pratique',
  titre: "TP : relire et corriger les règles de l'entrepôt",
  dureeEstimeeMinutes: 20,
  objectif: "À la fin de ce TP, vous saurez **relire une base de règles de pare-feu** en appliquant la première correspondance, repérer une **règle masquée**, une **règle temporaire oubliée** et des **ouvertures trop larges**, puis proposer un jeu de règles corrigé, au plus juste.",
  environnement: "- Un éditeur de texte. Aucun pare-feu n'est nécessaire : les règles sont écrites dans un format neutre, sans syntaxe d'un produit particulier.\n- Le fichier `regles-entrepot.txt`, et la matrice des flux de la leçon « Écrire et relire des règles de pare-feu ».\n- Les besoins réels de l'entrepôt : les terminaux utilisent le logiciel d'entrepôt (HTTPS), le DNS interne, l'envoi des inventaires (à passer en SFTP) et récupèrent leurs mises à jour par le **proxy** de mises à jour. Les administrateurs les administrent en SSH depuis la zone d'administration. Rien d'autre.",
  fichiers: [
    { nom: 'regles-entrepot.txt', langage: 'texte', description: "Les règles actuelles du pare-feu pour la zone de l'entrepôt.", contenu: regles },
  ],
  etapes: [
    {
      titre: 'Suivre trois connexions à la main',
      markdown: "Pour chacune des connexions suivantes, lisez les règles de haut en bas et notez **la première règle qui correspond** et la décision :\n\n1. Un terminal `10.20.0.41` vers le logiciel d'entrepôt `10.10.0.20`, port 443.\n2. Un terminal `10.20.0.41` vers le serveur de paie `10.30.0.12`, port 443.\n3. Un poste de bureau `10.50.0.7` vers un terminal `10.20.0.41`, port 3389.",
      resultat: "1. Règle 1, acceptée (c'est voulu). 2. Règle **5**, acceptée : la règle 6 qui devait l'interdire n'est jamais atteinte. 3. Règle **4**, acceptée : n'importe quelle machine peut joindre les terminaux sur n'importe quel port.",
    },
    {
      titre: 'Lister les problèmes',
      markdown: "Relisez chaque règle en vous demandant : est-elle **nécessaire** ? est-elle **au plus juste** ? est-elle **atteignable** ? Notez tous les problèmes trouvés, avec le numéro de la règle.",
      resultat: "Vous trouvez au moins : la règle 4, « temporaire » depuis 2023, qui ouvre tout vers l'entrepôt ; la règle 5, qui ouvre tout en sortie (Internet et toutes les zones internes) ; la règle 6, masquée par la règle 5 ; la règle 3, qui autorise un protocole en clair alors que SFTP est disponible ; l'absence de règle pour l'administration depuis la zone ADMIN (aujourd'hui permise… par la règle 4).",
    },
    {
      titre: 'Écrire le jeu de règles corrigé',
      markdown: "Dans votre éditeur, écrivez une nouvelle liste de règles, dans le même format, qui autorise **exactement** les besoins décrits dans la partie « Prérequis » et rien d'autre. Terminez par le refus par défaut. Pour chaque règle, rédigez un commentaire qui la justifie.",
      resultat: "Votre liste compte six ou sept règles : logiciel d'entrepôt, DNS, inventaires en SFTP (port 22), proxy de mises à jour, administration en SSH depuis ADMIN, refus par défaut. Aucune ne contient « tout » ailleurs que dans le refus par défaut.",
    },
    {
      titre: 'Vérifier en rejouant les connexions',
      markdown: "Rejouez les trois connexions de l'étape 1 sur votre nouvelle liste, puis ajoutez-en deux :\n\n4. Un terminal `10.20.0.41` vers un site Internet `198.51.100.24`, port 443.\n5. Un poste d'administration `10.40.0.5` vers un terminal `10.20.0.41`, port 22.",
      resultat: "1 : acceptée. 2 : refusée par défaut. 3 : refusée par défaut. 4 : refusée (les terminaux passent par le proxy de mises à jour, pas directement par Internet). 5 : acceptée par la règle d'administration.",
    },
  ],
  verification: [
    { id: 'v1', texte: "J'ai appliqué la première correspondance et constaté que la règle 6 n'est jamais atteinte" },
    { id: 'v2', texte: "J'ai identifié la règle temporaire de 2023 comme l'ouverture la plus dangereuse" },
    { id: 'v3', texte: "J'ai remplacé l'accès Internet complet par l'accès au seul proxy de mises à jour" },
    { id: 'v4', texte: "J'ai remplacé FTP par SFTP pour les inventaires" },
    { id: 'v5', texte: "Mon jeu de règles se termine par un refus par défaut et ne contient aucun « tout » ailleurs" },
    { id: 'v6', texte: "J'ai rejoué les cinq connexions de test sur mes règles et obtenu les décisions attendues" },
  ],
  solution: {
    titre: 'Un jeu de règles corrigé',
    markdown: "Les règles 1 à 6 acceptent ; la règle 7 refuse. `u` = UDP, `t` = TCP.\n\n```text\n\n n  de      vers        port\n 1  ENTREP. 10.10.0.20  443 t\n 2  ENTREP. 10.10.0.53  53 u\n 3  ENTREP. 10.10.0.53  53 t\n 4  ENTREP. 10.10.0.30  22 t\n 5  ENTREP. 10.10.0.80  3128 t\n 6  ADMIN   ENTREPOT    22 t\n 7  refuser tout le reste\n```\n\nCommentaires attendus : 1, logiciel d'entrepôt ; 2 et 3, DNS interne (le DNS utilise aussi TCP pour les grandes réponses) ; 4, inventaires en SFTP ; 5, mises à jour par le proxy ; 6, administration depuis la zone dédiée ; 7, refus par défaut, **journalisé** pour repérer ce qui tente de passer.\n\n**Ce qui a disparu, et pourquoi.**\n\n- La règle « temporaire » de 2023 : si le prestataire doit revenir, il passe par l'accès d'administration (bastion, module 4), avec une règle datée.\n- L'accès Internet direct : les terminaux n'en ont pas besoin. Le supprimer bloque aussi un logiciel malveillant qui voudrait contacter son serveur, ou exfiltrer des données.\n- La règle 6 d'origine : inutile, puisque le refus par défaut couvre la paie, et toutes les autres zones.\n- FTP : remplacé par SFTP, qui chiffre identifiants et contenu.\n\n**Avant de déployer.** On vérifie dans les journaux des dernières semaines ce qui passait par les règles 4 et 5, pour ne pas casser un usage légitime oublié de la matrice des flux. Et on prévient Karim : une coupure à l'entrepôt un lundi matin coûte cher.",
  },
  nettoyage: 'Rien à remettre en état. Gardez votre jeu de règles si vous souhaitez le comparer à la solution plus tard.',
  references: ['anssi-interconnexion'],
};

const decisions = association('premiere-correspondance', 'Première correspondance', 4,
  "Avec les règles d'origine du fichier `regles-entrepot.txt` (règles 1 à 7), associez chaque connexion à la règle qui s'applique.", [
    ['Terminal 10.20.0.41 vers 10.10.0.20, port 443', 'Règle 1 : acceptée'],
    ['Terminal 10.20.0.41 vers le DNS 10.10.0.53, port 53/udp', 'Règle 2 : acceptée'],
    ['Terminal 10.20.0.41 vers la paie 10.30.0.12, port 443', 'Règle 5 : acceptée, la règle 6 est masquée'],
    ['Poste de bureau 10.50.0.7 vers un terminal, port 3389', 'Règle 4 : acceptée par la règle « temporaire »'],
    ['Poste de bureau 10.50.0.7 vers la paie 10.30.0.12, port 445', 'Règle 7 : refusée par défaut'],
  ], "La première règle qui correspond l'emporte. Les règles 4 et 5, trop larges, acceptent des connexions que personne ne voulait autoriser, et la règle 6 n'est jamais atteinte. Le poste de bureau vers la paie n'est concerné ni par la règle 4 (destination : l'entrepôt) ni par la règle 5 (source : l'entrepôt) : il tombe sur le refus par défaut.");

const architecture = {
  id: 'logivia-plan-de-zones',
  type: 'scenario',
  titre: 'Logivia : où placer chaque chose ?',
  dureeEstimeeMinutes: 6,
  contexte: "Julien Roche et Hugo Perrin mettent en place le plan de zones de Logivia (leçon « Découper le réseau en zones »). Plusieurs cas ne rentrent pas dans les cases prévues. Vous les aidez à décider.",
  debut: 'n1',
  noeuds: {
    n1: {
      texte: "Les chauffeurs des transporteurs partenaires demandent le Wi-Fi pour consulter leurs tournées pendant le chargement. Où les placer ?",
      choix: [
        { texte: "Sur le Wi-Fi de l'entrepôt, ils travaillent avec les terminaux", points: 0, retour: "Leurs téléphones ne sont pas gérés par Logivia : ils n'ont rien à faire dans la zone des terminaux. Un téléphone infecté y verrait tout le trafic de l'entrepôt.", suivant: 'n2' },
        { texte: "Sur le réseau des invités, qui ne donne accès qu'à Internet", points: 2, retour: "Oui. Le réseau invités est fait pour les appareils qui ne sont pas gérés par Logivia : Internet seulement, et les appareils ne se voient pas entre eux.", suivant: 'n2' },
        { texte: "Sur le réseau des bureaux, c'est le plus simple", points: 0, retour: "Les bureaux accèdent aux serveurs et à certaines applications internes : un appareil inconnu n'a rien à y faire.", suivant: 'n2' },
      ],
    },
    n2: {
      texte: "Léa veut que le portail de suivi des colis, hébergé chez un prestataire, interroge directement la base du logiciel de gestion, dans la zone des serveurs, pour afficher les statuts en temps réel. Que proposez-vous ?",
      choix: [
        { texte: "Ouvrir la base de données sur Internet, avec un bon mot de passe", points: 0, retour: "Une base de données exposée sur Internet est une cible de choix, balayée en permanence par les robots. Le mot de passe ne suffit pas.", suivant: 'n3' },
        { texte: "Exposer en DMZ un service intermédiaire qui ne publie que les statuts nécessaires, et n'autoriser que ce flux vers la base", points: 2, retour: "C'est le rôle de la zone exposée : ce qui doit être joint depuis l'extérieur y est placé, avec le minimum de droits, et un seul flux précis vers l'intérieur. Si le portail est compromis, l'attaquant n'obtient que les statuts.", suivant: 'n3' },
        { texte: "Refuser : aucun lien entre le portail et le système interne", points: 1, retour: "Prudent, mais le besoin métier est réel : il faut le satisfaire de façon maîtrisée plutôt que pousser l'équipe à contourner la règle (exports manuels, copies de la base).", suivant: 'n3' },
      ],
    },
    n3: {
      texte: "Julien administre tout depuis son poste de bureau, qui sert aussi à lire ses e-mails et à naviguer. Il demande que ce poste soit autorisé à joindre toutes les zones en SSH et RDP.",
      choix: [
        { texte: "D'accord, c'est l'administrateur", points: 0, retour: "Un e-mail piégé ouvert sur ce poste donnerait à l'attaquant un accès direct à toutes les zones. C'est le scénario de l'attaque étudiée dans « Fondamentaux ».", suivant: 'fin' },
        { texte: "Administrer depuis un poste ou un bastion de la zone d'administration, sans messagerie ni navigation, et n'autoriser SSH et RDP que depuis cette zone", points: 2, retour: "C'est le principe du réseau d'administration dédié : les accès les plus puissants partent d'un environnement qui ne lit pas d'e-mails et ne navigue pas. Le module 4 présente le bastion.", suivant: 'fin' },
        { texte: "Autoriser son poste, mais seulement en RDP", points: 0, retour: "Le problème n'est pas le protocole, mais l'exposition du poste d'où partent les accès d'administration.", suivant: 'fin' },
      ],
    },
  },
  paliers: [
    { minPoints: 6, etoiles: 3, message: "Excellent : chaque besoin trouve sa place sans ouvrir plus que nécessaire." },
    { minPoints: 3, etoiles: 2, message: "Bonne base. Relisez la place de la DMZ et du réseau d'administration." },
    { minPoints: 0, etoiles: 1, message: "Relisez la leçon « Découper le réseau en zones », puis rejouez." },
  ],
};

const revision = fiches('fiches-r3', [
  ['Pourquoi cloisonner ?', 'Pour freiner, ralentir et rendre visible le **mouvement latéral** d\'un attaquant.'],
  ['VLAN ou pare-feu ?', 'Le **VLAN** sépare les réseaux ; le **pare-feu** filtre entre eux. Un VLAN seul ne filtre rien.'],
  ['DMZ', 'Zone exposée qui accueille ce qui doit être joint depuis Internet, avec des flux minimaux vers l\'intérieur.'],
  ['Première correspondance', 'Les règles sont lues de haut en bas ; la première qui correspond s\'applique. Une règle large peut en **masquer** une autre.'],
  ['Refus par défaut', 'La dernière règle refuse tout : on décrit ce qui est permis.'],
  ['Pourquoi filtrer en sortie ?', 'Pour freiner l\'exfiltration de données et la communication des logiciels malveillants avec leurs serveurs.'],
  ['Matrice des flux', 'Le tableau des échanges nécessaires, justifiés et attribués. Chaque règle doit s\'y rattacher.'],
  ['Règle temporaire', 'Toujours avec une **date de fin**, un demandeur et une justification.'],
  ['Réseau des invités', 'Internet seulement, appareils isolés entre eux. Pour tout appareil non géré.'],
]);

const qz = quiz('quiz-r3', 'Quiz du module 3', 8, [
  q('q1', "Quel est le principal danger d'un réseau plat ?", [
    ['Une machine compromise peut joindre toutes les autres', true], ['Il est plus lent', false], ['Il empêche le Wi-Fi', false], ['Il consomme plus d\'adresses IP', false],
  ], "Sans cloisonnement, le mouvement latéral est libre : l'attaquant explore et atteint les serveurs sensibles sans obstacle."),
  vf('q2', "Placer les terminaux de l'entrepôt dans un VLAN dédié suffit à les isoler des serveurs.", false, "Le VLAN sépare, mais c'est le pare-feu entre les VLAN qui décide ce qui passe. Sans règles, le routeur relie tout."),
  q('q3', "Où placer un service qui doit être joint depuis Internet ?", [
    ['Dans une zone exposée (DMZ), avec des flux minimaux vers l\'intérieur', true], ['Dans la zone des serveurs internes', false], ['Dans la zone d\'administration', false], ['Sur le réseau des invités', false],
  ], "La DMZ limite les conséquences d'une compromission : depuis le service exposé, l'attaquant n'atteint que ce qu'un flux précis permet."),
  q('q4', "Les règles sont lues de haut en bas. La règle 1 accepte « Bureaux vers Serveurs, tout » ; la règle 2 refuse « Bureaux vers serveur de fichiers, port 445 ». Que se passe-t-il pour une connexion d'un poste de bureau vers le serveur de fichiers en 445 ?", [
    ['Elle est acceptée par la règle 1 : la règle 2 est masquée', true], ['Elle est refusée par la règle 2', false], ['Le pare-feu applique la règle la plus précise', false], ['Le pare-feu demande à l\'administrateur', false],
  ], "C'est la première correspondance qui s'applique. Il faut placer les règles précises avant les règles larges, ou éviter les règles larges."),
  qm('q5', "Quelles bonnes pratiques s'appliquent aux règles de pare-feu ? (plusieurs réponses)", [
    ['Un refus par défaut en dernière règle', true], ['Des règles au plus juste : source, destination et port précis', true], ['Un filtrage en sortie aussi', true], ['Une règle « tout autoriser » le temps de régler les problèmes', false],
  ], "Refus par défaut, précision et filtrage dans les deux sens. Les règles « le temps de » restent en place des années."),
  q('q6', "Pourquoi filtrer les connexions **sortantes** d'un serveur de paie ?", [
    ['Pour qu\'un logiciel malveillant ne puisse pas facilement envoyer les données ou contacter son serveur', true], ['Pour économiser de la bande passante', false], ['Ce n\'est pas utile, seules les entrées comptent', false], ['Pour empêcher les mises à jour', false],
  ], "Un serveur interne n'a presque aucune raison d'initier des connexions vers Internet : les bloquer freine l'exfiltration."),
  q('q7', "Qu'est-ce que la matrice des flux ?", [
    ['Le tableau des échanges nécessaires entre zones, avec leur justification et leur responsable', true], ['Un schéma du câblage', false], ['La liste des adresses MAC', false], ['Le journal des connexions refusées', false],
  ], "Elle sert de référence : chaque règle doit s'y rattacher, et elle se relit avec les métiers."),
  q('q8', "Les téléphones des chauffeurs partenaires demandent le Wi-Fi. Où les placer ?", [
    ['Sur le réseau des invités, qui ne donne accès qu\'à Internet', true], ['Sur le réseau de l\'entrepôt', false], ['Sur le réseau des bureaux', false], ['Dans la DMZ', false],
  ], "Un appareil non géré par l'entreprise n'a accès qu'à Internet, sans voir les autres appareils."),
  vf('q9', "Un administrateur peut administrer les serveurs depuis le poste qui lui sert aussi à lire ses e-mails, s'il est prudent.", false, "Les accès d'administration partent d'un environnement dédié, sans messagerie ni navigation : un e-mail piégé ne doit pas pouvoir y mener."),
  q('q10', "Une règle « temporaire » ouvre tout le réseau de l'entrepôt à un prestataire depuis 2023. Que faire ?", [
    ["La supprimer, et prévoir pour le prestataire un accès d'administration encadré et daté", true], ['La garder, au cas où il reviendrait', false], ['La déplacer en fin de liste', false], ['Changer son commentaire', false],
  ], "Une règle sans date de fin ni justification actuelle doit disparaître. Le besoin du prestataire se traite par un accès maîtrisé (module 4)."),
]);

export default {
  id: 'r3-cloisonner',
  titre: 'Cloisonner le réseau',
  resume: "Découper le réseau en zones selon la sensibilité et les besoins, puis n'autoriser que les flux nécessaires : VLAN, pare-feu, DMZ, réseau d'administration, réseau des invités. Comment écrire et relire des règles de pare-feu, et pourquoi filtrer aussi en sortie. TP : relire et corriger les règles de l'entrepôt de Logivia.",
  objectifs: [
    'Expliquer pourquoi un réseau plat facilite le mouvement latéral',
    'Proposer un découpage en zones et y placer serveurs, postes, objets et invités',
    'Distinguer le rôle des VLAN et celui du pare-feu',
    'Appliquer la première correspondance et repérer une règle masquée',
    'Rédiger des règles au plus juste, avec un refus par défaut et un filtrage en sortie',
  ],
  activites: [zones, parefeu, tp, decisions, architecture, revision, qz],
};
