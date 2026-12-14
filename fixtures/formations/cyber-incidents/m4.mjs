import { lecon, texte, encadre, approfondir, refs, q, qm, vf, quiz, fiches } from '../cyber-fondamentaux/h.mjs';

const piloter = lecon('piloter-la-crise', 'Piloter la crise', 10, [
  texte(`
Vendredi, 6 heures. La cellule de crise décisionnelle se réunit pour la première fois, en visioconférence sur la messagerie de secours : Bertrand Muller (directeur de crise), Sophie Lambert (finances), Karim Haddad (exploitation des entrepôts), Élodie Marchand (juriste et DPO), Claire Dubois (ressources humaines), Paul Mercier (relations clients) et Nadia Benali (RSSI). Hugo tient la main courante.

### Le rythme

Une crise désorganise tout ; la cellule remet de l'ordre par un **rythme fixe** :

- des **points de situation** à heures fixes (par exemple 8 h, 13 h, 18 h), courts, toujours dans le même ordre : situation technique, impact sur l'activité, obligations et communication, décisions à prendre ;
- entre deux points, chacun travaille ; on ne réunit pas tout le monde à chaque nouvelle.

### Le tableau de situation

Un document unique, tenu à jour par la RSSI ou le responsable de l'incident, dit à chaque point :

- ce qui est **établi** et ce qui est **supposé** ;
- ce qui fonctionne, ce qui est arrêté, ce qui tourne en mode dégradé ;
- les actions en cours, leur responsable, leur échéance ;
- les obligations et leurs **délais** (module suivant) ;
- les décisions attendues de la direction.

### Décider

Les décisions d'une crise cyber se prennent avec des informations incomplètes. La cellule :

- **fixe les priorités métiers** : qu'est-ce qui doit repartir d'abord ? (À Logivia : les tournées et l'entrepôt de Mâcon, avant la comptabilité.)
- **arbitre** les mesures lourdes : couper Internet, arrêter une application, reconstruire l'annuaire ;
- **décide** de la communication, de la plainte, des notifications ;
- **consigne** chaque décision dans la main courante, avec sa raison : on la relira, peut-être devant un juge ou un assureur.

### Durer

Une crise de rançongiciel dure en général plusieurs semaines avant le retour à la normale. Il faut prévoir :

- des **relèves** dans les deux cellules ;
- un fonctionnement en **mode dégradé** tenable plusieurs jours (bons papier, tournées imprimées, paie de secours) ;
- des **moyens** : achats en urgence de postes, renforts temporaires, hébergement des prestataires.

### Sortir de la crise

La crise se clôt par une décision explicite de la direction, quand l'activité a repris et que la menace est maîtrisée. On repasse alors en gestion d'incident, avec la surveillance renforcée et le retour d'expérience (module 5).`),
  encadre('a_retenir', 'À retenir', `
- Un rythme fixe de points de situation, toujours dans le même ordre.
- Un tableau de situation unique : établi, supposé, activité, actions, délais, décisions attendues.
- La direction fixe les priorités métiers, arbitre, décide, et chaque décision est consignée avec sa raison.
- Prévoir la durée : relèves, mode dégradé tenable, moyens ; sortie de crise décidée explicitement.`),
  refs('anssi-crise'),
]);

