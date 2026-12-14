import { lecon, texte, encadre, approfondir, refs, q, qm, vf, quiz, fiches, association } from '../cyber-fondamentaux/h.mjs';

const pourquoi = lecon('pourquoi-detecter', 'Pourquoi détecter, et quoi', 11, [
  texte(`
Logivia a beaucoup appris depuis les premières formations du cursus : les serveurs sont durcis, les comptes ont un second facteur, le portail est relu et testé. Pourtant, Nadia Benali, la RSSI, pose une question simple au comité de sécurité : « Si quelqu'un entre malgré tout, combien de temps mettrons-nous à le voir ? » Personne ne sait répondre. Les journaux existent, sur chaque serveur, chaque pare-feu, dans le cloud ; personne ne les regarde.

### La prévention échoue toujours un jour

Une protection parfaite n'existe pas : un mot de passe réutilisé, une faille publiée avant son correctif, un prestataire compromis. Ce qui fait la différence entre un incident maîtrisé et une catastrophe, c'est souvent le **temps** : un attaquant qui entre le lundi a besoin de jours, parfois de semaines, pour reconnaître le réseau, voler des comptes d'administration, trouver les sauvegardes et préparer un chiffrement ou une exfiltration. Le **[[temps de présence]]** de l'attaquant avant sa détection se compte encore en jours, voire en semaines, dans beaucoup d'organisations, et une part importante des intrusions est découverte par un tiers (un partenaire, les autorités, ou l'attaquant lui-même, qui réclame une rançon).

La **détection** vise à réduire ce délai : voir l'attaque **pendant** qu'elle se déroule, assez tôt pour l'arrêter.

### Partir des risques, pas des journaux

L'erreur classique : collecter tous les journaux possibles « pour voir », dans un outil coûteux, et attendre que des alertes apparaissent. On se retrouve avec des téraoctets que personne ne sait interroger.

La bonne démarche part de ce qu'on veut voir :

1. **Les scénarios redoutés**, issus de l'analyse des risques (formation « Gouvernance, risques et conformité ») : rançongiciel, vol des données des destinataires, fraude au virement, détournement de colis.
2. Pour chacun, **les étapes observables** de l'attaque : connexion avec un compte volé, élévation de privilèges, déplacement vers les serveurs, accès massif aux données, sortie de données.
3. Pour chaque étape, **la source** qui la montre (journaux de l'annuaire, du VPN, du pare-feu, de l'outil de protection des postes) et **la règle** qui la signale.
4. Pour chaque alerte, **qui** la traite et **comment** (une fiche réflexe).

Cet ensemble (un scénario, ses sources, sa règle, sa réponse) s'appelle un **[[cas d'usage de détection]]**. On commence par quelques cas d'usage bien choisis, qu'on maîtrise, plutôt que par cent règles dont personne ne comprend les alertes.`),
  encadre('exemple', 'Un cas d\'usage, en une fiche', `
- **Scénario** : un attaquant devine le mot de passe d'un compte exposé sur le VPN.
- **Étape observable** : de nombreux échecs d'authentification, sur des comptes différents, depuis une même adresse, puis un succès.
- **Sources** : journaux du VPN, journaux de l'annuaire.
- **Règle** : plus de dix comptes différents en échec depuis une même adresse en dix minutes ; alerte haute si un succès suit.
- **Réponse** : vérifier le compte qui a réussi, couper sa session, changer son mot de passe, bloquer l'adresse.`),
  encadre('a_retenir', 'À retenir', `
- La prévention échoue un jour : ce qui compte, c'est le délai avant de voir l'attaquant.
- Partir des scénarios redoutés, puis des étapes observables, des sources et des règles.
- Un cas d'usage : un scénario, ses sources, sa règle, sa réponse.
- Peu de cas d'usage maîtrisés valent mieux que beaucoup de règles incomprises.`),
  refs('anssi-journalisation', 'nist-csf'),
]);

