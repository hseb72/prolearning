import { lecon, texte, encadre, approfondir, refs, q, qm, vf, quiz, fiches, ordre } from '../cyber-fondamentaux/h.mjs';

const retablir = lecon('retablir-l-activite', "Rétablir l'activité", 11, [
  texte(`
Mardi 19 janvier au soir, l'éradication est faite. Il reste à tout remettre en marche, sans rouvrir la porte à l'attaquant ni s'épuiser.

### Redémarrer par priorités

On ne rallume pas tout en même temps. L'ordre suit les **priorités métiers**, établies dans le plan de continuité par une analyse d'impact : pour chaque activité, la **[[DMIA]]** (durée maximale d'interruption admissible) et la perte de données maximale admissible.

1. **Le socle** : réseau, annuaire assaini, sauvegardes reconstruites hors de l'annuaire, postes d'administration, EDR partout. Sans socle sain, tout le reste est fragile.
2. **Les applications vitales** : à Logivia, la planification des tournées et le logiciel d'entrepôt, dont la DMIA est de deux jours.
3. **Les fonctions importantes** : paie (l'échéance du mois approche), comptabilité, messagerie.
4. **Le reste**, au fil des jours.

### Redémarrer de façon contrôlée

Pour chaque application :

- serveurs **reconstruits**, données **restaurées et vérifiées** (module 3) ;
- un **test** par les métiers avant la mise en service : les données sont-elles complètes ? jusqu'à quelle date ? que faut-il ressaisir ?
- les postes des utilisateurs reconstruits ou vérifiés, et le **mot de passe changé** à la première connexion ;
- les accès des prestataires rouverts un par un, avec second facteur ;
- Internet rouvert **progressivement**, flux par flux.

### Surveiller

L'attaquant connaît désormais Logivia et peut revenir : la surveillance est **renforcée** pendant plusieurs semaines, avec des alertes sur les indicateurs de l'enquête, sur toute création de compte à privilèges et sur toute connexion inhabituelle. Une chasse aux menaces une à deux semaines après la réouverture vérifie qu'aucune porte n'a été oubliée.

### Ressaisir et rattraper

Entre la dernière sauvegarde saine et l'incident, des données manquent ; pendant le mode dégradé, d'autres ont été notées sur papier. Les métiers organisent la ressaisie, et la comptabilité vérifie les écarts (factures, paiements). Cela prend souvent plus de temps que la reconstruction technique.

### Prendre soin des équipes

Après deux semaines de crise, les équipes sont épuisées. Les récupérer, les remercier, et reconnaître le travail fait fait partie du rétablissement : l'épuisement fait partir des personnes clés dans les mois qui suivent.`),
  encadre('a_retenir', 'À retenir', `
- Redémarrer par priorités : socle, applications vitales, fonctions importantes, le reste.
- Reconstruire, restaurer, faire tester par les métiers, changer les mots de passe, rouvrir progressivement.
- Surveillance renforcée et chasse aux menaces après la réouverture.
- Ressaisie et rattrapage ; prendre soin des équipes.`),
  refs('anssi-crise', 'anssi-rancongiciel'),
]);

const retex = lecon('retour-d-experience', "Le retour d'expérience", 10, [
  texte(`
### Pourquoi et quand

Le **[[retour d'expérience]]** transforme une crise subie en progrès. On le mène **quelques semaines** après la crise : assez tard pour que les équipes aient récupéré, assez tôt pour que les souvenirs soient frais. La main courante en est la matière première.

### Sans chercher de coupable

Un retour d'expérience qui cherche un coupable n'apprend rien : chacun se protège, les erreurs se cachent, et la prochaine crise trouvera les mêmes failles. On cherche à comprendre **comment** l'organisation a permis l'incident et a réagi, pas **qui** a fauté. « Le correctif du VPN n'a pas été appliqué » appelle la question : pourquoi ? (pas d'inventaire des équipements exposés, pas de veille assignée, pas de fenêtre de maintenance pour le boîtier).

### Les questions

1. **Que s'est-il passé ?** La chronologie, côté attaquant et côté défense.
2. **Qu'est-ce qui a bien marché ?** À garder et à généraliser.
3. **Qu'est-ce qui a mal marché, ou manqué ?** Technique, organisation, décisions, communication.
4. **Pourquoi ?** Les causes profondes, souvent organisationnelles.
5. **Que change-t-on ?** Un plan d'actions.

### Le plan d'actions

Chaque action a un **responsable**, une **échéance** et un **critère** de fin. Le comité de sécurité suit le plan jusqu'à son terme ; un retour d'expérience dont les actions restent dans un tiroir ne sert qu'à se rassurer.

On partage aussi ce qui peut l'être : indicateurs avec le CERT-FR ou le CSIRT régional, enseignements avec les pairs du secteur. D'autres éviteront la même attaque.

### Mettre à jour la préparation

Le cycle se referme : le retour d'expérience alimente la **préparation** (module 1). Fiches réflexes, annuaire de crise, cartographie, contrats, sauvegardes, règles de détection : tout ce qui a manqué est corrigé avant le prochain incident.`),
  encadre('exemple', 'Ce que Logivia a appris', `
**Bien** : l'annuaire de crise imprimé et la messagerie de secours ; la copie hors ligne du mardi ; le contrat signé avec le prestataire ; l'EDR qui a protégé le serveur de paie.

**Mal** : le correctif du VPN, publié trois semaines avant, jamais appliqué ; le compte de service des sauvegardes administrateur du domaine, écart connu depuis un an ; aucune alerte sur la balise active pendant neuf jours ; la ressaisie des commandes, non prévue, qui a pris deux semaines.`),
  encadre('a_retenir', 'À retenir', `
- Quelques semaines après la crise, à partir de la main courante.
- Sans chercher de coupable : comprendre comment l'organisation a permis l'incident.
- Bien, mal, pourquoi, que change-t-on : un plan d'actions avec responsable, échéance et critère, suivi jusqu'au bout.
- Partager ce qui peut l'être, et mettre à jour la préparation.`),
  refs('nist-800-61', 'anssi-crise'),
]);