const obligations = lecon('obligations-et-delais', 'Obligations et délais', 12, [
  texte(`
Plusieurs obligations courent **en même temps**, chacune avec son destinataire et son délai. Les manquer expose à des sanctions, ou à la perte de l'indemnisation par l'assurance. Le juridique les suit dès la première heure.

| Obligation | Destinataire | Délai | Texte |
|---|---|---|---|
| **Violation de données personnelles** | CNIL | **72 heures** après en avoir pris connaissance, quitte à compléter ensuite | RGPD, article 33 |
| **Information des personnes** | Personnes concernées | Dans les meilleurs délais, si le risque pour elles est **élevé** | RGPD, article 34 |
| **Incident important** (entités essentielles et importantes) | ANSSI | **Alerte précoce sous 24 heures**, notification sous **72 heures**, rapport final **un mois** après la notification | Directive NIS 2, article 23, et sa transposition |
| **Plainte** | Police ou gendarmerie | **72 heures** après la connaissance de l'attaque, pour être indemnisé par l'assurance | Code des assurances, article L12-10-1 |
| **Déclaration de sinistre** | Assureur | Selon le contrat, souvent quelques jours | Contrat d'assurance |
| **Clients et partenaires** | Selon les contrats | Selon les clauses (souvent 24 à 72 heures) | Contrats |

### Les pièges

- **Le point de départ** : les délais courent à partir du moment où l'on **prend connaissance** de l'incident, pas de la fin de l'enquête. Un chiffrement des données des salariés est déjà une violation de données personnelles (de **disponibilité**), même avant de savoir si elles ont été volées.
- **Attendre d'avoir tout compris** : on notifie ce qu'on sait dans le délai, et on complète ensuite. La CNIL et l'ANSSI acceptent des notifications en plusieurs temps.
- **Oublier une obligation** parce qu'une autre est faite : notifier l'ANSSI ne dispense pas de notifier la CNIL, ni de porter plainte.
- **L'information des personnes** : si des RIB, des données de santé ou des pièces d'identité ont été volés, le risque est élevé ; on informe les personnes, avec des conseils concrets (vigilance face aux faux appels de la banque, faux courriels).

### Porter plainte

La plainte se dépose auprès de la police, de la gendarmerie ou du parquet ; pour les attaques importantes, les services spécialisés (section cyber du parquet de Paris, offices spécialisés) peuvent être saisis. On apporte la main courante, la note de rançon, les indicateurs, et l'on garde les preuves à disposition des enquêteurs. Cybermalveillance.gouv.fr aide les victimes à préparer leur démarche.`),
  approfondir('Quand les données sont publiées', `
Si l'attaquant publie un échantillon puis l'ensemble des données sur son site, la situation change peu sur le plan juridique : la violation était déjà notifiée. Il faut en revanche compléter la notification à la CNIL, réévaluer le risque pour les personnes et, souvent, les informer à nouveau. On ne télécharge pas les données publiées depuis un poste de l'entreprise ; on laisse le prestataire ou les autorités les analyser.`, ['cnil-violations']),
  encadre('a_retenir', 'À retenir', `
- CNIL sous 72 heures ; personnes informées si le risque est élevé.
- NIS 2 : alerte précoce sous 24 heures, notification sous 72 heures, rapport final sous un mois.
- Plainte sous 72 heures pour être indemnisé par l'assurance ; déclaration à l'assureur selon le contrat.
- Les délais courent dès la prise de connaissance ; notifier ce qu'on sait, puis compléter.`),
  refs('cnil-violations', 'nis2', 'code-assurances', 'cybermalveillance'),
]);

const communiquer = lecon('communiquer-en-crise', 'Communiquer en crise', 9, [
  texte(`
Une crise cyber se voit : les camions ne partent pas, les clients appellent, les salariés parlent, parfois l'attaquant prévient lui-même la presse. Ne rien dire, c'est laisser d'autres raconter l'histoire.

### Les publics, dans l'ordre

1. **Les salariés**, d'abord : ils sont les premiers touchés, les premiers interrogés, et ont besoin de consignes (ne pas allumer les postes, ne pas utiliser la messagerie, ne pas parler aux journalistes, qui contacter).
2. **Les clients et partenaires** : ce qui est touché, ce qui ne l'est pas, ce qu'on fait pour eux, quand on leur redonnera des nouvelles.
3. **Les personnes dont les données sont en cause** : ce qui s'est passé, ce qu'on fait, ce qu'elles doivent faire.
4. **La presse**, si elle s'intéresse : un communiqué et un porte-parole unique.

### Les principes

- **Vrai** : ne jamais nier ni minimiser ce qu'on sait ; la vérité finit par sortir, et la confiance avec elle.
- **Factuel et prudent** : dire ce qui est établi, sans spéculer sur l'attaquant, l'étendue ou la date de retour.
- **Une seule voix** : un porte-parole, des messages validés par la cellule, cohérents entre publics.
- **Régulier** : annoncer quand viendra la prochaine information, et tenir ce rendez-vous.
- **Sans aider l'attaquant** : pas de détails techniques sur les défenses ni sur l'avancement de l'enquête.
- **Par des canaux sûrs** : l'attaquant lit peut-être la messagerie ; on passe par les moyens hors bande, et l'on prévient que Logivia ne demandera jamais un changement de RIB par courriel.

### Ce qu'on ne dit pas

- « Aucune donnée n'a été volée » avant d'en être sûr.
- « Tout sera rétabli lundi » sans l'avoir vérifié.
- Le montant de la rançon, l'intention de payer ou non, le nom supposé du groupe d'attaquants.`),
  encadre('exemple', 'Le message de Logivia aux salariés, vendredi 7 h 30', `
« Logivia subit depuis cette nuit une cyberattaque qui touche une partie de nos systèmes informatiques. Les équipes et des spécialistes travaillent à la contenir. Par précaution : n'allumez pas votre ordinateur professionnel, n'utilisez pas la messagerie de l'entreprise, ne répondez à aucune sollicitation extérieure à ce sujet et orientez les questions vers Paul Mercier. Vos responsables vous donneront les consignes pour travailler aujourd'hui. Prochaine information à 13 heures, par SMS. »`),
  encadre('a_retenir', 'À retenir', `
- Salariés d'abord, puis clients et partenaires, personnes concernées, presse.
- Vrai, factuel, une seule voix, régulier, sans aider l'attaquant, par des canaux sûrs.
- Ne pas affirmer ce qu'on ne sait pas ; ne pas parler de la rançon.`),
  refs('anssi-crise'),
]);