const attack = lecon('le-langage-commun-mitre-attack', 'Un langage commun : MITRE ATT&CK', 12, [
  texte(`
Pour parler des étapes d'une attaque sans réinventer le vocabulaire, les équipes de détection utilisent **[[MITRE ATT&CK]]**, une base de connaissances publique et gratuite, tenue par l'organisme américain MITRE à partir d'attaques réellement observées.

### Tactiques et techniques

- Une **tactique** est un **objectif** de l'attaquant à une étape : accès initial, exécution, persistance, élévation de privilèges, évasion des défenses, accès aux identifiants, découverte, mouvement latéral, collecte, commande et contrôle, exfiltration, impact.
- Une **technique** est une **façon** d'atteindre cet objectif, avec un identifiant : T1110 *Brute Force* (dont la pulvérisation de mots de passe, T1110.003), T1566 *Phishing*, T1053 *Scheduled Task/Job*, T1486 *Data Encrypted for Impact*.
- Chaque technique décrit les **sources de données** qui permettent de la voir, des **mesures** qui la contrent, et les **groupes** d'attaquants qui l'utilisent.

**Schéma : une intrusion rangée par tactiques.**

\`\`\`text

 ACCÈS INITIAL
 mot de passe deviné (VPN)
      │
      ▼
 PERSISTANCE
 tâche planifiée créée
      │
      ▼
 ACCÈS AUX IDENTIFIANTS
 lecture de la mémoire
      │
      ▼
 MOUVEMENT LATÉRAL
 connexion à d'autres
 serveurs
      │
      ▼
 EXFILTRATION, IMPACT
 envoi des données,
 chiffrement
\`\`\`

### À quoi cela sert

- **Décrire** une alerte ou un incident avec des mots partagés par toute la profession, et par les rapports des CERT et des éditeurs.
- **Cartographier la couverture** : pour chaque technique utile, a-t-on une source et une règle ? Une carte de couleurs montre vite les zones aveugles. Attention : l'objectif n'est **pas** de couvrir les quelque deux cents techniques, mais celles qu'utilisent les attaquants qui visent des entreprises comme la vôtre.
- **Prioriser** à partir du renseignement sur la menace : les rançongiciels qui frappent les transporteurs utilisent tel accès initial et telles techniques de mouvement latéral ; c'est là qu'on commence.

### Les indicateurs et les comportements

Un **[[indicateur de compromission]]** (IOC) est une trace précise d'une attaque connue : une adresse IP, un nom de domaine, l'empreinte d'un fichier. Facile à chercher, mais facile à changer pour l'attaquant : une nouvelle adresse coûte quelques euros. Un **comportement** (« Word lance PowerShell avec une commande encodée », « un compte de service ouvre une session interactive ») est bien plus coûteux à modifier, parce qu'il découle de la façon de travailler de l'attaquant. Plus une détection vise haut dans cette échelle, plus elle dure.`),
  approfondir("La pyramide de la douleur", `
Le chercheur David Bianco a proposé en 2013 de classer les indicateurs selon la **douleur** que leur détection inflige à l'attaquant : empreintes de fichiers (triviales à changer), adresses IP, noms de domaine, traces sur le réseau et les machines, outils, et au sommet les **tactiques, techniques et procédures** (TTP). Détecter une empreinte gêne l'attaquant une minute ; détecter sa façon de voler des identifiants l'oblige à changer de méthode.`, ['pyramide-douleur']),
  encadre('a_retenir', 'À retenir', `
- MITRE ATT&CK : tactiques (objectifs) et techniques (façons de faire), avec leurs sources de données.
- Il sert à décrire, à cartographier la couverture et à prioriser.
- Couvrir les techniques des attaquants qui vous visent, pas toute la matrice.
- Les comportements durent plus longtemps que les indicateurs de compromission.`),
  refs('mitre-attack', 'pyramide-douleur'),
]);

