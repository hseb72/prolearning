import { lecon, texte, encadre, approfondir, refs, q, qm, vf, quiz, fiches, association } from '../cyber-fondamentaux/h.mjs';

const roles = lecon('qui-decide', 'Qui décide, qui pilote, qui fait', 12, [
  encadre('cas', 'Logivia, un an après', `
Logivia est le transporteur et logisticien **fictif** qui sert de fil rouge au cursus : 450 salariés, trois entrepôts, un portail de suivi des colis utilisé chaque jour par ses clients.

Un an après l'arrivée de **Nadia Benali**, la RSSI, beaucoup de choses ont bougé : double authentification, revue des comptes, serveurs durcis. Mais le directeur général, **Bertrand Muller**, pose une question à laquelle personne ne sait répondre : « Est-ce qu'on est mieux protégés qu'il y a un an, et est-ce qu'on est en règle ? »

Dans cette formation, vous suivez Nadia et ceux qui l'entourent :

- **Élodie Marchand**, juriste, déléguée à la protection des données (DPO) ;
- **Sophie Lambert**, directrice administrative et financière, qui tient le budget ;
- **Léa Fontaine**, qui développe le portail de suivi des colis, hébergé chez un prestataire ;
- **Hugo Perrin**, alternant dans l'équipe de Nadia.`),
  texte(`
La **gouvernance** de la sécurité, c'est l'organisation qui permet de **décider** : qui fixe les objectifs, qui accepte un risque, qui paie, qui vérifie. Sans elle, la sécurité reste une affaire de techniciens, qui corrigent ce qu'ils voient sans savoir si c'est ce qui compte le plus.

### Les rôles

| Rôle | Ce qu'il fait | Chez Logivia |
|---|---|---|
| **Direction générale** | Fixe le niveau de risque acceptable, arbitre le budget, **accepte** les risques résiduels. Elle est responsable, et le reste quand elle délègue | Bertrand Muller et le comité de direction |
| **RSSI** | Propose la politique, analyse les risques, conseille, contrôle, rend compte. Il **ne décide pas seul** de ce qui est acceptable | Nadia Benali |
| **Propriétaires métiers** | Répondent des **biens essentiels** de leur domaine et des risques qui les touchent : chacun est **[[propriétaire du risque]]** | Sophie Lambert pour la paie et les paiements, le directeur des opérations pour l'expédition |
| **Équipes informatiques** | Mettent en œuvre et exploitent les mesures | Julien Roche, Léa Fontaine |
| **DPO** | Conseille et contrôle le respect du RGPD, en toute indépendance ; point de contact de la CNIL | Élodie Marchand |
| **Chaque salarié** | Applique les règles, signale ce qui l'inquiète | Tous |

Deux principes ressortent de ce tableau :

- **Celui qui accepte un risque est celui qui en subirait les conséquences**, pas celui qui le mesure. Nadia éclaire la décision ; Sophie Lambert ou Bertrand Muller la prennent.
- **Celui qui contrôle n'est pas celui qui fait.** Un RSSI rattaché au directeur informatique est mal placé pour dire que l'informatique ne fait pas ce qu'il faut. Beaucoup d'entreprises le rattachent à la direction générale ou à la direction des risques.

### Le comité de sécurité

Les décisions se prennent dans un **comité de sécurité** : chaque trimestre, une heure, avec la direction, les propriétaires métiers principaux, la DSI, la DPO et la RSSI. On y présente l'état des risques, l'avancement du plan d'action, les incidents, les dérogations en cours, et surtout les **décisions attendues**. Un compte rendu garde la trace de ce qui a été décidé, et par qui.`),
  encadre('a_retenir', 'À retenir', `
- La direction décide et accepte les risques résiduels ; elle en reste responsable.
- Le RSSI pilote, conseille et contrôle ; il ne décide pas seul.
- Les propriétaires métiers sont propriétaires de leurs risques.
- Celui qui contrôle n'est pas celui qui fait.
- Un comité régulier, des décisions écrites.`),
  approfondir("La responsabilité de la direction dans NIS 2", `
La directive NIS 2 rend la direction explicitement responsable : son article 20 demande aux organes de direction des entités concernées d'**approuver** les mesures de gestion des risques, d'en **superviser** la mise en œuvre, et prévoit qu'ils puissent être tenus **responsables** des manquements. Les membres de la direction doivent aussi **suivre une formation** pour être capables d'apprécier les risques. Le module 4 y revient.`, ['nis2']),
  refs('anssi-hygiene', 'ebios-rm'),
]);

