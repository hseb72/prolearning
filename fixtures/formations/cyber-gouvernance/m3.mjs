import { lecon, texte, encadre, approfondir, refs, q, qm, vf, quiz, fiches, association } from '../cyber-fondamentaux/h.mjs';

const smsi = lecon('smsi-et-amelioration', 'Un système de management de la sécurité', 11, [
  texte(`
Un gros client de Logivia, un distributeur, ajoute une clause à son appel d'offres : « Le prestataire est certifié ISO/IEC 27001, ou s'engage à l'être dans les dix-huit mois. » Bertrand Muller demande à Nadia ce que cela représente.

### Ce que demande la norme

ISO/IEC 27001 ne dit pas **quelles** mesures prendre : elle demande de mettre en place un **[[SMSI]]**, un système de management de la sécurité de l'information. C'est une façon organisée de décider, d'agir, de vérifier et de s'améliorer, qui s'appuie sur ce que vous avez vu aux modules 1 et 2. Ses exigences se lisent dans les chapitres 4 à 10 :

| Chapitre | Ce qu'il demande |
|---|---|
| 4 Contexte | Comprendre l'entreprise, ses parties intéressées et leurs attentes ; fixer le **périmètre** du SMSI |
| 5 Leadership | Engagement de la direction, politique de sécurité, rôles et responsabilités |
| 6 Planification | Apprécier et traiter les risques ; fixer des **objectifs** de sécurité mesurables |
| 7 Support | Ressources, compétences, sensibilisation, communication, documentation |
| 8 Fonctionnement | Appliquer ce qui a été planifié, refaire l'appréciation des risques quand il le faut |
| 9 Évaluation des performances | Mesurer, mener des **audits internes**, tenir la **revue de direction** |
| 10 Amélioration | Traiter les **non-conformités** par des actions correctives ; s'améliorer en continu |

**Schéma : la roue de l'amélioration continue, sur laquelle repose le SMSI.**

\`\`\`text

 PLANIFIER (ch. 4 à 7)
 risques, objectifs
      │
      ▼
 FAIRE (ch. 8)
 appliquer les mesures
      │
      ▼
 VÉRIFIER (ch. 9)
 mesurer, auditer, revue
      │
      ▼
 AMÉLIORER (ch. 10)
 actions correctives
      │
      └──► on recommence
           à PLANIFIER
\`\`\`

### La famille ISO 27000

Autour de 27001, d'autres normes aident sans être certifiables elles-mêmes : **ISO/IEC 27002** détaille chaque mesure de sécurité, **27005** la gestion des risques, **27017** et **27018** le cloud, **27701** étend le système à la protection de la vie privée.

### La certification

Un organisme de certification **accrédité** (en France, par le COFRAC) audite le SMSI sur son **périmètre**. Le cycle dure **trois ans** : un audit initial en deux temps (documentation, puis mise en œuvre), un audit de **surveillance** chaque année, puis un audit de renouvellement. Le certificat ne vaut que pour le périmètre déclaré : « le portail de suivi des colis et son exploitation » n'est pas « tout Logivia ». Lisez toujours le périmètre d'un certificat qu'un fournisseur vous présente.`),
  encadre('cas', 'Le choix de Logivia', `
Nadia propose un premier périmètre limité au **portail de suivi des colis**, à son exploitation et à ses fournisseurs : c'est ce qu'attend le client, et l'analyse de risque du module 2 est déjà faite. Le périmètre s'élargira ensuite. Elle estime le chantier à un an, avec Hugo à mi-temps et l'appui de Léa et Julien.`),
  encadre('a_retenir', 'À retenir', `
- ISO 27001 demande un système de management (SMSI), pas une liste d'outils.
- Chapitres 4 à 10 : contexte, leadership, planification, support, fonctionnement, évaluation, amélioration.
- Certification par un organisme accrédité, sur un **périmètre** ; cycle de trois ans avec une surveillance annuelle.`),
  refs('iso-27001', 'iso-27002'),
]);