const organisation = lecon('qui-surveille', 'Qui surveille, et avec quels outils', 10, [
  texte(`
### Le centre opérationnel de sécurité

Un **[[SOC]]** (*Security Operations Center*) est l'équipe, les outils et les procédures qui surveillent en continu le système d'information. Il s'organise souvent en niveaux :

| Niveau | Rôle |
|---|---|
| **Niveau 1** | Trier les alertes : vraie ou fausse, grave ou non, à traiter ou à escalader |
| **Niveau 2** | Enquêter sur les alertes escaladées, qualifier l'incident, lancer les premières mesures |
| **Niveau 3** | Les cas complexes, la chasse aux menaces, l'écriture et l'amélioration des règles |

Une surveillance en continu, jour et nuit, demande au moins cinq à six personnes pour un seul poste tenu en permanence. C'est hors de portée de la plupart des entreprises de la taille de Logivia : elles **externalisent** tout ou partie à un prestataire, ou se limitent aux heures ouvrées avec une astreinte.

### Les outils

- Le **[[SIEM]]** (*Security Information and Event Management*) collecte les journaux de toutes les sources, les normalise, les conserve, permet de les interroger et applique les règles de détection. C'est le cœur de la supervision.
- L'**[[EDR]]** (*Endpoint Detection and Response*) surveille en détail les postes et les serveurs (processus, fichiers, connexions), détecte les comportements suspects et permet d'**agir** à distance : isoler une machine du réseau, tuer un processus. Un **XDR** étend cette approche à d'autres sources (messagerie, identités, cloud).
- Les **sondes réseau** (formation « Réseaux et protocoles ») observent les flux.
- La plateforme d'**orchestration** (SOAR) automatise les gestes répétitifs : enrichir une alerte, bloquer une adresse, ouvrir un ticket.

### Externaliser : à quoi faire attention

- **Le périmètre** : quelles sources, quels cas d'usage, quelles heures, quels délais de prise en compte et de notification.
- **Les droits** : le prestataire peut-il seulement prévenir, ou aussi isoler une machine, désactiver un compte ? Qui décide la nuit ?
- **La connaissance du contexte** : le prestataire ne sait pas que le scanner de vulnérabilités tourne le mardi soir, ni que la DAF est en congé au Portugal. Sans ce contexte, il prévient pour rien, ou ne prévient pas.
- **La confiance** : il voit tous vos journaux. En France, l'ANSSI **qualifie** des prestataires de détection des incidents de sécurité (**[[PDIS]]**), selon un référentiel d'exigences ; cette qualification est exigée pour certaines entités et recommandée pour les autres.
- **La réversibilité** : les règles et les journaux doivent pouvoir être récupérés si l'on change de prestataire.`),
  encadre('cas', 'Chez Logivia', `
Nadia retient un modèle mixte : un prestataire surveille jour et nuit les sources les plus importantes (annuaire, VPN, outil de protection des postes, cloud), avec le droit d'isoler un poste ; Julien Roche et Hugo Perrin, l'apprenti, traitent en journée les alertes moins urgentes et tiennent le contexte à jour pour le prestataire.`),
  encadre('a_retenir', 'À retenir', `
- Un SOC : des personnes, des outils, des procédures, souvent en trois niveaux.
- SIEM pour collecter et corréler, EDR pour voir et agir sur les machines.
- Une surveillance jour et nuit est souvent externalisée : périmètre, droits, contexte, confiance, réversibilité.
- En France, l'ANSSI qualifie des prestataires de détection (PDIS).`),
  refs('anssi-pdis'),
]);

const relier = association('relier-technique-et-tactique', 'Relier chaque observation à sa tactique', 4,
  "Voici cinq observations faites pendant une intrusion. Associez chacune à la tactique de MITRE ATT&CK qu'elle illustre.", [
    ['Une tâche planifiée qui relance un programme à chaque démarrage', 'Persistance'],
    ['Une connexion réussie au VPN après une rafale d\'échecs sur de nombreux comptes', 'Accès initial'],
    ["La lecture de la mémoire du processus qui gère l'authentification sous Windows", 'Accès aux identifiants'],
    ['Une connexion du serveur de fichiers vers le serveur de paie avec un compte d\'administration', 'Mouvement latéral'],
    ['2 Go envoyés vers un stockage en ligne inconnu à 3 heures du matin', 'Exfiltration'],
  ], "Ranger chaque observation par tactique aide à reconstituer l'attaque et à repérer les étapes qu'on n'a pas vues.");