const politique = lecon('politique-de-securite', 'La politique de sécurité et ses exceptions', 12, [
  texte(`
### La pyramide documentaire

Les règles de sécurité s'écrivent sur plusieurs niveaux, du plus stable au plus détaillé.

**Schéma : les quatre niveaux de documents, du texte que la direction signe aux traces qui prouvent que les règles sont appliquées.**

\`\`\`text

 1 POLITIQUE (PSSI)
   5 à 15 pages, signée
   par la direction
        │
        ▼
 2 RÈGLES ET STANDARDS
   par thème : comptes,
   mots de passe, postes
        │
        ▼
 3 PROCÉDURES
   qui fait quoi, pas à pas
        │
        ▼
 4 ENREGISTREMENTS
   preuves : comptes rendus
   de revue, tickets
\`\`\`

La **[[PSSI]]** (politique de sécurité des systèmes d'information) dit **pourquoi** et **quoi** : les enjeux de l'entreprise, le périmètre, l'organisation et les rôles, les grands principes par thème (accès, postes, réseau, fournisseurs, incidents, continuité), et la façon de traiter les exceptions. Elle est **courte**, **approuvée par la direction** et revue chaque année.

Les **règles et standards** disent **comment**, avec des valeurs précises : longueur des mots de passe, configuration de référence d'un serveur Linux (formation « Durcir les systèmes »). Ils changent plus souvent, et l'équipe sécurité peut les mettre à jour sans repasser par la direction.

Les **procédures** décrivent les gestes : l'arrivée d'un salarié, la gestion d'un incident. Les **enregistrements** (comptes rendus de revue, tickets, journaux) sont les **preuves** que tout cela est appliqué : un auditeur les demandera.

### La charte des utilisateurs

Ce que chaque salarié doit savoir tient dans une **charte** de quelques pages, en langage courant : usage des outils, mots de passe, signalement, usage personnel toléré, contrôles possibles. Pour pouvoir s'en prévaloir face à un salarié, l'employeur l'**annexe** en général au **règlement intérieur**, en suivant sa procédure (consultation du comité social et économique, communication à l'inspection du travail).`),
  encadre('attention', 'La PSSI de 80 pages copiée ailleurs', `
Une PSSI recopiée d'un modèle, que personne n'a lue et que l'entreprise n'applique pas, est pire que pas de PSSI : elle donne une fausse assurance, et le premier audit montrera l'écart entre l'écrit et la réalité. Mieux vaut dix pages vraies que quatre-vingts pages théoriques.`),
  texte(`
### Les dérogations

Une règle ne s'applique pas toujours : une machine d'entrepôt qui ne peut pas être mise à jour, un client qui impose un outil, un projet urgent. Refuser toute exception pousse les gens à contourner en silence. On prévoit donc une **[[dérogation]]** :

- **demandée** par écrit, avec le besoin et la règle concernée ;
- **analysée** par la sécurité, qui propose des **mesures compensatoires** (isoler la machine, surveiller davantage) ;
- **accordée** par le propriétaire du risque, pas par la sécurité ;
- **limitée dans le temps**, avec une date de fin ou de revue ;
- **inscrite** dans un registre présenté au comité de sécurité.

Une dérogation sans date de fin devient une règle de fait. Le registre permet de voir s'il y en a de plus en plus, et sur quoi : c'est souvent le signe qu'une règle est inapplicable et doit être revue.`),
  encadre('a_retenir', 'À retenir', `
- Une PSSI courte, vraie, signée par la direction, revue chaque année.
- En dessous : des règles précises, des procédures, et des enregistrements qui servent de preuves.
- Une charte lisible pour les salariés, annexée au règlement intérieur.
- Des dérogations écrites, compensées, accordées par le propriétaire du risque, limitées dans le temps et suivies.`),
  refs('anssi-hygiene'),
]);

const quiFait = association('qui-fait-quoi', 'Qui fait quoi ?', 3,
  'Associez chaque décision ou tâche à la personne qui doit la porter chez Logivia.', [
    ["Accepter le risque résiduel d'un retard de six mois sur le plan de sécurité", 'La direction générale'],
    ["Accorder une dérogation sur l'application de paie", 'La propriétaire métier de la paie'],
    ['Proposer la politique de sécurité et présenter l\'état des risques', 'La RSSI'],
    ['Appliquer les correctifs sur les serveurs', "L'équipe d'exploitation"],
    ['Conseiller sur une violation de données personnelles et échanger avec la CNIL', 'La déléguée à la protection des données'],
  ], "Chacun dans son rôle : la direction et les propriétaires décident pour ce qui les concerne, la RSSI éclaire et contrôle, l'exploitation applique, la DPO conseille sur le RGPD.");

