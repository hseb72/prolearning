import { lecon, texte, encadre, approfondir, refs, q, qm, vf, quiz, fiches, association } from '../cyber-fondamentaux/h.mjs';

const mesurer = lecon('mesurer', 'Mesurer ce qui compte', 11, [
  texte(`
Revenons à la question de Bertrand Muller : « Est-ce qu'on est mieux protégés qu'il y a un an ? » Pour y répondre, il faut des **indicateurs**. Mais tous ne se valent pas.

### Des indicateurs qui disent quelque chose

Un bon [[indicateur de sécurité]] répond à une question que la direction se pose, et peut conduire à une décision. On en distingue trois sortes :

| Sorte | Question | Exemple chez Logivia |
|---|---|---|
| **Couverture** | La mesure est-elle en place partout où elle doit l'être ? | Part des comptes avec double authentification : 97 % (objectif 100 %) |
| **Efficacité** | La mesure fonctionne-t-elle ? | Failles critiques corrigées dans le délai de sept jours : 71 % ; dernière restauration testée avec succès : il y a 2 mois |
| **Risque** | Le risque augmente-t-il ou baisse-t-il ? | Risques élevés au registre : 4 (6 il y a un an) ; dérogations en cours : 9, dont 3 échues |

Chaque indicateur a une **définition** précise (qu'est-ce qu'on compte, et sur quel ensemble), une **source**, une **fréquence**, un **responsable** et une **cible**. Sans définition, le chiffre change quand la personne qui le calcule change.

### Les indicateurs qui ne disent rien

- **Les indicateurs de volume** : « 1,2 million d'attaques bloquées par le pare-feu ce mois-ci ». Le chiffre impressionne, mais il ne dit pas si Logivia est mieux protégée, ni quelle décision prendre.
- **Les indicateurs toujours verts** : un indicateur qui n'a jamais bougé ne sert plus à piloter.
- **Les indicateurs détournés** : mesurer le nombre de tickets fermés pousse à fermer des tickets, pas à corriger des failles.
- **Les classements de personnes** : « les dix salariés qui ont le plus cliqué sur l'exercice d'hameçonnage ». Ils découragent le signalement, qui est la vraie défense ; on mesure plutôt le **taux de signalement** de l'exercice.

### Le tableau de bord de la direction

Pour le comité de direction, Nadia retient **six à huit indicateurs**, toujours les mêmes, avec leur **tendance** sur quatre trimestres, et une page de **décisions demandées**. Le détail technique reste dans les comités de l'équipe.`),
  encadre('a_retenir', 'À retenir', `
- Trois sortes d'indicateurs : couverture, efficacité, risque.
- Une définition, une source, une fréquence, un responsable, une cible.
- Pas d'indicateurs de volume, toujours verts, détournés, ni de classements de personnes.
- Pour la direction : six à huit indicateurs, leur tendance, et les décisions demandées.`),
  refs('iso-27001'),
]);

const ameliorer = lecon('ameliorer-et-homologuer', 'Décider de mettre en service : l\'homologation', 10, [
  texte(`
### L'homologation de sécurité

Avant d'ouvrir le portail aux destinataires, qui décide qu'il est **assez sûr** ? L'**[[homologation de sécurité]]** répond à cette question : c'est la décision, prise par une **autorité** désignée (un membre de la direction, ici le directeur des opérations), d'**accepter les risques résiduels** d'un système avant sa mise en service, au vu d'un dossier.

Le dossier rassemble ce que vous avez vu dans cette formation : le périmètre, l'analyse de risque, les mesures prises et prévues, les résultats des tests (audit, test d'intrusion), les risques résiduels et le plan d'action. L'autorité peut **homologuer**, homologuer **avec réserves** (sous conditions, pour une durée courte), ou **refuser**.

L'homologation est **obligatoire** pour les systèmes de l'administration ; elle est un **bon outil** pour une entreprise. Elle a une **durée** (souvent trois ans au plus) et se revoit quand le système change. L'ANSSI propose une démarche en neuf étapes, et un service en ligne gratuit, **MonServiceSécurisé**, pour homologuer simplement un service numérique.

### Le cycle d'amélioration

Les modules de cette formation forment une boucle, qui recommence chaque année :

**Schéma : la boucle annuelle de pilotage de la sécurité chez Logivia.**

\`\`\`text

 ANALYSER LES RISQUES
 registre à jour
        │
        ▼
 DÉCIDER
 plan d'action, budget,
 homologations
        │
        ▼
 FAIRE
 mesures, fournisseurs
        │
        ▼
 MESURER
 indicateurs, audits,
 incidents, exercices
        │
        ▼
 REVUE DE DIRECTION
 on recommence
\`\`\`

### Le budget

La question finit toujours par arriver : combien ? Il n'existe pas de bon pourcentage universel. Nadia présente le budget comme une suite de **décisions sur des risques** : « Pour faire passer le risque R03 de élevé à faible, il faut deux semaines de développement et un test d'intrusion ; sans cela, nous acceptons de pouvoir perdre les données de nos destinataires. » La direction arbitre en connaissance de cause, et la décision est écrite.`),
  encadre('a_retenir', 'À retenir', `
- L'homologation : une autorité accepte les risques résiduels d'un système avant sa mise en service, au vu d'un dossier.
- Homologuer, avec réserves, ou refuser ; pour une durée limitée, à revoir quand le système change.
- Une boucle annuelle : analyser, décider, faire, mesurer, revoir.
- Le budget se présente comme des décisions sur des risques.`),
  refs('anssi-homologation', 'monservicesecurise'),
]);