const exercer = lecon('s-exercer', "S'exercer avant la prochaine fois", 9, [
  texte(`
Une organisation qui ne s'est jamais exercée découvre ses failles pendant la crise. Un exercice les révèle à moindre coût.

### Les formats

| Format | Principe | Pour qui |
|---|---|---|
| **[[Exercice sur table]]** | On déroule un scénario autour d'une table ; un animateur apporte les événements, les participants disent ce qu'ils feraient | Direction, cellule de crise ; deux à trois heures |
| **Exercice de simulation** | La cellule de crise travaille comme pour de vrai, dans ses locaux, avec ses outils ; les événements arrivent par téléphone et courriel, joués par une équipe d'animation | Cellules décisionnelle et opérationnelle ; une demi-journée à une journée |
| **Exercice technique** | On restaure réellement une application depuis la copie hors ligne, on bascule sur le site de secours, on reconstruit un contrôleur de domaine | Équipes techniques |

### Bien préparer un exercice

- **Des objectifs** précis : vérifier que l'annuaire de crise fonctionne, que la cellule tient ses délais de notification, que la restauration du WMS tient en deux jours.
- **Un scénario réaliste**, tiré des menaces du secteur et de l'analyse des risques, avec des événements (les « stimuli ») qui obligent à décider : une journaliste appelle, l'attaquant publie un échantillon, l'assureur demande la chronologie.
- **Des observateurs** qui notent ce qui se passe, sans intervenir.
- **Un retour à chaud**, puis un **retour d'expérience** et un plan d'actions, comme pour une vraie crise.

### Le rythme

Un exercice sur table par an au moins avec la direction, un exercice technique de restauration par an pour chaque application vitale, et un exercice de simulation tous les deux à trois ans. L'ANSSI publie un guide complet pour organiser un exercice de gestion de crise cyber.`),
  encadre('a_retenir', 'À retenir', `
- Exercice sur table, simulation, exercice technique : trois formats complémentaires.
- Des objectifs précis, un scénario réaliste avec des stimuli, des observateurs, un retour d'expérience.
- Au moins un exercice sur table par an avec la direction, et une restauration réelle par an.`),
  refs('anssi-exercice'),
]);

const remettre = ordre('remettre-en-route', 'Remettre Logivia en route', 3,
  "Remettez dans l'ordre la remise en route du système d'information de Logivia après l'éradication.", [
    'Vérifier que les contrôleurs de domaine assainis répliquent et que krbtgt a été réinitialisé deux fois',
    'Remettre en service les sauvegardes, reconstruites hors de l\'annuaire de production',
    'Reconstruire le logiciel d\'entrepôt et la planification des tournées, et restaurer leurs données',
    'Faire tester les deux applications par Karim et son équipe avant la mise en service',
    'Rouvrir les postes des quais, avec changement de mot de passe à la première connexion',
    'Rouvrir Internet flux par flux et lancer la chasse aux menaces une semaine plus tard',
  ], "Le socle d'abord, puis les applications vitales testées par les métiers, puis les utilisateurs, et enfin l'ouverture vers l'extérieur sous surveillance.");

