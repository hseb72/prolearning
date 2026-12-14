import { lecon, texte, encadre, approfondir, refs, q, qm, vf, quiz, fiches, ordre } from '../cyber-fondamentaux/h.mjs';

const mesurer = lecon('mesurer-et-ameliorer', 'Mesurer et améliorer la détection', 12, [
  texte(`
Une détection qu'on ne mesure pas se dégrade : les sources changent, les règles vieillissent, le bruit monte. Quelques indicateurs suffisent.

### Les indicateurs utiles

| Indicateur | Ce qu'il mesure | Comment le lire |
|---|---|---|
| **Délai de détection** (MTTD) | Du début de l'attaque à l'alerte | Il raccourcit le [[temps de présence]] de l'attaquant |
| **Délai de prise en charge** | De l'alerte à son triage | Une alerte critique lue le lendemain ne sert à rien |
| **Délai de résolution** (MTTR) | De l'alerte à la fin de l'incident | Mesure aussi la réponse, pas seulement la détection |
| **Couverture d'ATT&CK** | Les techniques prioritaires couvertes par une règle **testée** | Une carte, technique par technique ; pas un pourcentage de toute la matrice |
| **Taux de faux positifs par règle** | La part d'alertes classées faux positif | Au-delà de quelques dizaines par mois sans vrai positif, la règle se règle ou disparaît |
| **Sources muettes** | Les sources qui n'envoient plus rien | Doit être nul ; chaque silence est une enquête |

Méfiance envers les indicateurs qui flattent : « 2 000 règles actives » ou « 99 % des alertes traitées en moins d'une heure » ne disent rien si les règles ne se déclenchent pas ou si les alertes sont closes sans lecture. Un indicateur se lit toujours avec la question : **aurions-nous vu l'attaque ?**

### Exercer : l'équipe violette

Le meilleur moyen de savoir si l'on détecte, c'est d'essayer. Dans un **exercice d'équipe violette**, une équipe joue l'attaquant (rouge) et rejoue des techniques choisies, **à visage découvert**, pendant que l'équipe de détection (bleue) regarde ce qui remonte. Pour chaque technique :

- l'alerte est-elle sortie ? en combien de temps ?
- sinon : la source manquait-elle ? le champ ? la règle ? la règle était-elle trop étroite ?
- l'analyste a-t-il compris l'alerte et suivi la fiche réflexe ?

Chaque trou devient une action : collecter une source, écrire une règle, corriger une fiche. On rejoue la technique une fois la correction faite. Les tests d'Atomic Red Team et les scénarios tirés d'incidents réels (comme celui du 9 décembre) en sont la matière.

### Revoir les règles

Une revue régulière, mensuelle pour les règles bruyantes, semestrielle pour toutes :

- une règle qui n'a jamais sonné : est-elle encore testée ? la source existe-t-elle encore ?
- une règle très bruyante : la régler ou la supprimer ;
- chaque **exclusion** : est-elle toujours justifiée ? (le serveur exclu a-t-il été décommissionné, son adresse réattribuée ?) ;
- les nouvelles techniques et les nouveaux actifs (le portail dans le cloud) : sont-ils couverts ?

### Passer la main à la réponse

La détection s'arrête là où l'incident commence. Le passage doit être clair :

- **qui** l'analyste prévient, et par quel canal (l'astreinte, un numéro connu) ;
- **ce qu'il transmet** : la chronologie, les machines et comptes en cause, les alertes liées, ce qui a déjà été fait ;
- **ce qu'il a le droit de faire seul** : isoler un poste par l'EDR, désactiver un compte, bloquer une adresse ; tout le reste se décide avec le responsable de l'incident.

La formation « Réponse aux incidents et gestion de crise » prend le relais à ce moment.`),
  encadre('a_retenir', 'À retenir', `
- Délai de détection, délai de prise en charge, couverture d'ATT&CK testée, faux positifs par règle, sources muettes.
- Un indicateur se lit avec une question : aurions-nous vu l'attaque ?
- L'exercice d'équipe violette prouve ce qu'on détecte et révèle les trous.
- Revoir règles et exclusions ; préparer le passage à la réponse : qui prévenir, quoi transmettre, quoi faire seul.`),
  refs('atomic-red-team', 'mitre-attack', 'nist-csf'),
]);