const annexe = lecon('annexe-a-et-applicabilite', "L'annexe A et la déclaration d'applicabilité", 10, [
  texte(`
### Les 93 mesures de l'annexe A

L'annexe A de la norme (version 2022) liste **93 mesures** de référence, rangées en quatre thèmes :

| Thème | Nombre | Exemples |
|---|---|---|
| Organisationnelles (5.x) | 37 | Politiques, inventaire des actifs, contrôle d'accès, relations avec les fournisseurs, services en nuage, gestion des incidents, continuité |
| Liées aux personnes (6.x) | 8 | Vérifications à l'embauche, sensibilisation, télétravail, signalement des événements |
| Physiques (7.x) | 14 | Périmètres et accès physiques, matériel, mise au rebut |
| Technologiques (8.x) | 34 | Authentification, droits à privilèges, programmes malveillants, vulnérabilités, sauvegardes, journalisation, développement sécurisé |

Ce n'est pas une liste à appliquer en bloc : c'est une **liste de contrôle**, pour vérifier qu'on n'a rien oublié en traitant les risques.

### La déclaration d'applicabilité

La **[[déclaration d'applicabilité]]** (DdA, en anglais *statement of applicability*) est le document central d'un SMSI. Pour **chacune** des 93 mesures, elle indique :

- si la mesure est **applicable** ou non ;
- la **justification** : le risque qu'elle traite, une obligation légale ou contractuelle, ou la raison de l'exclusion ;
- si elle est **mise en œuvre**, et où en trouver la preuve.

Une exclusion doit être **vraie** et **justifiée**. « Pas de développement chez nous » n'est pas recevable si l'entreprise développe son portail ; « pas de cloud » ne l'est pas si la messagerie est en ligne. L'auditeur lit la déclaration d'applicabilité en premier, puis vérifie sur le terrain.`),
  encadre('exemple', 'Quelques lignes de la déclaration de Logivia', `
| Mesure | Applicable | Justification | Mise en œuvre |
|---|---|---|---|
| 5.19 Sécurité dans les relations avec les fournisseurs | Oui | Hébergeur du portail ; risque R06 | Clauses de sécurité au contrat, revue annuelle |
| 7.4 Surveillance de la sécurité physique | Non | Aucun local dans le périmètre : le portail est hébergé, et l'hébergeur est certifié ISO 27001 sur son centre de données | — |
| 8.25 Cycle de développement sécurisé | Oui | Le portail est développé par Logivia ; risque R03 | En cours : revue de code et tests de sécurité avant chaque mise en production |`),
  encadre('a_retenir', 'À retenir', `
- 93 mesures en quatre thèmes : une liste de contrôle, pas un catalogue à appliquer en bloc.
- La déclaration d'applicabilité : pour chaque mesure, applicable ou non, pourquoi, et où en est la mise en œuvre.
- Une exclusion doit être vraie et justifiée.`),
  refs('iso-27001', 'iso-27002'),
]);