const chronologie = `CHRONOLOGIE POUR LE JURIDIQUE - Elodie Marchand (heures de Paris, donnees fictives)

Vendredi 15 janvier
  04:12  Karim decouvre la note de rancon sur srv-wms01.
  04:40  Nadia qualifie l'incident au niveau 4 : chiffrement de srv-fichiers (partages Compta, RH,
         Exploitation), du logiciel d'entrepot et de postes ; la note affirme que des donnees ont ete volees.
  06:00  Premiere reunion de la cellule de crise.
  10:30  Le prestataire confirme : les partages RH sont chiffres et inaccessibles.

Samedi 16 janvier
  15:00  Le prestataire etablit que 38 Go des partages Compta et RH sont sortis le 12 janvier.
         Contenu du dossier RH : bulletins de paie (avec RIB) des 410 salaries, arrets de travail,
         copies de pieces d'identite.

Mardi 19 janvier
  11:00  Le site de l'attaquant publie un echantillon : 200 bulletins de paie.

Elements utiles
  - Logivia est une entite importante au sens de NIS 2 (formation "Gouvernance, risques et conformite").
    L'arret de l'entrepot et des tournees pendant plusieurs jours est un incident important.
  - Contrat d'assurance cyber : declaration "des que possible et au plus tard 5 jours ouvres apres la
    connaissance du sinistre" ; appel prealable obligatoire a la cellule d'assistance de l'assureur.
  - Contrat avec le client Vins des Coteaux (30 % du chiffre d'affaires) : "tout incident affectant les
    livraisons est signale au client sous 24 heures".
`;