const scenario = {
  id: 'logivia-demande-de-derogation',
  type: 'scenario',
  titre: 'Logivia : une demande de dérogation',
  dureeEstimeeMinutes: 6,
  contexte: "Paul Mercier, directeur commercial, écrit à Nadia : le plus gros client de Logivia veut recevoir chaque semaine les tarifs et les volumes de l'année par un service de partage de fichiers grand public, sur lequel le commercial a ouvert un compte personnel. La PSSI interdit les services de stockage non approuvés pour les données de l'entreprise. Vous aidez Nadia à répondre.",
  debut: 'n1',
  noeuds: {
    n1: {
      texte: 'Par quoi commencez-vous ?',
      choix: [
        { texte: "Refuser : la PSSI l'interdit", points: 0, retour: "La règle est claire, mais un refus sec pousse au contournement : le commercial enverra les fichiers depuis sa messagerie personnelle, sans que personne le sache.", suivant: 'n2' },
        { texte: "Comprendre le besoin : quelles données, pour qui, pourquoi ce service, et pour combien de temps", points: 2, retour: "Le besoin réel est souvent plus simple que la demande : ici, le client veut un lien qu'il peut ouvrir sans créer de compte chez Logivia.", suivant: 'n2' },
        { texte: 'Accepter : c\'est le plus gros client', points: 0, retour: "L'enjeu commercial est réel, mais ce n'est pas à la sécurité d'accepter le risque, et personne n'a encore regardé ce qu'il est.", suivant: 'n2' },
      ],
    },
    n2: {
      texte: "La suite bureautique en ligne de Logivia permet de partager un dossier avec un invité externe, avec un code reçu par e-mail. Le client accepte d'essayer, mais veut un premier envoi demain. Que proposez-vous ?",
      choix: [
        { texte: "Utiliser le partage approuvé dès demain, avec un dossier dédié et un accès qui expire à la fin du contrat", points: 2, retour: "Pas besoin de dérogation : la règle est respectée, et le besoin est couvert. Le compte personnel du commercial doit être fermé et les fichiers déjà déposés supprimés.", suivant: 'n3' },
        { texte: "Accorder une dérogation permanente pour le service grand public", points: 0, retour: "Une dérogation se justifie quand il n'y a pas d'alternative ; il y en a une. Et une dérogation permanente devient une règle de fait.", suivant: 'n3' },
        { texte: "Accorder une dérogation d'un mois, le temps de mettre en place le partage approuvé", points: 1, retour: "Prudent, mais inutile ici puisque l'outil approuvé est prêt. Une dérogation temporaire reste une bonne réponse quand l'alternative demande vraiment du temps.", suivant: 'n3' },
      ],
    },
    n3: {
      texte: "Un mois plus tard, Hugo vous montre le registre : sept dérogations sur l'usage de services de partage grand public, toutes pour des clients. Que faites-vous ?",
      choix: [
        { texte: 'Rien : chaque dérogation a été accordée correctement', points: 0, retour: "Chacune est en règle, mais leur nombre dit autre chose : le besoin est récurrent, et l'outil approuvé ne le couvre pas, ou n'est pas connu.", suivant: 'fin' },
        { texte: "Présenter la tendance au comité : faire connaître le partage approuvé aux commerciaux, et revoir la règle si un besoin n'est pas couvert", points: 2, retour: "Le registre sert à cela : repérer une règle mal comprise ou inapplicable, et la corriger plutôt que d'accumuler les exceptions.", suivant: 'fin' },
        { texte: 'Interdire toute nouvelle dérogation sur ce sujet', points: 0, retour: "Les demandes ne disparaîtront pas : elles passeront simplement sous le radar.", suivant: 'fin' },
      ],
    },
  },
  paliers: [
    { minPoints: 6, etoiles: 3, message: 'Excellent : vous partez du besoin, vous évitez une exception inutile, et vous lisez le registre.' },
    { minPoints: 3, etoiles: 2, message: 'Bonne base. Relisez la partie sur les dérogations : une exception se justifie, se limite et se suit.' },
    { minPoints: 0, etoiles: 1, message: 'Relisez les leçons du module, puis rejouez.' },
  ],
};

const revision = fiches('fiches-g1', [
  ['Gouvernance de la sécurité', "L'organisation qui permet de décider : objectifs, acceptation des risques, budget, contrôle."],
  ['Qui accepte un risque ?', 'Celui qui en subirait les conséquences : la direction ou le propriétaire métier, jamais la sécurité seule.'],
  ['Rôle du RSSI', 'Proposer la politique, analyser les risques, conseiller, contrôler, rendre compte.'],
  ['Rôle de la DPO', 'Conseiller et contrôler le respect du RGPD, en toute indépendance ; contact de la CNIL.'],
  ['PSSI', 'Le pourquoi et le quoi, en quelques pages, signée par la direction et revue chaque année.'],
  ['Sous la PSSI', 'Règles et standards (comment), procédures (gestes), enregistrements (preuves).'],
  ['Charte des utilisateurs', 'Courte et lisible ; annexée au règlement intérieur pour être opposable.'],
  ['Une bonne dérogation', 'Écrite, compensée, accordée par le propriétaire du risque, limitée dans le temps, inscrite au registre.'],
]);