const audit = lecon('audits-et-revue', "Audits, non-conformités et revue de direction", 9, [
  texte(`
### L'audit interne

Avant l'organisme de certification, l'entreprise s'audite elle-même (chapitre 9.2), au moins une fois par cycle, par une personne **indépendante** de ce qu'elle audite : Hugo n'audite pas les procédures qu'il a écrites. L'auditeur part d'une **exigence** (de la norme, de la PSSI, de la déclaration d'applicabilité) et cherche des **preuves** : un compte rendu, un ticket, un journal, un entretien, une observation.

### Les constats

| Constat | Ce que c'est | Exemple |
|---|---|---|
| **[[Non-conformité]] majeure** | Une exigence n'est pas remplie du tout, ou de façon qui remet en cause le système | Aucune revue de direction tenue depuis la mise en place |
| **Non-conformité mineure** | Une exigence est remplie en partie, ponctuellement | Une revue des accès faite, mais sans trace de la décision pour une application |
| **Observation** (ou point de vigilance) | Rien n'est manqué, mais une faiblesse pourrait le devenir | Une seule personne sait faire la restauration |
| **Piste d'amélioration** | Une idée pour faire mieux | Automatiser l'export de la revue des accès |

À la certification, une non-conformité majeure empêche en général la délivrance du certificat tant qu'elle n'est pas corrigée ; les mineures demandent un plan d'action.

### L'action corrective

Une non-conformité se traite en trois temps (chapitre 10.2) : **corriger** le cas (faire la revue manquante), chercher la **cause** (pourquoi elle n'a pas été faite : personne n'était désigné, l'outil ne sortait pas la liste), et **agir sur la cause** pour que cela ne se reproduise pas. Corriger sans chercher la cause, c'est retrouver la même non-conformité l'année suivante.

### La revue de direction

Au moins une fois par an, la direction **revoit** le SMSI (chapitre 9.3) : résultats des audits, indicateurs, incidents, état des risques, retours des parties intéressées, avancement des actions. Elle **décide** : objectifs, ressources, changements. La **[[revue de direction]]** est souvent la réunion que les auditeurs regardent en premier : elle montre si la direction pilote vraiment.`),
  encadre('a_retenir', 'À retenir', `
- Audit interne par une personne indépendante : une exigence, des preuves.
- Non-conformité majeure, mineure, observation, piste d'amélioration.
- Action corrective : corriger, chercher la cause, agir sur la cause.
- Revue de direction annuelle : la direction regarde les résultats et décide.`),
  refs('iso-27001'),
]);

const chapitres = association('quel-chapitre', 'Quel chapitre de la norme ?', 3,
  "Associez chaque activité de Logivia au chapitre d'ISO 27001 qui la demande.", [
    ['Fixer le périmètre du SMSI : le portail et son exploitation', '4 Contexte'],
    ['Faire signer la politique de sécurité par le directeur général', '5 Leadership'],
    ['Apprécier les risques et rédiger la déclaration d\'applicabilité', '6 Planification'],
    ["Former l'équipe du portail au développement sécurisé", '7 Support'],
    ['Mener un audit interne et tenir la revue de direction', '9 Évaluation des performances'],
    ['Traiter une non-conformité en agissant sur sa cause', '10 Amélioration'],
  ], "Les chapitres suivent la roue : planifier (4 à 7), faire (8), vérifier (9), améliorer (10).");

const dda = `mesure;intitule;applicable;justification;mise en oeuvre;preuve
5.1;Politiques de securite de l'information;oui;Exigence de la norme;fait;PSSI v2 signee le 12/03/2026
5.15;Controle d'acces;oui;Risques R03, R04;fait;Regles d'acces du portail
5.19;Securite dans les relations avec les fournisseurs;oui;Hebergeur du portail, risque R06;fait;Contrat d'hebergement, annexe securite
5.23;Securite de l'utilisation de services en nuage;non;Logivia n'utilise pas de cloud;;
5.24;Preparation de la gestion des incidents;oui;Exigence contractuelle du client;fait;Procedure de gestion des incidents
6.3;Sensibilisation et formation;oui;Risques R03, R04;fait;Plan de formation 2026
7.4;Surveillance de la securite physique;non;Portail heberge ; hebergeur certifie ISO 27001;;Certificat de l'hebergeur
8.8;Gestion des vulnerabilites techniques;oui;Risque R03;fait;Rapports d'analyse mensuels
8.13;Sauvegarde des informations;oui;Risque R06;fait;Contrat d'hebergement
8.25;Cycle de developpement securise;non;Pas de developpement chez Logivia;;
`;