const sortes = association('quelle-sorte', "Quelle sorte d'indicateur ?", 3,
  'Associez chaque indicateur proposé à Nadia à ce qu\'il mesure vraiment.', [
    ['Part des comptes avec double authentification', 'Couverture'],
    ['Failles critiques corrigées dans le délai fixé', 'Efficacité'],
    ['Nombre de risques élevés au registre, trimestre par trimestre', 'Risque'],
    ['Nombre de connexions bloquées par le pare-feu', 'Volume, sans décision possible'],
    ['Nombre de tickets de sécurité fermés dans le mois', 'Détourné : pousse à fermer, pas à corriger'],
  ], "Le volume de connexions bloquées ne dit rien de la protection : le pare-feu bloque ce qu'il bloque, quel que soit le niveau de risque. Compter les tickets fermés pousse à les fermer vite, pas à corriger les failles.");

const scenario = {
  id: 'logivia-revue-annuelle',
  type: 'scenario',
  titre: 'Logivia : la revue de direction annuelle',
  dureeEstimeeMinutes: 6,
  contexte: "Décembre 2026. Nadia présente la première revue de direction de la sécurité au comité de direction de Logivia. Bertrand Muller préside ; Sophie Lambert suit le budget ; Élodie Marchand est présente. Vous préparez et accompagnez Nadia.",
  debut: 'n1',
  noeuds: {
    n1: {
      texte: 'Comment ouvrez-vous la présentation ?',
      choix: [
        { texte: "Par les chiffres du pare-feu : 14 millions d'attaques bloquées cette année", points: 0, retour: "Impressionnant, mais cela ne répond pas à la question du directeur général, et n'appelle aucune décision.", suivant: 'n2' },
        { texte: "Par la réponse à la question posée il y a un an : les risques élevés sont passés de six à quatre, voici lesquels restent, et les décisions attendues aujourd'hui", points: 2, retour: "Vous partez de la question de la direction, avec un indicateur de risque, et vous annoncez ce qu'on attend d'elle.", suivant: 'n2' },
        { texte: 'Par la liste complète des 48 actions menées dans l\'année', points: 1, retour: "Le travail est réel, mais la direction veut savoir ce que ça a changé, et ce qu'elle doit décider.", suivant: 'n2' },
      ],
    },
    n2: {
      texte: "Bertrand Muller demande : « Donc, on est conformes à NIS 2 ? »",
      choix: [
        { texte: '« Oui, entièrement »', points: 0, retour: "C'est faux, et la direction en répond : deux domaines (chaîne d'approvisionnement, efficacité des mesures) ne sont pas couverts.", suivant: 'n3' },
        { texte: "« Huit domaines sur dix sont couverts ; voici les deux qui restent, le plan pour les couvrir, et le risque d'ici là »", points: 2, retour: "Une réponse vraie, précise, avec un plan : la direction peut approuver les mesures et en superviser la mise en œuvre, comme NIS 2 le lui demande.", suivant: 'n3' },
        { texte: '« Ce n\'est pas vraiment mon sujet, c\'est celui du service juridique »', points: 0, retour: "Le juridique dit si Logivia est concernée ; la RSSI dit où en sont les mesures. Les deux ensemble répondent.", suivant: 'n3' },
      ],
    },
    n3: {
      texte: "Sophie Lambert indique que le budget 2027 ne permet pas de financer à la fois le remplacement des postes d'entrepôt (risque R07) et le test d'intrusion du portail avant son ouverture aux destinataires. Que proposez-vous ?",
      choix: [
        { texte: "Présenter les deux risques côte à côte (gravité, vraisemblance, mesure compensatoire possible) et demander au comité de trancher, par écrit", points: 2, retour: "C'est à la direction d'arbitrer entre deux risques. Vous lui donnez de quoi le faire, et la décision écrite rend l'acceptation du risque restant explicite.", suivant: 'fin' },
        { texte: 'Insister pour obtenir les deux, sinon la sécurité ne peut rien garantir', points: 0, retour: "La sécurité ne garantit jamais tout. Un refus d'arbitrer laisse la décision se prendre par défaut.", suivant: 'fin' },
        { texte: "Choisir vous-même le test d'intrusion, et repousser le remplacement des postes sans le dire", points: 0, retour: "Ce n'est pas à la RSSI d'accepter le risque R07 : il doit être accepté par la direction, en connaissance de cause.", suivant: 'fin' },
      ],
    },
  },
  paliers: [
    { minPoints: 6, etoiles: 3, message: 'Excellent : vous répondez à la question posée, vous dites la vérité sur la conformité, et vous faites décider la direction.' },
    { minPoints: 3, etoiles: 2, message: 'Bonne base. Relisez « Mesurer ce qui compte » et la partie sur le budget.' },
    { minPoints: 0, etoiles: 1, message: 'Relisez les leçons du module, puis rejouez.' },
  ],
};

