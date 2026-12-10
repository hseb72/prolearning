import { createHash } from 'node:crypto';
import { lecon, texte, encadre, approfondir, refs, q, qm, vf, quiz, fiches, association } from './h.mjs';

const authentification = lecon('s-authentifier', "S'authentifier : mots de passe, gestionnaire et double facteur", 12, [
  texte(`
Un compte volé est la porte d'entrée préférée des attaquants : il ne déclenche aucun antivirus et donne accès à tout ce que la victime peut faire. Protéger ses comptes est donc la mesure la plus rentable de ce module.

### Pourquoi les mots de passe cèdent

- **La réutilisation.** Un site sans rapport avec votre travail se fait voler sa base de comptes. Les attaquants essaient automatiquement les mêmes couples adresse et mot de passe sur des milliers d'autres services : c'est le « bourrage d'identifiants ». Si vous réutilisez un mot de passe, une fuite ailleurs ouvre votre compte ici.
- **L'hameçonnage.** Vous le donnez vous-même sur une fausse page (module 2).
- **La devinette.** Des mots de passe courts ou prévisibles (\`Logivia2026!\`, un prénom suivi d'une année) sont essayés en premier par les outils des attaquants.

### Un bon mot de passe : long, unique, et pas forcément compliqué

La **longueur** compte plus que les symboles. La CNIL, dans sa recommandation de 2022, donne par exemple comme niveau de référence pour un mot de passe seul :

- 12 caractères au moins, mêlant majuscules, minuscules, chiffres et caractères spéciaux ;
- ou une **phrase de passe** d'au moins 7 mots, plus facile à retenir.

Changer de mot de passe tous les trois mois n'est plus recommandé : cela pousse à des variantes prévisibles. On le change **en cas de doute** (fuite, hameçonnage, partage).`),
  encadre('definition', 'Le gestionnaire de mots de passe', `
Un [[gestionnaire de mots de passe]] est un coffre-fort chiffré qui **crée** et **retient** un mot de passe long et différent pour chaque service. Vous n'avez plus qu'un seul secret à retenir : celui du coffre, à protéger par une longue phrase de passe et un second facteur.

Utilisez celui fourni ou autorisé par votre organisation. Bonus : il ne remplit pas automatiquement vos identifiants sur une fausse page, car l'adresse ne correspond pas. C'est un excellent détecteur d'hameçonnage.`),
  texte(`
### La double authentification

La [[double authentification]] (on parle aussi d'authentification multifacteur, MFA) combine deux preuves de nature différente :

- **ce que je sais** : un mot de passe, un code ;
- **ce que je possède** : un téléphone, une clé de sécurité ;
- **ce que je suis** : une empreinte digitale, le visage.

Un mot de passe volé ne suffit plus. Mais toutes les méthodes ne se valent pas :

| Méthode | Robustesse | Point faible |
|---|---|---|
| Code par SMS | Faible, mais mieux que rien | Détournement de ligne, hameçonnage du code |
| Code d'une application (toutes les 30 s) | Moyenne | Le code peut être saisi sur une fausse page |
| Notification à valider, avec un nombre à recopier | Bonne | Fatigue de validation si le nombre n'est pas exigé |
| **Clé de sécurité FIDO2 ou [[clé d'accès]]** | **Forte, résiste à l'hameçonnage** | Il faut prévoir une clé de secours |

Les clés de sécurité et les clés d'accès (*passkeys*) vérifient l'adresse exacte du site : sur une fausse page, elles ne fonctionnent tout simplement pas. C'est la méthode à privilégier pour les comptes sensibles (administrateurs, finances, messagerie des dirigeants).`),
  encadre('cas', 'Chez Logivia', `
Nadia Benali a fait activer la double authentification sur la **messagerie** et le **VPN** dès son premier mois. Julien Roche et les administrateurs utilisent des clés de sécurité FIDO2. Les autres salariés valident une notification sur leur téléphone, avec un nombre à recopier. Karim Haddad, à l'entrepôt, a été le premier à signaler une demande de validation qu'il n'avait pas déclenchée : son mot de passe avait fuité sur un site de petites annonces où il l'avait réutilisé.`),
  encadre('a_retenir', 'À retenir', `
- Un mot de passe **long et unique** par service, retenu par un **gestionnaire de mots de passe**.
- On change un mot de passe en cas de doute, pas par habitude.
- La **double authentification** partout où c'est possible, en priorité sur la messagerie, le VPN et les comptes d'administration.
- Les clés de sécurité et les clés d'accès résistent à l'hameçonnage ; les codes SMS, non.`),
  approfondir('Ce que disent les références', `
- La **CNIL** a publié en 2022 une recommandation sur les mots de passe, fondée sur une mesure de leur robustesse (l'« entropie ») ; elle donne plusieurs exemples de règles équivalentes selon les mesures qui accompagnent le mot de passe (blocage après plusieurs échecs, second facteur).
- L'**ANSSI** a publié des recommandations sur l'authentification multifacteur et les mots de passe.
- Le **NIST** américain (publication SP 800-63B) déconseille les changements périodiques imposés et les règles de composition arbitraires, et recommande de refuser les mots de passe connus pour avoir fuité.
- L'**alliance FIDO** décrit les clés d'accès, adoptées par les principaux systèmes et navigateurs.`, ['cnil-mots-de-passe', 'anssi-authentification', 'nist-800-63b', 'fido-passkeys']),
]);