const salaries = lecon('surveiller-dans-les-regles', 'Surveiller dans les règles : salariés et vie privée', 9, [
  texte(`
Les journaux de sécurité décrivent l'activité de personnes : connexions, sites visités, fichiers ouverts. Les collecter et les analyser est un **traitement de données personnelles**, soumis au RGPD et au Code du travail.

### Ce que demandent la loi et la CNIL

- **Une finalité précise** : la sécurité du système d'information. Les journaux ne servent pas à surveiller la productivité, ni à vérifier les horaires.
- **La proportionnalité** : collecter ce qui sert à détecter et enquêter, pas tout « au cas où » ; limiter l'accès aux analystes qui en ont besoin.
- **L'information des salariés** : la charte informatique ou une note dit quels journaux sont collectés, pourquoi, combien de temps, et qui y accède. Aucun dispositif de contrôle de l'activité ne peut être mis en place à l'insu des salariés.
- **Le comité social et économique** (CSE) est informé et consulté avant la mise en place d'un dispositif qui permet de contrôler l'activité des salariés, ce qu'est un SIEM.
- **Une durée de conservation** définie : six mois à un an, comme recommandé par la CNIL, sauf incident en cours.
- **Le registre des traitements** mentionne la journalisation ; une analyse d'impact (AIPD) peut être nécessaire pour un dispositif étendu, par exemple l'analyse de comportement des utilisateurs.
- **La protection des journaux eux-mêmes** : ils sont sensibles ; les accès aux journaux sont eux-mêmes journalisés.

### Les situations délicates

- Une alerte révèle qu'un salarié consulte des sites sans rapport avec son travail : ce n'est pas un sujet de sécurité tant qu'il n'y a pas de risque. L'analyste ne fait pas la police des usages.
- Une enquête porte sur un salarié précis (suspicion de vol de données) : elle se décide avec la direction, les ressources humaines et le délégué à la protection des données, pas par l'analyste seul, et dans le respect des droits de la personne.
- Les fichiers et messages identifiés comme **personnels** ne s'ouvrent pas hors de la présence du salarié, sauf risque ou événement particulier.`),
  encadre('exemple', 'Logivia : la demande du directeur d\'agence', `
Le directeur de l'agence de Mâcon demande à Hugo « la liste des heures de connexion de Karim sur le mois, pour vérifier ses horaires ». Hugo refuse poliment et renvoie vers Claire Dubois, aux ressources humaines, et vers Élodie Marchand, déléguée à la protection des données : les journaux de sécurité ne servent pas au contrôle des horaires, et la charte de Logivia le dit.`),
  encadre('a_retenir', 'À retenir', `
- Les journaux sont des données personnelles : finalité de sécurité, proportionnalité, conservation limitée.
- Salariés informés, CSE consulté, registre à jour ; AIPD pour un dispositif étendu.
- L'analyste ne fait pas la police des usages ; une enquête sur une personne se décide avec la direction, les RH et le DPO.`),
  refs('cnil-journalisation'),
]);

const etapes = ordre('du-trou-a-la-regle', "De l'exercice à la correction", 3,
  "Remettez dans l'ordre le traitement d'une technique non détectée lors d'un exercice d'équipe violette.", [
    "L'équipe rouge rejoue la création d'un compte de service à privilèges, à visage découvert",
    "Aucune alerte ne sort : l'équipe bleue constate le trou",
    "L'analyse montre que les journaux du contrôleur de domaine ne remontent plus depuis une mise à jour",
    'La collecte est rétablie, et une alerte « source muette » est ajoutée',
    "L'équipe rouge rejoue la technique : l'alerte sort en deux minutes",
    'La carte de couverture et le compte rendu de l\'exercice sont mis à jour',
  ], "Rejouer, constater, comprendre, corriger, rejouer pour prouver, puis consigner.");