const suite = lecon('et-maintenant', 'Et maintenant : la suite du cursus', 3, [
  texte(`
Vous savez maintenant répartir les rôles de la gouvernance, écrire une politique et gérer ses exceptions, mener une analyse de risque avec EBIOS RM, comprendre ce que demande ISO 27001, situer les obligations de NIS 2 et du RGPD, maîtriser vos fournisseurs, et mesurer ce qui compte.

Cette formation éclaire tout le reste du cursus : chaque mesure technique que vous y verrez répond à un risque, à une exigence ou à une obligation que vous savez maintenant situer. Deux formations la prolongent directement :

- **Détection et supervision** : les journaux et les alertes qui alimentent les indicateurs d'efficacité ;
- **Réponse aux incidents et gestion de crise** : la conduite d'un incident, avec les notifications que vous avez appris à préparer.

Logivia continue : le portail sera homologué avant son ouverture aux destinataires, et l'audit de certification est prévu pour l'automne prochain.`),
  encadre('a_retenir', 'Trois vérifications à faire cette semaine', `
1. Retrouver qui, chez vous, est propriétaire du risque de l'application sur laquelle vous travaillez.
2. Vérifier que la procédure de gestion des incidents donne les délais de notification (24 h, 72 h) et le numéro à appeler.
3. Relire le contrat d'un fournisseur important : délai et moyen de notification d'un incident y figurent-ils ?`),
], { obligatoire: false });

const revision = fiches('fiches-g5', [
  ['Trois sortes d\'indicateurs', 'Couverture, efficacité, risque.'],
  ['Un indicateur bien défini', 'Une définition, une source, une fréquence, un responsable, une cible.'],
  ['Indicateurs à éviter', 'Volume, toujours vert, détourné, classement de personnes.'],
  ['Tableau de bord de la direction', 'Six à huit indicateurs, leur tendance, et les décisions demandées.'],
  ['Homologation de sécurité', "Une autorité accepte les risques résiduels d'un système avant sa mise en service, au vu d'un dossier."],
  ['Issues d\'une homologation', 'Homologuer, homologuer avec réserves, refuser ; pour une durée limitée.'],
  ['Présenter un budget', 'Comme des décisions sur des risques, que la direction arbitre par écrit.'],
]);