const majSauvegardes = lecon('mettre-a-jour-et-sauvegarder', 'Mettre à jour et sauvegarder', 10, [
  texte(`
Deux mesures sans éclat arrêtent une grande partie des attaques ou en limitent les dégâts : les **mises à jour** ferment les portes connues, les **sauvegardes** permettent de repartir.

### Les mises à jour

Accepter les mises à jour de son poste, de son téléphone et de ses applications est un geste de sécurité, pas une contrainte d'informaticien. Côté équipe informatique, on priorise :

1. les équipements **exposés à Internet** (VPN, pare-feu, messagerie, sites web) ;
2. les failles **activement exploitées**, signalées par les alertes du CERT-FR ;
3. les postes de travail et les navigateurs, très exposés aux pages et pièces jointes piégées ;
4. le reste, selon un calendrier régulier.

Un logiciel ou un système **en fin de vie** ne reçoit plus de correctifs : il faut le remplacer, ou à défaut l'isoler du reste du réseau.`),
  texte(`
### Les sauvegardes

Un rançongiciel chiffre tout ce qu'il peut atteindre, **y compris les sauvegardes** s'il y a accès. Les attaquants les cherchent en priorité, comme dans le récit du module 2. La règle de référence est la règle **3-2-1** :

**Schéma : la règle 3-2-1 des sauvegardes.**

\`\`\`text

 3 copies des données
 (l'original + 2 sauvegardes)
        │
 2 supports différents
 (ex. disque et bande,
  ou disque et nuage)
        │
 1 copie hors site
 et déconnectée
 (hors ligne ou immuable)
\`\`\`

La copie **déconnectée** est celle qui sauve : une bande rangée dans un coffre, un disque débranché, ou un stockage « immuable » qui interdit toute modification ou suppression pendant une durée fixée, même à un administrateur.

Enfin, une sauvegarde **qu'on n'a jamais restaurée** n'est qu'un espoir. On teste régulièrement la restauration, et on mesure le temps qu'elle prend.`),
  encadre('exemple', 'Chez Logivia : le test qui a tout changé', `
Julien Roche sauvegardait chaque nuit les serveurs sur un NAS de la salle informatique. À la demande de Nadia, il a tenté de restaurer le serveur du progiciel de gestion sur une machine de test : il a fallu **quatre jours**, car une partie de la configuration n'était pas sauvegardée. Et le NAS était accessible avec le compte administrateur du domaine : un attaquant qui l'obtiendrait effacerait tout.

Logivia a ajouté une copie quotidienne vers un stockage immuable chez un prestataire, avec des identifiants distincts, et planifie un test de restauration chaque trimestre.`),
  encadre('a_retenir', 'À retenir', `
- Acceptez les mises à jour ; côté informatique, les équipements **exposés** et les failles **exploitées** passent en premier.
- Règle **3-2-1**, dont une copie **déconnectée** ou **immuable**.
- Des identifiants de sauvegarde **séparés** des comptes d'administration courants.
- Une restauration **testée** régulièrement.`),
  approfondir('Les sauvegardes face aux rançongiciels', `
Le guide d'hygiène informatique de l'ANSSI et ses publications sur les rançongiciels insistent sur trois points : disposer de sauvegardes **hors ligne**, **protéger** l'infrastructure de sauvegarde comme une ressource critique (comptes dédiés, réseau séparé), et **tester** la restauration. On parle parfois de règle « 3-2-1-1-0 » : une copie hors ligne ou immuable en plus, et zéro erreur lors des tests de restauration.

Pensez aussi à ce qui n'est pas « des fichiers » : la configuration des équipements réseau, les comptes de l'annuaire, la documentation pour tout reconstruire (et une copie papier ou hors réseau des procédures d'urgence).`, ['anssi-hygiene']),
]);