const scenario = {
  id: 'logivia-le-retour-d-experience',
  type: 'scenario',
  titre: "Logivia : la réunion de retour d'expérience",
  dureeEstimeeMinutes: 6,
  contexte: "Mi-février. Nadia anime le retour d'expérience avec les deux cellules de crise et le prestataire. La réunion peut tourner court ; vous l'aidez à la mener.",
  debut: 'n1',
  noeuds: {
    n1: {
      texte: "Dès le début, un membre du comité lance : « Le vrai problème, c'est Julien : c'était à lui d'appliquer le correctif du VPN. » Julien se tait. Que fait Nadia ?",
      choix: [
        { texte: "Elle recadre : on cherche à comprendre pourquoi le correctif n'a pas été appliqué (pas d'inventaire des équipements exposés, pas de veille assignée, pas de fenêtre de maintenance), pas un coupable", points: 2, retour: "Le correctif manqué est le symptôme d'une organisation ; désigner un coupable aurait fait taire tout le monde et laissé la cause en place.", suivant: 'n2' },
        { texte: "Elle note « Julien : faute » dans le compte rendu", points: 0, retour: "Plus personne ne dira rien de ses erreurs, et la prochaine faille restera cachée.", suivant: 'n2' },
        { texte: "Elle passe au point suivant sans rien dire", points: 0, retour: "Le silence vaut approbation : la réunion devient un tribunal.", suivant: 'n2' },
      ],
    },
    n2: {
      texte: "La liste des améliorations atteint 34 points. Comment la transformer en plan d'actions ?",
      choix: [
        { texte: "Retenir une dizaine d'actions prioritaires, chacune avec un responsable, une échéance et un critère de fin, suivies par le comité de sécurité ; les autres vont au plan de l'année suivante", points: 2, retour: "Un plan tenable, suivi, qui traite d'abord les causes de l'incident.", suivant: 'n3' },
        { texte: "Tout lancer en même temps, avec Nadia comme responsable de tout", points: 0, retour: "Rien n'aboutira, et Nadia s'épuisera.", suivant: 'n3' },
        { texte: "Envoyer la liste par courriel à tous et laisser chacun s'organiser", points: 0, retour: "Sans responsable ni échéance, une liste reste une liste.", suivant: 'n3' },
      ],
    },
    n3: {
      texte: "Bertrand demande : « Comment saurons-nous, l'an prochain, que nous sommes vraiment mieux préparés ? »",
      choix: [
        { texte: "Par un exercice : une simulation de crise à l'automne avec la direction, et une restauration réelle du logiciel d'entrepôt depuis la copie hors ligne, chronométrée", points: 2, retour: "Un exercice vérifie ce que les plans promettent, avant la prochaine attaque.", suivant: 'fin' },
        { texte: "Par le nombre d'actions terminées du plan", points: 1, retour: "Utile, mais une action terminée ne prouve pas que l'organisation réagira mieux. Un exercice le montre.", suivant: 'fin' },
        { texte: "Par une attestation du prestataire", points: 0, retour: "Une attestation ne remplace pas l'épreuve des faits.", suivant: 'fin' },
      ],
    },
  },
  paliers: [
    { minPoints: 6, etoiles: 3, message: "Excellent : un retour d'expérience sans coupable, un plan tenable, et des exercices pour le vérifier." },
    { minPoints: 3, etoiles: 2, message: "Bonne base. Relisez les leçons sur le retour d'expérience et les exercices." },
    { minPoints: 0, etoiles: 1, message: 'Relisez les leçons du module, puis rejouez.' },
  ],
};

const suite = lecon('et-maintenant', 'Et maintenant : la fin du cursus', 3, [
  texte(`
Vous terminez la dernière formation du cursus Cybersécurité. Vous savez maintenant préparer la réponse aux incidents, qualifier et confiner, préserver les preuves, enquêter et éradiquer, piloter une crise, tenir les délais de notification, communiquer, rétablir l'activité, apprendre et vous exercer.

Le cursus a suivi Logivia du socle à la crise : les principes, les réseaux, les systèmes, les identités, la gouvernance, la cryptographie, les applications, le cloud, la détection, et enfin la réponse. Chaque formation reste disponible pour y revenir quand votre travail le demande.

Logivia continue : le VPN a un second facteur et des correctifs suivis, le compte des sauvegardes n'est plus administrateur du domaine, les sauvegardes vivent hors de l'annuaire, et un exercice de crise est prévu à l'automne.`),
  encadre('a_retenir', 'Trois vérifications à faire cette semaine', `
1. Retrouver l'annuaire de crise de votre organisation, et vérifier qu'il existe sur papier, avec des numéros joignables hors de l'entreprise.
2. Demander quand la dernière restauration réelle de votre application la plus importante a été exercée, et combien de temps elle a pris.
3. Vérifier que vous savez qui, dans votre organisation, notifie la CNIL et, le cas échéant, l'ANSSI.`),
], { obligatoire: false });