const scenario = {
  id: 'logivia-par-ou-commencer',
  type: 'scenario',
  titre: 'Logivia : par où commencer ?',
  dureeEstimeeMinutes: 6,
  contexte: "Le comité de sécurité a accordé à Nadia un budget pour la détection : un SIEM de taille modeste et un prestataire pour la surveillance de nuit. Elle vous demande de l'aider à préparer les premiers choix.",
  debut: 'n1',
  noeuds: {
    n1: {
      texte: 'Quelles sources faut-il raccorder en premier ?',
      choix: [
        { texte: "Toutes les sources disponibles, d'un coup, pour ne rien manquer", points: 0, retour: "Le volume ferait exploser le coût du SIEM, et personne ne saurait quoi chercher dans des téraoctets de journaux non choisis.", suivant: 'n2' },
        { texte: "Celles qui montrent les étapes des scénarios redoutés : annuaire, VPN, outil de protection des postes, journaux d'audit du cloud", points: 2, retour: "Ces sources couvrent l'accès initial, l'usage des comptes et ce qui se passe sur les machines : l'essentiel des attaques par rançongiciel.", suivant: 'n2' },
        { texte: 'Les journaux des applications métier seulement', points: 0, retour: "Utiles plus tard, mais ils ne montrent ni l'accès initial ni les déplacements dans le réseau.", suivant: 'n2' },
      ],
    },
    n2: {
      texte: "Le prestataire propose d'activer d'emblée ses 400 règles standard. Que répondez-vous ?",
      choix: [
        { texte: "D'accord, plus il y a de règles, mieux c'est", points: 0, retour: "Des centaines d'alertes par jour, sans le contexte de Logivia : la fatigue s'installe et les vraies alertes se perdent dans le bruit.", suivant: 'n3' },
        { texte: "Commencer par une dizaine de cas d'usage liés aux scénarios redoutés, les régler pendant un mois, puis élargir", points: 2, retour: "Des alertes comprises, réglées sur le contexte de Logivia, avec une fiche réflexe pour chacune.", suivant: 'n3' },
        { texte: "Aucune règle au début : on regardera les journaux quand il y aura un incident", points: 0, retour: "C'est la situation actuelle : les journaux servent après coup, quand ils n'ont pas déjà été écrasés.", suivant: 'n3' },
      ],
    },
    n3: {
      texte: "La nuit, le prestataire détecte un poste qui chiffre des fichiers. Que doit-il pouvoir faire ?",
      choix: [
        { texte: "Envoyer un courriel à Nadia, qui le lira à 8 h", points: 0, retour: "En six heures, un rançongiciel chiffre tout ce qu'il atteint.", suivant: 'fin' },
        { texte: "Isoler le poste par l'outil de protection, puis appeler l'astreinte selon une procédure écrite et testée", points: 2, retour: "Le geste qui arrête la propagation est fait tout de suite, et la décision suivante revient à Logivia.", suivant: 'fin' },
        { texte: "Éteindre tous les serveurs de Logivia", points: 0, retour: "Disproportionné, et on perd la mémoire des machines, utile à l'enquête. Un droit d'isoler un poste suffit.", suivant: 'fin' },
      ],
    },
  },
  paliers: [
    { minPoints: 6, etoiles: 3, message: "Excellent : des sources choisies, quelques cas d'usage maîtrisés, et le droit d'agir la nuit." },
    { minPoints: 3, etoiles: 2, message: 'Bonne base. Relisez la leçon « Pourquoi détecter, et quoi ».' },
    { minPoints: 0, etoiles: 1, message: 'Relisez les leçons du module, puis rejouez.' },
  ],
};

const revision = fiches('fiches-d1', [
  ['Temps de présence', "Le délai entre l'entrée de l'attaquant et sa détection : ce que la détection doit réduire."],
  ["Cas d'usage de détection", 'Un scénario, ses sources, sa règle, sa réponse.'],
  ['Tactique (ATT&CK)', "L'objectif de l'attaquant à une étape : persistance, mouvement latéral…"],
  ['Technique (ATT&CK)', 'Une façon d\'atteindre l\'objectif, avec un identifiant (T1110…).'],
  ['IOC ou comportement', "L'IOC se change en minutes ; le comportement dure."],
  ['SOC', 'Personnes, outils et procédures de surveillance, en trois niveaux.'],
  ['SIEM et EDR', 'Le SIEM collecte et corrèle ; l\'EDR voit et agit sur les machines.'],
  ['PDIS', "Prestataire de détection qualifié par l'ANSSI."],
]);