const privilege = lecon('moindre-privilege-et-poste', 'Moindre privilège, poste de travail et nomadisme', 9, [
  texte(`
### Le moindre privilège

Le principe du [[moindre privilège]] est simple : chaque personne, chaque compte, chaque programme n'a **que les droits dont il a besoin**, et seulement le temps nécessaire. Un attaquant qui vole un compte hérite de ses droits : moins un compte peut faire, moins l'attaque va loin.

En pratique :

- les administrateurs ont **deux comptes** : un compte ordinaire pour la messagerie et la bureautique, un compte d'administration réservé aux tâches d'administration, jamais utilisé pour naviguer ou lire ses e-mails ;
- on ne travaille pas au quotidien avec un compte administrateur de son propre poste ;
- pas de **comptes partagés** : on ne saurait plus qui a fait quoi (traçabilité) ;
- les droits sont **revus** régulièrement, et retirés le jour du départ ou du changement de poste.`),
  texte(`
### Le poste de travail

- **Verrouiller** sa session dès qu'on s'éloigne (touches Windows + L, ou Ctrl + Cmd + Q sur Mac).
- Garder le **chiffrement du disque** activé, surtout sur un portable : un portable volé ne doit livrer aucune donnée.
- Ne pas brancher une **clé USB** trouvée ou offerte : c'est une technique d'attaque connue.
- N'installer que des logiciels autorisés, depuis leur source officielle.

### En déplacement et en télétravail

- Sur un Wi-Fi public, utiliser le **VPN** de l'entreprise, ou le partage de connexion de son téléphone.
- Attention aux regards et aux conversations dans le train ou au café ; un filtre de confidentialité sur l'écran aide.
- Ne pas laisser son matériel sans surveillance, même dans une voiture.

### Les outils non autorisés

Copier un document interne dans un service en ligne non validé (traduction, conversion de PDF, assistant d'IA grand public…) revient à le confier à un tiers inconnu. Utilisez les outils fournis par l'entreprise ; en cas de besoin, demandez. Le parcours « IA générative : comprendre et bien utiliser les LLM » traite en détail le cas des assistants d'IA.`),
  encadre('cas', 'Chez Logivia : le compte « entrepot »', `
À l'entrepôt de Mâcon, les terminaux portables se connectaient tous avec un même compte, \`entrepot\`, dont le mot de passe était écrit sur une étiquette. Impossible de savoir qui avait annulé une commande, et un intérimaire parti depuis six mois le connaissait toujours.

Karim Haddad et Julien Roche ont mis en place un badge par personne pour ouvrir une session sur les terminaux. Les droits de chaque équipe sont limités aux fonctions dont elle a besoin.`),
  encadre('a_retenir', 'À retenir', `
- **Moindre privilège** : seulement les droits nécessaires, et un compte d'administration séparé.
- Pas de comptes partagés ; des droits revus et retirés au départ.
- Session verrouillée, disque chiffré, pas de clé USB inconnue.
- Pas de données internes dans des outils non autorisés.`),
  approfondir('Les 42 mesures du guide d\'hygiène', `
Le **guide d'hygiène informatique** de l'ANSSI rassemble 42 mesures, organisées en grands thèmes : sensibiliser et former, connaître le système d'information, authentifier et protéger les accès, sécuriser les postes et le réseau, sécuriser l'administration, gérer le nomadisme, tenir à jour, superviser, auditer et réagir. Il est rédigé pour les responsables informatiques des organisations de toutes tailles ; la plupart des réflexes de ce module en sont issus.

Pour les très petites structures et les particuliers, Cybermalveillance.gouv.fr propose des fiches réflexes plus courtes.`, ['anssi-hygiene', 'cybermalveillance']),
]);