const revision = fiches('fiches-i5', [
  ['Ordre de redémarrage', 'Socle, applications vitales, fonctions importantes, le reste.'],
  ['DMIA', "Durée maximale d'interruption admissible d'une activité."],
  ['Redémarrage contrôlé', 'Reconstruire, restaurer, tester par les métiers, changer les mots de passe.'],
  ['Après la réouverture', 'Surveillance renforcée et chasse aux menaces.'],
  ['Retour d\'expérience', 'Quelques semaines après, sans coupable, à partir de la main courante.'],
  ['Plan d\'actions', 'Responsable, échéance, critère de fin, suivi par le comité.'],
  ['Exercice sur table', 'Scénario déroulé autour d\'une table avec la direction.'],
  ['Rythme des exercices', 'Sur table chaque année, restauration réelle chaque année, simulation tous les deux à trois ans.'],
]);

const qz = quiz('quiz-i5', 'Quiz du module 5', 8, [
  q('q1', 'Que remet-on en service en premier après l\'éradication ?', [
    ['Le socle : réseau, annuaire assaini, sauvegardes, postes d\'administration', true], ['La messagerie', false], ['Tous les postes en même temps', false], ['Le site internet vitrine', false],
  ], 'Sans socle sain, tout le reste est fragile.'),
  q('q2', "Que désigne la DMIA ?", [
    ["La durée maximale d'interruption admissible d'une activité", true], ['La durée de conservation des journaux', false], ['Le délai de notification à la CNIL', false], ['La durée de vie d\'un ticket Kerberos', false],
  ], 'Elle fixe les priorités de redémarrage.'),
  vf('q3', "Une application restaurée peut être mise en service sans test par les métiers.", false, 'Les métiers vérifient que les données sont complètes et ce qu\'il faut ressaisir.'),
  q('q4', 'Pourquoi renforcer la surveillance après la réouverture ?', [
    ["Parce que l'attaquant connaît l'organisation et peut revenir par une porte oubliée", true], ['Pour justifier le budget', false], ['Parce que la loi l\'impose', false], ['Ce n\'est pas utile', false],
  ], 'Une chasse aux menaces une à deux semaines après vérifie aussi l\'éradication.'),
  q('q5', "Quand mener le retour d'expérience ?", [
    ['Quelques semaines après la crise, quand les équipes ont récupéré', true], ['Pendant la crise', false], ['Un an après', false], ['Jamais, pour ne pas raviver de mauvais souvenirs', false],
  ], 'Les souvenirs sont encore frais, la main courante est la matière première.', ['nist-800-61']),
  q('q6', "Un retour d'expérience désigne un coupable. Quel est le risque ?", [
    ['Chacun se protège, les erreurs se cachent et les causes restent en place', true], ['Aucun', false], ['La réunion dure moins longtemps', false], ['L\'assureur refuse de payer', false],
  ], 'On cherche comment l\'organisation a permis l\'incident.'),
  qm('q7', "Que doit avoir chaque action du plan issu du retour d'expérience ? (plusieurs réponses)", [
    ['Un responsable', true], ['Une échéance', true], ['Un critère de fin', true], ['Le nom de la personne qui a commis l\'erreur', false],
  ], 'Et un suivi par le comité de sécurité jusqu\'au terme.'),
  q('q8', "Qu'est-ce qu'un exercice sur table ?", [
    ['Un scénario déroulé autour d\'une table, où les participants disent ce qu\'ils feraient', true], ['Une restauration réelle de serveur', false], ['Un test d\'intrusion', false], ['Une formation en ligne', false],
  ], "Idéal pour entraîner la direction en deux à trois heures.", ['anssi-exercice']),
  vf('q9', 'Le retour d\'expérience doit alimenter la préparation du prochain incident.', true, 'Le cycle se referme : fiches réflexes, annuaire, contrats, sauvegardes, détection.'),
  q('q10', "Comment vérifier qu'une organisation est mieux préparée qu'avant la crise ?", [
    ['Par un exercice qui met les plans à l\'épreuve', true], ['Par le nombre de pages des procédures', false], ['Par l\'achat de nouveaux outils', false], ['Par une attestation du prestataire', false],
  ], 'Un exercice vérifie ce que les plans promettent.', ['anssi-exercice']),
]);

export default {
  id: 'i5-retablir-et-apprendre',
  titre: 'Rétablir et apprendre',
  resume: "Redémarrer par priorités et de façon contrôlée, surveiller, ressaisir, prendre soin des équipes. Le retour d'expérience sans coupable et son plan d'actions. S'exercer : exercice sur table, simulation, exercice technique. Cas pratique : la réunion de retour d'expérience.",
  objectifs: [
    "Organiser le rétablissement de l'activité par priorités",
    "Mener un retour d'expérience sans chercher de coupable",
    "Construire et suivre un plan d'actions",
    "Organiser des exercices de crise",
  ],
  activites: [retablir, retex, exercer, remettre, scenario, suite, revision, qz],
};