const qz = quiz('quiz-d1', 'Quiz du module 1', 8, [
  q('q1', 'Que cherche à réduire la détection ?', [
    ["Le temps entre l'entrée de l'attaquant et le moment où on le voit", true], ['Le nombre de journaux', false], ['Le coût des pare-feu', false], ['Le nombre de mots de passe', false],
  ], "Un attaquant a besoin de temps pour préparer son coup : le voir tôt permet de l'arrêter."),
  q('q2', 'Par quoi commencer pour construire la détection ?', [
    ['Par les scénarios redoutés, leurs étapes observables, puis les sources et les règles', true], ['Par collecter tous les journaux possibles', false], ['Par acheter le SIEM le plus cher', false], ['Par activer toutes les règles disponibles', false],
  ], 'Partir des risques, pas des journaux.', ['anssi-journalisation']),
  q('q3', 'Dans MITRE ATT&CK, quelle est la différence entre tactique et technique ?', [
    ["La tactique est l'objectif de l'attaquant ; la technique, la façon de l'atteindre", true], ["C'est la même chose", false], ['La tactique est un logiciel', false], ['La technique est un groupe d\'attaquants', false],
  ], 'Par exemple : persistance (tactique) par tâche planifiée (technique).', ['mitre-attack']),
  vf('q4', "L'objectif est de couvrir les quelque deux cents techniques de la matrice ATT&CK.", false, "On couvre en priorité les techniques des attaquants qui visent des entreprises comme la sienne."),
  q('q5', "Pourquoi une détection fondée sur un comportement dure-t-elle plus qu'une détection fondée sur une adresse IP ?", [
    ["L'attaquant change d'adresse en quelques minutes, mais change difficilement sa façon de travailler", true], ['Les adresses IP ne sont pas journalisées', false], ['Les comportements sont plus faciles à détecter', false], ['Elle ne dure pas plus', false],
  ], 'Le haut de la pyramide de la douleur.', ['pyramide-douleur']),
  q('q6', 'Que permet un EDR qu\'un SIEM ne fait pas en général ?', [
    ['Agir sur la machine : isoler un poste, tuer un processus', true], ['Conserver les journaux de toutes les sources', false], ['Écrire des politiques de sécurité', false], ['Rien de plus', false],
  ], "Le SIEM collecte et corrèle ; l'EDR voit en détail et agit."),
  qm('q7', 'À quoi faut-il veiller en externalisant la surveillance ? (plusieurs réponses)', [
    ['Les droits du prestataire pour agir la nuit', true], ['La transmission du contexte (exceptions, absences, maintenances)', true], ['La récupération des règles et des journaux en cas de changement', true], ['La couleur des rapports', false],
  ], 'Sans contexte ni droits, le prestataire prévient pour rien, ou trop tard.'),
  q('q8', "Qu'est-ce que la qualification PDIS ?", [
    ["La qualification par l'ANSSI des prestataires de détection des incidents de sécurité", true], ['Un logiciel de détection', false], ['Une norme ISO', false], ['Un format de journal', false],
  ], 'Elle repose sur un référentiel d\'exigences.', ['anssi-pdis']),
  vf('q9', "Une surveillance jour et nuit avec un seul poste tenu en permanence demande environ cinq à six personnes.", true, "Il faut couvrir les nuits, les week-ends, les congés et les absences."),
  q('q10', "Qu'est-ce qu'un indicateur de compromission ?", [
    ["Une trace précise d'une attaque connue : adresse, domaine, empreinte de fichier", true], ['Un compte compromis', false], ['Une alerte du SIEM', false], ['Un rapport d\'audit', false],
  ], 'Utile à rechercher, mais de courte durée de vie.'),
]);

export default {
  id: 'd1-organiser-la-detection',
  titre: 'Organiser la détection',
  resume: "Pourquoi détecter : la prévention échoue un jour, et le temps de présence de l'attaquant fait la différence. Partir des scénarios redoutés pour définir des cas d'usage. MITRE ATT&CK comme langage commun, indicateurs et comportements. Qui surveille et avec quels outils : SOC, SIEM, EDR, externalisation et qualification PDIS. Par où commencer chez Logivia.",
  objectifs: [
    "Expliquer pourquoi le temps de présence de l'attaquant est l'enjeu de la détection",
    "Construire un cas d'usage de détection à partir d'un scénario redouté",
    'Décrire une attaque avec les tactiques et techniques de MITRE ATT&CK',
    'Choisir une organisation de la surveillance et ses outils',
  ],
  activites: [pourquoi, attack, organisation, relier, scenario, revision, qz],
};