const mesures = association('quelle-mesure-pour-quelle-menace', 'Quelle mesure contre quelle menace ?', 3,
  'Associez chaque situation à la mesure qui la neutralise le mieux.', [
    ['Mon mot de passe a fuité sur un site sans rapport avec mon travail', 'Un mot de passe unique par service, retenu par un gestionnaire'],
    ["Une fausse page de connexion imite parfaitement notre messagerie", "Une clé de sécurité FIDO2 ou une clé d'accès"],
    ['Un rançongiciel chiffre tous les serveurs et le NAS', 'Une copie de sauvegarde déconnectée ou immuable'],
    ['Une faille exploitée est annoncée dans notre VPN', 'Appliquer le correctif en priorité'],
    ["Un attaquant vole le compte d'un administrateur qui lisait ses e-mails", "Un compte d'administration séparé, réservé à l'administration"],
    ["Un portable est oublié dans le train", 'Le chiffrement du disque'],
  ], "Chaque mesure répond à une menace précise : l'unicité contre la réutilisation, FIDO2 contre l'hameçonnage, la copie déconnectée contre le chiffrement des sauvegardes, le correctif contre la faille, la séparation des comptes contre l'élévation de privilèges, le chiffrement contre la perte du matériel.");

// Fichiers du TP : le contenu exact est publié avec son empreinte, calculée ici.
const bon = `LOGIVIA - BON DE LIVRAISON
Numero : BL-2026-118204
Date : 07/12/2026
Expediteur : Logivia, entrepot de Macon
Destinataire : Maison Verdier, 12 rue des Tanneurs, 71000 Macon

Article                         Quantite
Palette cartons demenagement          2
Rouleaux adhesif                     40

Montant a regler a la livraison : 318,00 EUR
`;
const bonRecu = bon.replace('318,00 EUR', '378,00 EUR');
const sha = (s) => createHash('sha256').update(s, 'utf8').digest('hex');
export const empreinteBon = sha(bon);
const sums = `${sha(bon)}  bon-de-livraison.txt\n${sha(bon)}  bon-de-livraison-recu.txt\n`;