const qz = quiz('quiz-g1', 'Quiz du module 1', 8, [
  q('q1', 'Qui doit accepter le risque résiduel sur le portail de suivi des colis ?', [
    ['La direction, ou le propriétaire métier du portail', true], ['La RSSI', false], ["L'administrateur du serveur", false], ["L'hébergeur", false],
  ], "Celui qui accepte un risque est celui qui en subirait les conséquences. La RSSI éclaire la décision."),
  vf('q2', "Le RSSI décide seul de ce qui est un niveau de risque acceptable pour l'entreprise.", false, "Il propose et conseille ; la direction fixe le niveau acceptable et accepte les risques résiduels."),
  q('q3', 'Pourquoi rattacher le RSSI ailleurs que sous le directeur informatique ?', [
    ["Celui qui contrôle ne doit pas dépendre de celui qu'il contrôle", true], ['Pour lui donner plus de budget', false], ['Parce que la loi l\'impose à toutes les entreprises', false], ['Pour qu\'il n\'ait plus de lien avec l\'informatique', false],
  ], "C'est une question d'indépendance ; ce n'est pas une obligation légale générale."),
  q('q4', "Que contient d'abord une PSSI ?", [
    ['Les enjeux, le périmètre, les rôles, les grands principes par thème et le traitement des exceptions', true], ['La configuration détaillée de chaque serveur', false], ['La liste des mots de passe d\'administration', false], ['Le contrat de l\'hébergeur', false],
  ], "Les valeurs précises vont dans les règles et standards, plus faciles à mettre à jour."),
  q('q5', "À quoi servent les enregistrements, en bas de la pyramide documentaire ?", [
    ['À prouver que les règles sont appliquées', true], ['À remplacer la politique', false], ['À former les nouveaux arrivants', false], ['À rien, ils sont facultatifs', false],
  ], "Comptes rendus de revue, tickets, journaux : ce sont les preuves qu'un auditeur demandera."),
  qm('q6', 'Quelles sont les caractéristiques d\'une dérogation bien gérée ? (plusieurs réponses)', [
    ['Une date de fin ou de revue', true], ['Des mesures compensatoires', true], ['Une décision du propriétaire du risque', true], ['Une validation orale suffisante', false],
  ], "Une dérogation est écrite, compensée, décidée par le propriétaire du risque, limitée dans le temps et inscrite au registre."),
  q('q7', 'Le registre montre que les dérogations sur une même règle se multiplient. Qu\'en conclure ?', [
    ['La règle est sans doute inapplicable ou mal connue : il faut la revoir ou outiller', true], ['Il faut refuser toutes les nouvelles demandes', false], ['Tout va bien, elles sont enregistrées', false], ['Il faut supprimer le registre', false],
  ], "Le registre sert à repérer les règles qui ne collent pas au besoin."),
  q('q8', 'Comment rendre la charte informatique opposable aux salariés ?', [
    ['En l\'annexant au règlement intérieur, selon sa procédure', true], ['En l\'envoyant par e-mail', false], ['En la publiant sur l\'intranet', false], ['En la faisant signer par la RSSI', false],
  ], "C'est la pratique courante en France : consultation du CSE et communication à l'inspection du travail, comme pour le règlement intérieur."),
  vf('q9', "Une PSSI détaillée de 80 pages, reprise d'un modèle, protège mieux qu'une PSSI de 10 pages réellement appliquée.", false, "Une politique non appliquée donne une fausse assurance ; l'audit montrera l'écart."),
  q('q10', 'Que doit faire ressortir le compte rendu d\'un comité de sécurité ?', [
    ['Les décisions prises, et par qui', true], ['La liste des participants seulement', false], ['Les mots de passe changés', false], ['Les noms des salariés qui ont cliqué sur un hameçonnage', false],
  ], "La trace des décisions, et de qui les a prises, est l'essentiel de la gouvernance."),
]);

export default {
  id: 'g1-piloter-la-securite',
  titre: 'Piloter la sécurité : rôles, politique et dérogations',
  resume: "Qui décide, qui pilote, qui fait : la direction, la RSSI, les propriétaires métiers, l'informatique et la DPO. Le comité de sécurité. La pyramide documentaire, de la PSSI aux enregistrements, la charte des utilisateurs, et la gestion des dérogations. Fil rouge : Logivia, qui veut savoir si elle est mieux protégée et en règle.",
  objectifs: [
    'Répartir les rôles de la gouvernance de la sécurité et dire qui accepte un risque',
    'Décrire la pyramide documentaire, de la PSSI aux enregistrements',
    'Traiter une demande de dérogation et lire un registre des dérogations',
  ],
  activites: [roles, politique, quiFait, scenario, revision, qz],
};