const scenario = {
  id: 'logivia-le-bilan-des-six-mois',
  type: 'scenario',
  titre: 'Logivia : le bilan des six mois',
  dureeEstimeeMinutes: 6,
  contexte: "Six mois après l'incident du 9 décembre, Nadia présente au comité de direction le bilan de la détection. Bertrand Muller, le directeur général, et Sophie Lambert, la DAF, posent les questions.",
  debut: 'n1',
  noeuds: {
    n1: {
      texte: "Bertrand demande : « Concrètement, est-ce qu'on verrait aujourd'hui une attaque comme celle de décembre ? » Que présente Nadia ?",
      choix: [
        { texte: "Le résultat de l'exercice d'équipe violette du mois dernier : l'attaque de décembre rejouée étape par étape, avec l'heure de chaque alerte et les deux étapes encore non détectées", points: 2, retour: "Une réponse vérifiée, qui montre aussi ce qui manque : la direction peut décider en connaissance de cause.", suivant: 'n2' },
        { texte: "Le nombre de règles actives : 1 800, contre 40 il y a six mois", points: 0, retour: "Le nombre de règles ne dit pas si elles se déclenchent, ni si quelqu'un lit leurs alertes.", suivant: 'n2' },
        { texte: "« Oui, nous avons acheté un SIEM »", points: 0, retour: "Un outil n'est pas une détection : il faut des sources, des règles testées et des personnes.", suivant: 'n2' },
      ],
    },
    n2: {
      texte: "Sophie remarque que le prestataire de détection coûte cher et propose de ne garder la surveillance qu'aux heures ouvrées. Que conseille Nadia ?",
      choix: [
        { texte: "Rappeler que l'attaque de décembre a eu lieu entre 1 h et 3 h du matin ; garder une surveillance continue au moins pour les alertes critiques, quitte à réduire le périmètre du reste", points: 2, retour: "Les attaquants choisissent les nuits et les week-ends. On ajuste le périmètre, pas les heures.", suivant: 'n3' },
        { texte: "Accepter : les alertes de la nuit seront lues le matin", points: 0, retour: "En décembre, l'exfiltration a duré trente minutes, à 2 h du matin. Le matin, il était trop tard.", suivant: 'n3' },
        { texte: "Doubler le contrat pour tout surveiller davantage", points: 0, retour: "Plus de surveillance sans priorités n'apporte que du bruit et des coûts.", suivant: 'n3' },
      ],
    },
    n3: {
      texte: "Bertrand propose enfin d'utiliser le SIEM pour repérer « les salariés qui passent trop de temps sur Internet ». Que répond Nadia ?",
      choix: [
        { texte: "Que la finalité déclarée des journaux est la sécurité ; un autre usage demanderait une autre base légale, l'information des salariés et la consultation du CSE, et elle le déconseille", points: 2, retour: "Détourner les journaux de sécurité ruinerait la confiance des salariés et exposerait Logivia à la CNIL.", suivant: 'fin' },
        { texte: "Que c'est possible dès demain", points: 0, retour: "Ce serait un détournement de finalité, interdit par le RGPD, sans information ni consultation du CSE.", suivant: 'fin' },
        { texte: "Qu'il suffit de ne pas le dire aux salariés", points: 0, retour: "Un contrôle à l'insu des salariés est illicite, et la preuve obtenue ainsi serait irrecevable.", suivant: 'fin' },
      ],
    },
  },
  paliers: [
    { minPoints: 6, etoiles: 3, message: 'Excellent : des preuves, des priorités et le respect des salariés.' },
    { minPoints: 3, etoiles: 2, message: 'Bonne base. Relisez les leçons sur la mesure et sur la surveillance des salariés.' },
    { minPoints: 0, etoiles: 1, message: 'Relisez les leçons du module, puis rejouez.' },
  ],
};

const suite = lecon('et-maintenant', 'Et maintenant : la suite du cursus', 3, [
  texte(`
Vous savez maintenant organiser la détection autour de MITRE ATT&CK, choisir et centraliser les journaux, reconstituer une chronologie, écrire et tester des règles Sigma, trier une file d'alertes, chasser les menaces, mesurer et exercer la détection, dans le respect des salariés.

Une formation termine le cursus :

- **Réponse aux incidents et gestion de crise** : quand l'alerte est réelle, que faire, dans quel ordre, avec qui, et comment communiquer.

Logivia continue : l'exemption de second facteur du prestataire a disparu, trois règles auraient vu l'attaque du 9 décembre, et un exercice d'équipe violette est prévu chaque semestre.`),
  encadre('a_retenir', 'Trois vérifications à faire cette semaine', `
1. Vérifier qu'une alerte sort quand une source de journaux devient muette.
2. Choisir une règle de votre SIEM et retrouver le test qui prouve qu'elle se déclenche.
3. Relire ce que votre charte informatique dit de la journalisation.`),
], { obligatoire: false });

const revision = fiches('fiches-d5', [
  ['MTTD', "Délai entre le début d'une attaque et l'alerte."],
  ['MTTR', "Délai entre l'alerte et la fin de l'incident."],
  ['Couverture d\'ATT&CK', 'Techniques prioritaires couvertes par une règle testée.'],
  ['Équipe violette', 'Attaque rejouée à visage découvert pour vérifier ce qui est détecté.'],
  ['Revue des règles', 'Règles muettes, bruyantes, exclusions encore justifiées, nouveaux actifs.'],
  ['Passage à la réponse', 'Qui prévenir, quoi transmettre, ce que l\'analyste fait seul.'],
  ['Journaux et RGPD', 'Finalité de sécurité, proportionnalité, conservation limitée.'],
  ['CSE', 'Informé et consulté avant un dispositif qui permet de contrôler l\'activité.'],
]);