const qz = quiz('quiz-g5', 'Quiz du module 5', 8, [
  q('q1', 'Quel indicateur aide le mieux la direction à savoir si Logivia est mieux protégée ?', [
    ['Le nombre de risques élevés au registre, trimestre par trimestre', true], ['Le nombre de connexions bloquées par le pare-feu', false], ['Le nombre de pages de la PSSI', false], ['Le nombre d\'outils de sécurité achetés', false],
  ], "C'est un indicateur de risque, qui mesure ce que la direction veut savoir."),
  q('q2', 'Que mesure la part des comptes avec double authentification ?', [
    ['La couverture d\'une mesure', true], ['Son efficacité', false], ['Le niveau de risque', false], ['Un volume', false],
  ], "Elle dit si la mesure est en place partout où elle doit l'être."),
  vf('q3', "Publier la liste des salariés qui ont le plus cliqué lors d'un exercice d'hameçonnage améliore la sécurité.", false, "Cela décourage le signalement ; on suit plutôt le taux de signalement."),
  qm('q4', "Que faut-il préciser pour chaque indicateur ? (plusieurs réponses)", [
    ['Sa définition', true], ['Sa source et sa fréquence', true], ['Son responsable et sa cible', true], ['Sa couleur dans le tableau de bord', false],
  ], "Sans définition, le chiffre change quand la personne qui le calcule change."),
  q('q5', "Qu'est-ce que l'homologation de sécurité ?", [
    ["La décision d'une autorité d'accepter les risques résiduels d'un système avant sa mise en service", true], ['Une certification ISO 27001', false], ['Un test d\'intrusion', false], ['Un contrat avec l\'hébergeur', false],
  ], "Elle s'appuie sur un dossier : analyse de risque, mesures, tests, risques résiduels."),
  q('q6', 'Qui prononce l\'homologation du portail ?', [
    ['Une autorité désignée dans la direction, ici le directeur des opérations', true], ['La RSSI', false], ['Le développeur du portail', false], ['L\'hébergeur', false],
  ], "La RSSI prépare et conseille ; l'autorité décide et accepte les risques."),
  vf('q7', "Une homologation est valable sans limite de durée.", false, "Elle a une durée (souvent trois ans au plus) et se revoit quand le système change."),
  q('q8', 'Le directeur général demande si l\'entreprise est conforme à NIS 2. Huit domaines sur dix sont couverts. Que répondre ?', [
    ['La vérité : huit sur dix, les deux qui restent, le plan et le risque d\'ici là', true], ['« Oui » pour le rassurer', false], ['« Non » sans plus de détails', false], ['Que ce n\'est pas le sujet de la sécurité', false],
  ], "La direction répond des manquements : elle a besoin d'une réponse vraie et d'un plan."),
  q('q9', 'Le budget ne permet pas de financer deux mesures. Que fait la RSSI ?', [
    ['Elle présente les deux risques et fait trancher la direction, par écrit', true], ['Elle choisit seule', false], ['Elle refuse le budget', false], ['Elle répartit la moitié du budget à chacune', false],
  ], "Le budget est une décision sur des risques, prise par ceux qui les portent."),
  q('q10', 'Dans quel ordre se déroule la boucle annuelle de pilotage ?', [
    ['Analyser les risques, décider, faire, mesurer, revue de direction', true], ['Faire, analyser, décider, mesurer', false], ['Mesurer, faire, décider, analyser', false], ['Décider, faire, analyser, revue', false],
  ], "C'est la roue de l'amélioration continue appliquée à la sécurité."),
]);

export default {
  id: 'g5-mesurer-et-ameliorer',
  titre: "Mesurer, décider et s'améliorer",
  resume: "Des indicateurs qui disent quelque chose : couverture, efficacité, risque, et ceux qu'il faut éviter. Le tableau de bord de la direction. L'homologation de sécurité avant une mise en service, la boucle annuelle de pilotage et la présentation du budget comme des décisions sur des risques. Une revue de direction à mener, puis la suite du cursus.",
  objectifs: [
    'Choisir et définir des indicateurs de sécurité utiles à la direction',
    "Expliquer l'homologation de sécurité et le contenu de son dossier",
    'Présenter un état de la sécurité et un budget qui conduisent à des décisions',
  ],
  activites: [mesurer, ameliorer, sortes, scenario, suite, revision, qz],
};