const tp = {
  id: 'tp-verifier-une-empreinte',
  type: 'pratique',
  titre: "TP : vérifier l'intégrité d'un fichier avec son empreinte",
  dureeEstimeeMinutes: 15,
  objectif: "À la fin de ce TP, vous saurez **calculer l'empreinte SHA-256** d'un fichier avec les outils déjà présents sur votre ordinateur, la **comparer** à une empreinte publiée, et constater qu'un seul caractère modifié change complètement l'empreinte. C'est ainsi qu'on vérifie qu'un logiciel téléchargé ou un document reçu n'a pas été altéré (critère d'**intégrité**).",
  environnement: "- Un terminal : **Terminal** sous macOS ou Linux, **PowerShell** sous Windows (menu Démarrer, tapez « PowerShell »). Aucune installation n'est nécessaire, aucun droit d'administrateur non plus.\n- Les trois fichiers fournis, téléchargés **dans un même dossier** (par exemple votre dossier Téléchargements) : `bon-de-livraison.txt`, `bon-de-livraison-recu.txt` et `SHA256SUMS`. Utilisez les boutons « Télécharger » ou l'archive de tous les fichiers ; ne les recopiez pas à la main, sinon les empreintes ne correspondront pas.\n- Le contexte : Logivia publie l'empreinte de ses bons de livraison. Un client a reçu par e-mail un bon qu'il trouve étrange et veut savoir s'il est authentique.",
  fichiers: [
    { nom: 'bon-de-livraison.txt', langage: 'texte', description: "Le bon de livraison d'origine, tel que Logivia l'a émis.", contenu: bon },
    { nom: 'bon-de-livraison-recu.txt', langage: 'texte', description: 'Le bon reçu par le client. Semble-t-il identique ?', contenu: bonRecu },
    { nom: 'SHA256SUMS', langage: 'texte', description: "Les empreintes publiées par Logivia : les deux fichiers devraient avoir la même, celle du bon d'origine.", contenu: sums },
  ],
  etapes: [
    {
      titre: 'Se placer dans le dossier des fichiers',
      markdown: "Ouvrez le terminal et placez-vous dans le dossier où vous avez téléchargé les fichiers, puis listez-les. Par exemple, pour le dossier Téléchargements :\n\n```bash\ncd ~/Downloads\nls\n```\n\nSous Windows PowerShell, la commande est la même (`cd ~\\Downloads` puis `ls`). Selon la langue de votre système, le dossier peut s'appeler `Téléchargements` dans l'explorateur mais `Downloads` dans le terminal.",
      resultat: "La liste contient `bon-de-livraison.txt`, `bon-de-livraison-recu.txt` et `SHA256SUMS`.",
    },
    {
      titre: "Calculer l'empreinte du bon d'origine",
      markdown: "Selon votre système :\n\n**Linux**\n\n```bash\nsha256sum bon-de-livraison.txt\n```\n\n**macOS**\n\n```bash\nshasum -a 256 bon-de-livraison.txt\n```\n\n**Windows PowerShell**\n\n```bash\nGet-FileHash -Algorithm SHA256 bon-de-livraison.txt\n```\n\nComparez le résultat à la **première ligne** du fichier `SHA256SUMS` (ouvrez-le dans un éditeur de texte, ou affichez-le avec `cat SHA256SUMS`, ou `Get-Content SHA256SUMS` sous PowerShell). PowerShell affiche l'empreinte en majuscules : c'est la même valeur.",
      resultat: `L'empreinte affichée est \`${sha(bon)}\` (en majuscules sous PowerShell), identique à celle publiée.`,
    },
    {
      titre: "Calculer l'empreinte du bon reçu",
      markdown: "Recommencez avec le second fichier :\n\n```bash\nsha256sum bon-de-livraison-recu.txt\n```\n\n(ou `shasum -a 256 …` sous macOS, `Get-FileHash -Algorithm SHA256 …` sous PowerShell)\n\nComparez avec l'empreinte publiée. Puis ouvrez les deux bons côte à côte dans un éditeur et cherchez la différence.",
      resultat: "L'empreinte est complètement différente de celle publiée, alors que les deux bons ne diffèrent que d'**un seul chiffre** : le montant à régler est passé de 318,00 à 378,00 EUR.",
    },
    {
      titre: 'Laisser l\'outil vérifier pour vous',
      markdown: "Sous **Linux** (et sous macOS avec `shasum -a 256 -c`), un fichier d'empreintes se vérifie en une commande :\n\n```bash\nsha256sum -c SHA256SUMS\n```\n\nSous **Windows PowerShell**, comparez directement avec l'empreinte attendue (copiez-la depuis `SHA256SUMS`) :\n\n```bash\n(Get-FileHash -Algorithm SHA256 bon-de-livraison-recu.txt).Hash -eq 'EMPREINTE_PUBLIÉE'\n```\n\nRemplacez `EMPREINTE_PUBLIÉE` par la valeur de la première ligne de `SHA256SUMS`. La comparaison de PowerShell ignore les majuscules.",
      resultat: "`sha256sum -c` affiche `bon-de-livraison.txt: OK` et `bon-de-livraison-recu.txt: FAILED`, puis un avertissement sur une empreinte qui ne correspond pas. Sous PowerShell, la comparaison affiche `False` pour le bon reçu (et `True` pour le bon d'origine).",
    },
  ],
  verification: [
    { id: 'v1', texte: "J'ai calculé l'empreinte SHA-256 du bon d'origine et elle correspond à celle publiée" },
    { id: 'v2', texte: "J'ai constaté que l'empreinte du bon reçu ne correspond pas" },
    { id: 'v3', texte: "J'ai trouvé la modification : le montant passé de 318,00 à 378,00 EUR" },
    { id: 'v4', texte: "J'ai compris qu'un seul caractère modifié suffit à changer toute l'empreinte" },
    { id: 'v5', texte: "Je sais qu'une empreinte doit être obtenue par un canal de confiance, différent de celui du fichier" },
  ],
  solution: {
    titre: 'Explications et dépannage',
    markdown: `**Ce qu'est une empreinte.** Une fonction de hachage comme SHA-256 transforme n'importe quel fichier en une suite de 64 caractères hexadécimaux. Le même fichier donne toujours la même empreinte ; la moindre modification en donne une tout autre (c'est l'« effet avalanche ») ; et il est en pratique impossible de fabriquer un autre fichier ayant la même empreinte.

**Empreinte attendue** pour \`bon-de-livraison.txt\` : \`${sha(bon)}\`. Empreinte du bon reçu : \`${sha(bonRecu)}\`.

**La limite à connaître.** Une empreinte prouve que le fichier est identique à **celui dont on a publié l'empreinte**. Si un attaquant contrôle le site qui publie à la fois le fichier et l'empreinte, il remplace les deux. L'empreinte doit donc venir d'un **canal de confiance** distinct, ou être **signée** numériquement par l'éditeur (c'est ce que font les distributions Linux et de nombreux éditeurs de logiciels).

**Dépannage.**

- *Toutes les empreintes diffèrent, même celle du bon d'origine* : le fichier a sans doute été recopié à la main ou modifié par un éditeur (fin de ligne, encodage). Téléchargez-le à nouveau avec le bouton « Télécharger ».
- *\`sha256sum\` introuvable sous macOS* : utilisez \`shasum -a 256\`.
- *Fichier introuvable* : vérifiez avec \`ls\` que vous êtes dans le bon dossier ; votre navigateur a pu renommer un fichier téléchargé deux fois (\`bon-de-livraison (1).txt\`).`,
  },
  nettoyage: "Supprimez les trois fichiers du dossier de téléchargement :\n\n```bash\nrm bon-de-livraison.txt bon-de-livraison-recu.txt SHA256SUMS\n```\n\nSous PowerShell, `rm` fonctionne aussi, avec des virgules entre les noms : `rm bon-de-livraison.txt, bon-de-livraison-recu.txt, SHA256SUMS`.",
};