const constats = `AUDIT INTERNE DU SMSI - perimetre : portail de suivi des colis
Auditrice : cabinet externe (Marion Leroy), 24 et 25 novembre 2026
Notes de terrain, a classer

N1  Le contrat d'hebergement contient une annexe securite. Elle ne prevoit
    aucun delai pour que l'hebergeur previenne Logivia d'un incident.

N2  Analyses de vulnerabilites : les rapports de juillet a octobre sont
    presents. Celui de septembre signale une faille critique sur le
    serveur du portail ; aucun ticket ni correction n'apparait.
    La faille est toujours presente dans le rapport d'octobre.

N3  Revue de direction : aucune ne s'est tenue depuis la mise en place
    du SMSI en mars 2026. Les objectifs de securite n'ont jamais ete
    revus par la direction.

N4  Sauvegardes : le contrat prevoit des sauvegardes quotidiennes.
    Aucun test de restauration n'a ete fait. Une seule personne chez
    l'hebergeur connait la procedure.

N5  Plan de formation 2026 : suivi par 38 personnes sur 41 prevues.
    Les trois absents sont des developpeurs arrives en octobre.

N6  Les revues des acces du portail sont faites chaque trimestre.
    L'export est construit a la main par Hugo, ce qui prend une journee.
`;

const tp = {
  id: 'tp-preparer-l-audit',
  type: 'pratique',
  titre: "TP : relire la déclaration d'applicabilité et classer les constats d'audit",
  dureeEstimeeMinutes: 20,
  objectif: "À la fin de ce TP, vous saurez **relire une déclaration d'applicabilité** pour y repérer les exclusions injustifiées, **classer les constats** d'un audit interne (non-conformité majeure, mineure, observation, piste d'amélioration) et rédiger une **action corrective** qui agit sur la cause.",
  environnement: "- Un tableur ou un éditeur de texte.\n- `declaration-applicabilite.csv` : un extrait de la déclaration d'applicabilité du SMSI du portail (dix mesures sur 93).\n- `constats-audit-interne.txt` : les notes de terrain de l'auditrice interne, avant classement.\n- Ce que vous savez de Logivia : messagerie et suite bureautique **en ligne**, portail **développé** par Léa Fontaine et **hébergé** chez un prestataire.\n- Logivia, ses documents et l'auditrice sont fictifs.",
  fichiers: [
    { nom: 'declaration-applicabilite.csv', langage: 'texte', description: "Extrait de la déclaration d'applicabilité.", contenu: dda },
    { nom: 'constats-audit-interne.txt', langage: 'texte', description: "Notes de terrain de l'audit interne.", contenu: constats },
  ],
  etapes: [
    {
      titre: 'Repérer les exclusions injustifiées',
      markdown: "Dans `declaration-applicabilite.csv`, relisez chaque mesure marquée **non applicable**. Sa justification est-elle vraie au regard de ce que vous savez de Logivia ?",
      resultat: "Deux exclusions sont fausses : **5.23** (le portail est hébergé chez un prestataire, la messagerie est en ligne) et **8.25** (Léa développe le portail). L'exclusion de **7.4** est recevable : aucun local dans le périmètre, et la preuve (certificat de l'hébergeur) est citée.",
    },
    {
      titre: 'Classer les six constats',
      markdown: "Pour chaque note de `constats-audit-interne.txt`, choisissez : non-conformité **majeure**, **mineure**, **observation** ou **piste d'amélioration**. Notez l'exigence concernée.",
      resultat: "Deux non-conformités majeures (N2, N3), deux mineures (N1, N4), une observation (N5) et une piste d'amélioration (N6). Le classement de N2 se discute : voir la solution.",
    },
    {
      titre: 'Rédiger une action corrective',
      markdown: "Choisissez le constat N2 et rédigez son traitement en trois temps : **corriger** le cas, trouver la **cause**, **agir sur la cause**.",
      resultat: "Trois lignes : la correction immédiate, une cause plausible, et une action qui empêche la répétition.",
    },
  ],
  verification: [
    { id: 'v1', texte: "J'ai repéré les deux exclusions injustifiées (services en nuage, développement sécurisé)" },
    { id: 'v2', texte: "J'ai classé l'absence de revue de direction en non-conformité majeure" },
    { id: 'v3', texte: "J'ai classé l'export manuel de la revue des accès en piste d'amélioration" },
    { id: 'v4', texte: "Mon action corrective pour N2 agit sur la cause, pas seulement sur la faille" },
  ],
  solution: {
    titre: 'Le classement attendu',
    markdown: "**Déclaration d'applicabilité** : 5.23 et 8.25 sont applicables. Les exclure est une non-conformité en soi (chapitre 6.1.3 : la déclaration doit justifier les exclusions), et l'auditrice de certification la relèvera en premier.\n\n| Note | Classement | Pourquoi |\n|---|---|---|\n| N1 | Non-conformité mineure | Mesure 5.19 appliquée en partie : l'annexe existe, mais il manque une clause essentielle (délai de notification d'un incident) |\n| N2 | Non-conformité **majeure** ou mineure selon l'organisme ; ici majeure | Mesure 8.8 : on détecte, mais on ne traite pas ; une faille critique reste ouverte deux mois, sur l'actif principal du périmètre |\n| N3 | Non-conformité **majeure** | Chapitre 9.3 : aucune revue de direction ; le pilotage par la direction n'est pas démontré |\n| N4 | Non-conformité mineure, avec une observation | Mesure 8.13 : sauvegardes faites, jamais testées ; la dépendance à une seule personne est un point de vigilance |\n| N5 | Observation | Le plan est suivi ; les nouveaux arrivants doivent être formés à l'arrivée, à vérifier au prochain audit |\n| N6 | Piste d'amélioration | L'exigence est remplie ; automatiser l'export libérerait du temps |\n\n**Action corrective pour N2** :\n\n1. **Corriger** : corriger la faille du serveur du portail dès cette semaine, et vérifier dans les journaux qu'elle n'a pas été exploitée.\n2. **Cause** : les rapports arrivent par e-mail chez Hugo, sans ticket ni responsable de traitement ; personne n'est chargé de les suivre.\n3. **Agir sur la cause** : chaque vulnérabilité critique crée automatiquement un ticket assigné à Julien Roche, avec un délai de correction fixé par la règle (par exemple sept jours) ; le taux de failles critiques corrigées dans le délai devient un indicateur suivi en comité.\n\nUne action qui se contenterait de corriger la faille laisserait la prochaine faille critique dans la même situation.",
  },
  nettoyage: 'Rien à remettre en état : les fichiers sont fictifs.',
  references: ['iso-27001', 'iso-27002'],
};