const tp = {
  id: 'tp-tenir-les-delais',
  type: 'pratique',
  titre: 'TP : tenir les délais et informer',
  dureeEstimeeMinutes: 20,
  objectif: "À la fin de ce TP, vous saurez établir le **calendrier des obligations** d'une crise (destinataire, point de départ, échéance), distinguer ce qu'on notifie d'emblée de ce qu'on complète, et rédiger l'**information des personnes** concernées.",
  environnement: "- Un éditeur de texte.\n- `chronologie.txt` : les faits établis, tels que les a notés Élodie Marchand, et les clauses utiles.\n- Les données sont fictives. Les délais retenus sont ceux du RGPD, de la directive NIS 2 et du Code des assurances ; la transposition française de NIS 2 et la pratique de l'ANSSI peuvent en préciser les modalités.",
  fichiers: [
    { nom: 'chronologie.txt', langage: 'texte', description: 'La chronologie et les clauses utiles.', contenu: chronologie },
  ],
  etapes: [
    {
      titre: 'Dresser le calendrier des obligations',
      markdown: "Pour chaque obligation, donnez le destinataire, le point de départ du délai et l'échéance, en date et heure.",
      resultat: 'Un tableau de six à sept lignes, dont les quatre premières échéances tombent avant lundi 18 janvier à 5 heures.',
    },
    {
      titre: 'Dire ce que contient la première notification à la CNIL',
      markdown: "Vendredi, on ne sait pas encore si des données ont été volées. Que notifiez-vous, et que complétez-vous samedi, puis mardi ?",
      resultat: 'Une notification initiale, puis deux compléments.',
    },
    {
      titre: 'Informer les salariés concernés',
      markdown: "Faut-il informer les 410 salariés ? Si oui, rédigez le message, en dix lignes au plus.",
      resultat: 'Un message clair, sans jargon, avec des conseils concrets.',
    },
  ],
  verification: [
    { id: 'v1', texte: "J'ai fait courir les délais de la CNIL, de NIS 2 et de la plainte depuis vendredi 4 h 40, pas depuis la fin de l'enquête" },
    { id: 'v2', texte: "J'ai traité le chiffrement des données RH comme une violation de données personnelles dès vendredi" },
    { id: 'v3', texte: "J'ai prévu des compléments à la CNIL après la confirmation du vol, puis après la publication" },
    { id: 'v4', texte: "J'ai décidé d'informer les salariés, avec des conseils sur les RIB et les pièces d'identité" },
    { id: 'v5', texte: "Je n'ai oublié ni le client Vins des Coteaux, ni l'assureur, ni la plainte" },
  ],
  solution: {
    titre: 'Le calendrier et le message proposés',
    markdown: "**Calendrier** (prise de connaissance : vendredi 15 janvier, 4 h 40, à la qualification) :\n\n| Obligation | Destinataire | Échéance |\n|---|---|---|\n| Signalement de l'incident affectant les livraisons | Vins des Coteaux | **Samedi 16, 4 h 40** (24 heures) ; dans les faits, appel de Paul Mercier vendredi matin |\n| Alerte précoce NIS 2 | ANSSI | **Samedi 16, 4 h 40** (24 heures) |\n| Appel à la cellule d'assistance de l'assureur | Assureur | Dès vendredi matin (préalable obligatoire) |\n| Violation de données personnelles | CNIL | **Lundi 18, 4 h 40** (72 heures) |\n| Notification d'incident NIS 2 | ANSSI | **Lundi 18, 4 h 40** (72 heures) |\n| Plainte | Police, gendarmerie ou parquet | **Lundi 18, 4 h 40** (72 heures), condition de l'indemnisation |\n| Déclaration de sinistre | Assureur | **Vendredi 22 janvier** au plus tard (5 jours ouvrés) |\n| Information des salariés | 410 salariés | Dans les meilleurs délais, dès samedi après la confirmation du vol |\n| Rapport final NIS 2 | ANSSI | Un mois après la notification : **vers le 18 février** |\n\nEn pratique, tout ce qui peut l'être part **vendredi** : la cellule n'aura pas plus de temps samedi ou dimanche.\n\n**CNIL** :\n\n- *vendredi* : notification initiale. Violation de **disponibilité** des données RH et comptables (chiffrement), violation de **confidentialité** possible (la note l'affirme), nombre de personnes estimé (410 salariés, plus les contacts des fournisseurs), mesures prises (confinement, prestataire, plainte en cours) ;\n- *samedi* : complément. Vol confirmé de 38 Go, nature des données (RIB, arrêts de travail donc données de santé, pièces d'identité), risque **élevé**, décision d'informer les salariés ;\n- *mardi* : complément. Publication d'un échantillon de 200 bulletins, mesures supplémentaires.\n\n**Information des salariés** : oui, le risque est élevé (RIB, santé, identité). Proposition, envoyée par SMS et courrier, et relayée par les responsables :\n\n> « Le 15 janvier, Logivia a subi une cyberattaque. Nous avons établi que des fichiers du service des ressources humaines ont été copiés par les attaquants : bulletins de paie (avec vos coordonnées bancaires), arrêts de travail et copies de pièces d'identité. Nous avons porté plainte et informé la CNIL. Soyez vigilants : votre banque, Logivia ou un organisme public ne vous demanderont jamais vos codes ni un virement par téléphone ou courriel. Signalez à votre banque tout prélèvement inconnu. En cas d'usurpation de votre identité, une plainte est possible. Claire Dubois répond à vos questions au 04 00 00 00 00, de 9 h à 17 h. »\n\nLe numéro est fictif. On n'y met ni le montant de la rançon, ni des détails techniques, ni de promesse sur la date de retour à la normale.",
  },
  nettoyage: "Rien à remettre en état : l'incident est fictif.",
  references: ['cnil-violations', 'nis2', 'code-assurances'],
};