const qz = quiz('quiz-d5', 'Quiz du module 5', 8, [
  q('q1', 'Quel indicateur dit le mieux si la détection fonctionne ?', [
    ["Le résultat d'un exercice où l'on rejoue des attaques : alertes sorties, délais, trous", true], ['Le nombre de règles actives', false], ['Le volume de journaux collectés', false], ['Le prix du SIEM', false],
  ], 'Un indicateur se lit avec la question : aurions-nous vu l\'attaque ?'),
  q('q2', "Que mesure le délai de détection (MTTD) ?", [
    ["Le temps entre le début d'une attaque et l'alerte", true], ['Le temps de résolution d\'un incident', false], ['La durée de conservation des journaux', false], ['Le temps de réponse du SIEM', false],
  ], "Il réduit le temps de présence de l'attaquant."),
  q('q3', "Qu'est-ce qu'un exercice d'équipe violette ?", [
    ['Une équipe rejoue des techniques à visage découvert pendant que la détection observe ce qui remonte', true], ['Un test d\'intrusion secret', false], ['Une formation à la sensibilisation', false], ['Un audit de conformité', false],
  ], 'Chaque trou devient une action, puis on rejoue.', ['atomic-red-team']),
  vf('q4', 'Une couverture d\'ATT&CK se mesure en comptant les techniques pour lesquelles une règle existe, testée ou non.', false, 'Seule une règle testée compte ; et on vise les techniques prioritaires, pas toute la matrice.', ['mitre-attack']),
  qm('q5', "Que vérifie une revue des règles ? (plusieurs réponses)", [
    ['Les règles qui n\'ont jamais sonné', true], ['Les règles très bruyantes', true], ['Les exclusions encore justifiées', true], ['La couleur des tableaux de bord', false],
  ], 'Une exclusion devenue inutile est un angle mort.'),
  q('q6', 'Un directeur demande les heures de connexion d\'un salarié pour vérifier ses horaires. Que fait l\'analyste ?', [
    ['Il refuse et renvoie vers les ressources humaines et le DPO : ce n\'est pas la finalité des journaux de sécurité', true], ['Il envoie l\'export', false], ['Il le fait discrètement', false], ['Il supprime les journaux', false],
  ], 'Détourner la finalité est interdit par le RGPD.', ['cnil-journalisation']),
  vf('q7', 'Le CSE doit être informé et consulté avant la mise en place d\'un dispositif permettant de contrôler l\'activité des salariés.', true, 'Un SIEM qui journalise les connexions en fait partie.'),
  q('q8', "Au passage de la détection à la réponse, que transmet l'analyste ?", [
    ['La chronologie, les machines et comptes en cause, les alertes liées et ce qui a déjà été fait', true], ['Seulement le numéro de l\'alerte', false], ['Rien, la réponse refait tout', false], ['Les journaux bruts de tout le mois', false],
  ], "C'est le point de départ de la réponse à l'incident."),
  q('q9', "La direction veut limiter la surveillance aux heures ouvrées pour économiser. Quel est le risque ?", [
    ['Les attaques ont souvent lieu la nuit et le week-end, précisément quand personne ne regarde', true], ['Aucun', false], ['Les journaux seront perdus', false], ['Le SIEM s\'arrêtera', false],
  ], "Garder au moins les alertes critiques en continu."),
  vf('q10', 'Une alerte « source muette » est utile.', true, 'Une source qui se tait est un angle mort, parfois créé par l\'attaquant.'),
]);

export default {
  id: 'd5-piloter-et-ameliorer',
  titre: 'Piloter et améliorer la détection',
  resume: "Mesurer la détection (délais, couverture d'ATT&CK testée, faux positifs, sources muettes), l'exercer en équipe violette, revoir règles et exclusions, préparer le passage à la réponse. Surveiller dans les règles : RGPD, information des salariés, CSE, proportionnalité.",
  objectifs: [
    'Choisir des indicateurs qui disent si l\'on verrait une attaque',
    "Organiser un exercice d'équipe violette et en tirer des actions",
    'Préparer le passage de la détection à la réponse',
    'Respecter le RGPD et le droit du travail dans la surveillance',
  ],
  activites: [mesurer, salaries, etapes, scenario, suite, revision, qz],
};