const revision = fiches('fiches-c3', [
  ['Un bon mot de passe', '**Long et unique** par service. Par exemple, une phrase de passe d\'au moins 7 mots.'],
  ['Quand changer un mot de passe ?', 'En cas de **doute** (fuite, hameçonnage, partage), pas tous les trois mois par habitude.'],
  ['Le gestionnaire de mots de passe', 'Crée et retient un mot de passe différent par service. Ne remplit rien sur une fausse page.'],
  ['La double authentification la plus robuste', "Clé de sécurité **FIDO2** ou **clé d'accès** : elle résiste à l'hameçonnage."],
  ['Quelles mises à jour en premier ?', "Les équipements **exposés à Internet** et les failles **activement exploitées**."],
  ['La règle 3-2-1', '3 copies, 2 supports différents, 1 copie hors site et **déconnectée** (ou immuable).'],
  ['Une sauvegarde fiable', "C'est une sauvegarde dont on a **testé la restauration**."],
  ['Moindre privilège', 'Seulement les droits nécessaires. Un compte d\'administration séparé, jamais pour lire ses e-mails.'],
  ['Empreinte SHA-256', "Identique si le fichier est identique ; totalement différente au moindre caractère modifié."],
]);

const qz = quiz('quiz-c3', 'Quiz du module 3', 8, [
  q('q1', "Pourquoi réutiliser un mot de passe est-il dangereux ?", [
    ["Une fuite sur un site permet d'essayer le même mot de passe partout ailleurs", true], ['Un mot de passe utilisé plusieurs fois s\'use', false], ['Les sites le refusent au bout de trois usages', false], ["Ce n'est dangereux que s'il est court", false],
  ], "C'est le bourrage d'identifiants : les attaquants testent automatiquement les couples adresse et mot de passe issus des fuites sur d'autres services."),
  q('q2', "Lequel de ces mots de passe est le plus robuste ?", [
    ['`colis-tilleul-orage-piano-sept-velours-brique`', true], ['`Logivia2026!`', false], ['`P@ssw0rd`', false], ['`Karim1985`', false],
  ], "Une phrase de passe de 7 mots sans lien est longue et imprévisible. Les autres suivent des schémas que les outils des attaquants essaient en premier."),
  vf('q3', "Il est recommandé de changer tous ses mots de passe tous les trois mois, même sans incident.", false, "Les changements imposés à date fixe poussent à des variantes prévisibles. On change un mot de passe en cas de doute ou de fuite."),
  q('q4', "Quelle méthode de double authentification résiste à une fausse page de connexion ?", [
    ["Une clé de sécurité FIDO2 ou une clé d'accès", true], ['Un code reçu par SMS', false], ["Un code à six chiffres d'une application", false], ['Une question secrète', false],
  ], "La clé vérifie l'adresse exacte du site : sur une fausse page, elle ne répond pas. Un code SMS ou d'application peut être recopié par la victime sur la fausse page."),
  qm('q5', "Quelles caractéristiques rendent une sauvegarde utile face à un rançongiciel ? (plusieurs réponses)", [
    ['Une copie déconnectée ou immuable', true], ['Des identifiants distincts des comptes d\'administration courants', true], ['Une restauration testée régulièrement', true], ['Un disque branché en permanence sur le serveur', false],
  ], "Un disque branché en permanence est chiffré ou effacé avec le reste. La copie déconnectée, les identifiants séparés et les tests de restauration font la différence."),
  q('q6', "Un administrateur doit-il lire ses e-mails avec son compte d'administration ?", [
    ['Non : il utilise un compte ordinaire, et réserve le compte d\'administration aux tâches d\'administration', true], ['Oui, cela évite de changer de session', false], ['Oui, si son antivirus est à jour', false], ["Seulement en télétravail", false],
  ], "Un e-mail piégé ouvert avec un compte d'administration donne immédiatement à l'attaquant les droits les plus élevés. C'est l'application du moindre privilège."),
  vf('q7', "Le chiffrement du disque d'un ordinateur portable protège ses données en cas de vol.", true, "Sans le secret de déverrouillage, le disque est illisible. C'est indispensable pour tout matériel nomade."),
  q('q8', "Un collègue veut traduire un contrat client avec un service en ligne gratuit qu'il a trouvé. Que lui conseillez-vous ?", [
    ["D'utiliser l'outil fourni par l'entreprise, ou de demander : un service non validé reçoit une copie du document", true], ["C'est sans risque si le site est en HTTPS", false], ["C'est sans risque s'il retire le nom du client", false], ['De le faire depuis son ordinateur personnel', false],
  ], "Copier un document dans un service non autorisé, c'est le confier à un tiers dont on ignore ce qu'il en fait. Le HTTPS protège le transport, pas l'usage."),
  q('q9', "Vous vérifiez l'empreinte SHA-256 d'un fichier reçu et elle diffère de celle publiée. Qu'en concluez-vous ?", [
    ['Le fichier a été modifié, ou endommagé : il ne faut pas lui faire confiance', true], ['Un écart de quelques caractères est normal', false], ["L'empreinte publiée est sûrement fausse", false], ["Le fichier est sain s'il s'ouvre normalement", false],
  ], "Le moindre changement modifie toute l'empreinte. Une empreinte différente signifie un fichier différent."),
  q('q10', "Le même site publie un logiciel et son empreinte. Un attaquant prend le contrôle du site. La vérification de l'empreinte vous protège-t-elle ?", [
    ["Non : il peut remplacer le fichier et l'empreinte ; il faut une empreinte venant d'un canal de confiance ou une signature", true], ["Oui, toujours", false], ["Oui, si le site est en HTTPS", false], ["Oui, si l'empreinte est en SHA-256 plutôt qu'en MD5", false],
  ], "L'empreinte prouve l'identité avec le fichier de référence, pas l'origine. C'est pourquoi les éditeurs signent leurs fichiers ou leurs empreintes."),
]);

export default {
  id: 'c3-hygiene',
  titre: "Les réflexes d'hygiène numérique",
  resume: "Les mesures de base qui arrêtent la majorité des attaques : des mots de passe longs et uniques avec un gestionnaire, la double authentification, les mises à jour, des sauvegardes qui résistent aux rançongiciels, le moindre privilège et les bons gestes sur le poste de travail et en déplacement. TP : vérifier l'intégrité d'un fichier avec son empreinte.",
  objectifs: [
    'Choisir des mots de passe robustes et utiliser un gestionnaire de mots de passe',
    "Comparer les méthodes de double authentification et privilégier celles qui résistent à l'hameçonnage",
    'Expliquer quelles mises à jour passent en premier et pourquoi',
    'Appliquer la règle de sauvegarde 3-2-1 avec une copie déconnectée, et tester la restauration',
    'Appliquer le moindre privilège et les bons gestes sur le poste et en déplacement',
    "Vérifier l'intégrité d'un fichier avec son empreinte SHA-256",
  ],
  activites: [authentification, majSauvegardes, privilege, mesures, tp, revision, qz],
};