const scenario = {
  id: 'logivia-la-cellule-de-crise',
  type: 'scenario',
  titre: 'Logivia : trois décisions pour la cellule de crise',
  dureeEstimeeMinutes: 6,
  contexte: "Lundi 18 janvier. L'entrepôt tourne au papier, l'éradication est prévue pour mardi. Trois sujets arrivent en même temps sur la table de Bertrand Muller.",
  debut: 'n1',
  noeuds: {
    n1: {
      texte: "Une journaliste de la presse régionale appelle le standard : « On me dit que Logivia est victime d'un rançongiciel et que les données des salariés sont en ligne. Vous confirmez ? »",
      choix: [
        { texte: "Le standard la renvoie vers Paul Mercier, qui lit le communiqué validé : l'attaque, ce qui est fait, l'information des salariés, la plainte, et la prochaine communication", points: 2, retour: "Une seule voix, des faits établis, pas de spéculation : l'histoire racontée est la vôtre.", suivant: 'n2' },
        { texte: "« Aucun commentaire »", points: 0, retour: "L'article paraîtra quand même, avec la seule version de l'attaquant ou de salariés inquiets.", suivant: 'n2' },
        { texte: "« C'est un petit incident, aucune donnée n'a été volée »", points: 0, retour: "C'est faux : la confiance perdue ne se rattrape pas, et la CNIL lira l'article.", suivant: 'n2' },
      ],
    },
    n2: {
      texte: "L'attaquant écrit : il baisse sa demande de moitié si Logivia paie avant mercredi. Sophie Lambert note que ce serait moins cher que deux semaines d'arrêt. Que recommande la cellule ?",
      choix: [
        { texte: "Ne pas payer : les sauvegardes du 12 janvier sont intactes, payer ne retirerait pas l'attaquant ni ne garantirait la suppression des données ; informer l'assureur et les enquêteurs de ce contact", points: 2, retour: "C'est la recommandation des autorités, et Logivia a de quoi repartir sans l'attaquant.", suivant: 'n3' },
        { texte: "Payer vite pour gagner du temps", points: 0, retour: "Il faudrait toujours éradiquer et reconstruire ; rien ne garantit la clé, ni la suppression des données ; et Logivia deviendrait une cible connue pour payer.", suivant: 'n3' },
        { texte: "Négocier soi-même par courriel pour gagner du temps", points: 0, retour: "Une négociation improvisée, depuis une messagerie peut-être surveillée, sans l'avis de l'assureur, des enquêteurs ni d'un avocat, est risquée.", suivant: 'n3' },
      ],
    },
    n3: {
      texte: "Karim demande de remettre en service le logiciel d'entrepôt dès ce soir, restauré sur l'ancien serveur, « juste pour la semaine », avant l'éradication de mardi.",
      choix: [
        { texte: "Refuser : attendre l'éradication et la reconstruction du serveur, et renforcer le mode dégradé une journée de plus (renforts, horaires élargis)", points: 2, retour: "Rallumer un serveur compromis avant l'éradication, c'est rouvrir une porte à l'attaquant, et risquer un second chiffrement.", suivant: 'fin' },
        { texte: "Accepter, en surveillant de près", points: 0, retour: "Le serveur a été compromis par un administrateur du domaine, et l'annuaire n'est pas encore assaini : l'attaquant peut s'y reconnecter.", suivant: 'fin' },
        { texte: "Accepter, en le laissant hors du domaine", points: 1, retour: "Mieux, mais l'ancien système n'est pas sûr. Un serveur reconstruit, avec les données restaurées et vérifiées, est la seule base saine.", suivant: 'fin' },
      ],
    },
  },
  paliers: [
    { minPoints: 6, etoiles: 3, message: 'Excellent : une communication maîtrisée, pas de rançon, pas de raccourci dangereux.' },
    { minPoints: 3, etoiles: 2, message: 'Bonne base. Relisez les leçons sur la communication et l\'éradication.' },
    { minPoints: 0, etoiles: 1, message: 'Relisez les leçons du module, puis rejouez.' },
  ],
};

const revision = fiches('fiches-i4', [
  ['Points de situation', 'À heures fixes, toujours dans le même ordre.'],
  ['Tableau de situation', 'Établi, supposé, activité, actions, délais, décisions attendues.'],
  ['CNIL', '72 heures après la prise de connaissance ; compléter ensuite.'],
  ['NIS 2', 'Alerte précoce 24 h, notification 72 h, rapport final un mois.'],
  ['Plainte', 'Sous 72 heures pour être indemnisé par l\'assurance (Code des assurances).'],
  ['Personnes concernées', 'Informées si le risque est élevé : RIB, santé, identité.'],
  ['Communication', 'Salariés d\'abord ; vrai, factuel, une seule voix, régulier.'],
  ['Rançon', 'Ne pas payer : cela ne retire pas l\'attaquant et ne garantit rien.'],
]);