const revision = fiches('fiches-g3', [
  ['SMSI', 'Un système de management : décider, agir, vérifier, s\'améliorer, sur un périmètre.'],
  ['Chapitres 4 à 10', 'Contexte, leadership, planification, support, fonctionnement, évaluation, amélioration.'],
  ['Annexe A', '93 mesures en quatre thèmes : organisationnelles, personnes, physiques, technologiques.'],
  ["Déclaration d'applicabilité", 'Pour chaque mesure : applicable ou non, pourquoi, et où en est la mise en œuvre.'],
  ['Certification', 'Organisme accrédité, sur un périmètre ; cycle de trois ans avec surveillance annuelle.'],
  ['Non-conformité majeure', "Une exigence pas remplie du tout, ou de façon qui remet en cause le système."],
  ['Action corrective', 'Corriger, chercher la cause, agir sur la cause.'],
  ['Revue de direction', 'Au moins une fois par an : la direction regarde les résultats et décide.'],
]);

const qz = quiz('quiz-g3', 'Quiz du module 3', 8, [
  q('q1', 'Que demande d\'abord ISO/IEC 27001 ?', [
    ['Un système de management de la sécurité de l\'information, sur un périmètre', true], ['L\'achat d\'outils de sécurité précis', false], ['Le chiffrement de toutes les données', false], ['Un audit par l\'ANSSI', false],
  ], "La norme ne prescrit pas d'outils : elle demande une démarche organisée."),
  vf('q2', "Les 93 mesures de l'annexe A doivent toutes être appliquées.", false, "C'est une liste de contrôle ; chaque exclusion se justifie dans la déclaration d'applicabilité."),
  q('q3', 'Que contient la déclaration d\'applicabilité ?', [
    ["Pour chaque mesure de l'annexe A : applicable ou non, la justification, l'état de mise en œuvre", true], ['La liste des incidents de l\'année', false], ['Le contrat avec l\'organisme de certification', false], ['La politique de mots de passe', false],
  ], "C'est le document que l'auditeur lit en premier."),
  q('q4', "Logivia exclut la mesure « cycle de développement sécurisé » au motif qu'elle ne développe pas. Qu'en dire ?", [
    ['Exclusion injustifiée : Logivia développe son portail', true], ['Exclusion recevable', false], ['La mesure ne concerne que les éditeurs de logiciels', false], ['Il suffit de ne pas en parler', false],
  ], "Une exclusion doit être vraie ; l'auditeur vérifiera sur le terrain."),
  q('q5', "Un fournisseur présente son certificat ISO 27001. Que vérifiez-vous d'abord ?", [
    ['Le périmètre du certificat couvre-t-il le service qu\'il vous rend ?', true], ['La couleur du logo', false], ['Le nombre de salariés certifiés', false], ['Rien, le certificat suffit', false],
  ], "Un certificat ne vaut que pour son périmètre, et la date de validité compte aussi."),
  q('q6', "Aucune revue de direction n'a été tenue depuis la mise en place du SMSI. Comment classer ce constat ?", [
    ['Non-conformité majeure', true], ['Observation', false], ['Piste d\'amélioration', false], ['Non-conformité mineure', false],
  ], "Une exigence entière n'est pas remplie, et le pilotage par la direction n'est pas démontré."),
  q('q7', 'Quelles sont les trois étapes d\'une action corrective ?', [
    ['Corriger le cas, chercher la cause, agir sur la cause', true], ['Constater, archiver, oublier', false], ['Prévenir, détecter, réagir', false], ['Planifier, faire, vérifier', false],
  ], "Sans agir sur la cause, la même non-conformité revient."),
  q('q8', "Qui peut mener l'audit interne des procédures d'Hugo ?", [
    ["Une personne indépendante de ce qu'elle audite, pas Hugo", true], ['Hugo lui-même', false], ['Seulement l\'organisme de certification', false], ['La CNIL', false],
  ], "L'indépendance de l'auditeur est une exigence de la norme."),
  qm('q9', 'Que regarde la direction en revue de direction ? (plusieurs réponses)', [
    ['Les résultats des audits et les indicateurs', true], ['Les incidents et l\'état des risques', true], ['L\'avancement des actions', true], ['Le détail de la configuration des pare-feu', false],
  ], "Elle regarde les résultats et décide des objectifs, des ressources et des changements."),
  q('q10', 'Combien de temps dure un cycle de certification ISO 27001 ?', [
    ['Trois ans, avec un audit de surveillance chaque année', true], ['Un an, sans audit intermédiaire', false], ['Dix ans', false], ['Il est valable à vie', false],
  ], "Audit initial, deux audits de surveillance, puis renouvellement."),
]);

export default {
  id: 'g3-iso-27001',
  titre: 'Un système de management : ISO 27001',
  resume: "Ce que demande ISO/IEC 27001 : un système de management de la sécurité sur un périmètre, les chapitres 4 à 10, la roue de l'amélioration continue. Les 93 mesures de l'annexe A et la déclaration d'applicabilité. La certification, l'audit interne, les non-conformités, l'action corrective et la revue de direction. TP : relire une déclaration d'applicabilité et classer les constats d'un audit.",
  objectifs: [
    "Expliquer ce qu'est un SMSI et ce que demandent les chapitres 4 à 10 d'ISO 27001",
    "Relire une déclaration d'applicabilité et repérer une exclusion injustifiée",
    "Classer les constats d'un audit et rédiger une action corrective qui agit sur la cause",
    'Décrire le cycle de certification et le rôle de la revue de direction',
  ],
  activites: [smsi, annexe, audit, chapitres, tp, revision, qz],
};