const qz = quiz('quiz-i4', 'Quiz du module 4', 8, [
  q('q1', 'Quel délai pour notifier une violation de données personnelles à la CNIL ?', [
    ['72 heures après en avoir pris connaissance', true], ['Un mois', false], ['Après la fin de l\'enquête', false], ['24 heures', false],
  ], 'On notifie ce qu\'on sait, puis on complète.', ['cnil-violations']),
  q('q2', "Selon NIS 2, quand une entité importante adresse-t-elle une alerte précoce pour un incident important ?", [
    ['Sous 24 heures', true], ['Sous 72 heures', false], ['Sous un mois', false], ['Seulement si les données sont volées', false],
  ], 'Puis notification sous 72 heures et rapport final sous un mois.', ['nis2']),
  vf('q3', "Le délai de 72 heures de la CNIL court à partir de la fin de l'enquête.", false, "Il court dès la prise de connaissance de la violation."),
  q('q4', 'Des données sont chiffrées mais rien ne prouve encore leur vol. Est-ce une violation de données personnelles ?', [
    ['Oui, une violation de disponibilité', true], ['Non, tant que le vol n\'est pas prouvé', false], ['Seulement si l\'attaquant publie les données', false], ['Seulement pour les données de santé', false],
  ], 'La perte de disponibilité est une violation au sens du RGPD.'),
  q('q5', "Pourquoi porter plainte dans les 72 heures ?", [
    ["Parce que c'est la condition de l'indemnisation par l'assurance des pertes liées à une cyberattaque", true], ['Parce que la police ferme après', false], ['Pour éviter de notifier la CNIL', false], ['Ce n\'est pas utile', false],
  ], 'Article L12-10-1 du Code des assurances.', ['code-assurances']),
  q('q6', 'Quel public informer en premier ?', [
    ['Les salariés', true], ['La presse', false], ['Les concurrents', false], ['L\'attaquant', false],
  ], 'Premiers touchés, premiers interrogés : ils ont besoin de consignes.'),
  qm('q7', 'Que faut-il éviter de dire en crise ? (plusieurs réponses)', [
    ['« Aucune donnée n\'a été volée » avant d\'en être sûr', true], ['Une date de retour à la normale non vérifiée', true], ['Le montant de la rançon', true], ['Ce qui est établi et la prochaine information', false],
  ], 'On dit ce qui est établi, et quand viendra la suite.'),
  q('q8', 'Des RIB et des pièces d\'identité de salariés ont été volés. Faut-il les informer ?', [
    ['Oui : le risque est élevé, avec des conseils concrets', true], ['Non, la CNIL s\'en charge', false], ['Seulement s\'ils le demandent', false], ['Non, cela créerait la panique', false],
  ], 'RGPD, article 34.', ['cnil-violations']),
  vf('q9', "Notifier l'ANSSI au titre de NIS 2 dispense de notifier la CNIL.", false, 'Les obligations se cumulent : chacune a son destinataire.'),
  q('q10', "À quoi sert un rythme fixe de points de situation ?", [
    ["À remettre de l'ordre et laisser travailler chacun entre deux points", true], ['À occuper la direction', false], ['À remplacer la main courante', false], ['À informer la presse', false],
  ], 'On ne réunit pas tout le monde à chaque nouvelle.', ['anssi-crise']),
]);

export default {
  id: 'i4-gerer-la-crise-et-communiquer',
  titre: 'Gérer la crise et communiquer',
  resume: "Piloter la crise : rythme, tableau de situation, priorités métiers, décisions consignées, durée et sortie. Les obligations qui courent en même temps : CNIL, information des personnes, NIS 2, plainte, assureur, clients. Communiquer : salariés d'abord, vrai, factuel, une seule voix. TP : tenir les délais et informer ; cas pratique : trois décisions pour la cellule de crise.",
  objectifs: [
    'Organiser le travail d\'une cellule de crise décisionnelle',
    'Établir le calendrier des obligations de notification et de plainte',
    'Communiquer vers les salariés, les clients, les personnes concernées et la presse',
    'Prendre les décisions difficiles d\'une crise : rançon, réouverture, presse',
  ],
  activites: [piloter, obligations, communiquer, tp, scenario, revision, qz],
};
