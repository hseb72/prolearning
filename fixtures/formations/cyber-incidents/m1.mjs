import { lecon, texte, encadre, approfondir, refs, q, qm, vf, quiz, fiches, association } from '../cyber-fondamentaux/h.mjs';

const comprendre = lecon('incident-et-crise', 'Incident, crise : de quoi parle-t-on ?', 11, [
  texte(`
En décembre, Logivia a découvert une intrusion par le compte d'un prestataire (formation « Détection et supervision »). L'équipe a bien réagi, mais en improvisant : qui prévenir à 3 heures du matin, qui décide de couper un serveur, qui appelle la CNIL ? Nadia Benali, la RSSI, obtient du directeur général, Bertrand Muller, un mois pour préparer la réponse aux incidents. Cette formation suit ce travail, puis l'épreuve qui l'attend.

### Événement, incident, crise

- Un **événement** de sécurité est un fait observable : une alerte, une connexion inhabituelle, un message signalé par un salarié.
- Un **[[incident de sécurité]]** est un événement qui porte atteinte, ou menace de porter atteinte, à la disponibilité, à l'intégrité ou à la confidentialité du système d'information ou des données : un poste infecté, un compte volé, des données exfiltrées.
- Une **[[crise cyber]]** est un incident dont les effets dépassent ce que l'organisation sait traiter dans son fonctionnement normal : l'activité est arrêtée ou gravement touchée, les décisions engagent la direction, l'image, les finances ou la loi. Une crise se gère avec la direction, pas seulement avec l'équipe technique.

La plupart des incidents ne deviennent jamais des crises : un poste infecté, isolé en dix minutes et réinstallé, est un incident traité. Mais une crise commence presque toujours par un incident qu'on a sous-estimé.

### Les étapes de la réponse

La réponse à un incident suit un cycle, décrit par le NIST et repris par l'ANSSI sous des noms voisins.

**Schéma : le cycle de la réponse à un incident.**

\`\`\`text

 PRÉPARATION
      │
      ▼
 DÉTECTION ET QUALIFICATION
      │
      ▼
 CONFINEMENT
      │
      ▼
 ÉRADICATION
      │
      ▼
 RÉTABLISSEMENT
      │
      ▼
 RETOUR D'EXPÉRIENCE
      │
      └──▶ retour à PRÉPARATION
\`\`\`

1. **Préparation** : l'organisation, les outils, les contacts et les exercices, avant tout incident.
2. **Détection et qualification** : reconnaître l'incident, en mesurer le périmètre et la gravité.
3. **[[Confinement]]** : empêcher l'attaque de s'étendre, sans détruire les traces.
4. **[[Éradication]]** : retirer l'attaquant, ses accès et ses outils, et corriger ce qui l'a laissé entrer.
5. **Rétablissement** : remettre l'activité en marche, de façon contrôlée, et surveiller.
6. **Retour d'expérience** : comprendre et s'améliorer.

En pratique, les étapes se chevauchent : on confine en continuant d'enquêter, on découvre une nouvelle machine touchée pendant l'éradication. Le cycle est un repère, pas une procédure linéaire.

### Deux temps qui se mêlent

Une crise cyber se mène sur deux plans à la fois :

- le **plan technique** (opérationnel) : comprendre, confiner, éradiquer, reconstruire ;
- le **plan stratégique** (décisionnel) : continuer l'activité malgré tout, informer, notifier, décider (payer ou non, porter plainte, communiquer).

Les deux plans ont des rythmes différents ; ils doivent se parler à heures fixes.`),
  encadre('a_retenir', 'À retenir', `
- Événement : un fait observable ; incident : une atteinte réelle ou probable ; crise : un incident qui dépasse le fonctionnement normal.
- Six étapes : préparation, détection et qualification, confinement, éradication, rétablissement, retour d'expérience.
- Les étapes se chevauchent ; le cycle est un repère.
- Une crise se mène sur deux plans : technique et stratégique.`),
  refs('nist-800-61', 'anssi-crise'),
]);

const preparer = lecon('se-preparer-avant', "Se préparer avant l'incident", 13, [
  texte(`
On ne prépare pas la réponse pendant l'incident. Ce qui n'existe pas avant (un numéro de téléphone, une sauvegarde hors ligne, un contrat avec un prestataire) n'existera pas à 4 heures du matin, quand le réseau sera coupé.

### L'organisation

- **Qui décide** : la direction désigne à l'avance qui peut déclencher la crise, couper l'accès à Internet, arrêter une application, engager un prestataire, parler à la presse. Une décision qu'il faut faire valider par trois personnes injoignables ne sera pas prise.
- **Une [[cellule de crise]]** : deux niveaux, souvent. La cellule **décisionnelle** (direction générale, métiers, juridique, communication, RSSI) fixe les priorités et décide. La cellule **opérationnelle** (DSI, exploitation, sécurité, prestataires) mène l'enquête et les actions techniques.
- **Une astreinte** : qui reçoit l'appel la nuit et le week-end, avec quelle autorité.

### Les outils et les contacts

- **Un annuaire de crise** imprimé et hors du système d'information : direction, équipes, prestataires, assureur, avocat, autorités, avec des numéros de téléphone **personnels** joignables quand la messagerie est tombée.
- **Des [[moyens hors bande]]** : des moyens de communication qui ne dépendent pas du système attaqué (téléphones portables, une messagerie de secours, des ordinateurs portables neufs ou isolés). Si l'attaquant est administrateur de l'annuaire, il lit la messagerie de l'entreprise, y compris les échanges sur la réponse.
- **Des fiches réflexes** : pour les situations prévisibles (rançongiciel, compte compromis, fuite de données, fraude au virement), ce qu'on fait dans la première heure.
- **Une cartographie à jour** : les applications, leurs serveurs, leurs dépendances, et leur priorité pour l'activité. Le jour J, on n'a pas le temps de découvrir de quoi dépend le logiciel de l'entrepôt.
- **Des sauvegardes hors ligne** ou immuables, qu'un administrateur compromis ne peut pas effacer, et dont la restauration a été **exercée**.

### Les appuis extérieurs

- **Un prestataire de réponse aux incidents**, idéalement qualifié par l'ANSSI (**[[PRIS]]**), avec un contrat signé à l'avance : le jour de l'incident, on gagne des heures précieuses en n'ayant pas à négocier un devis.
- **L'assurance cyber**, si elle existe : ses conditions (délais de déclaration, prestataires imposés ou agréés, garanties) doivent être connues **avant**.
- **Les autorités et services publics** : CERT-FR (pour les entités régulées et les opérateurs importants), **Cybermalveillance.gouv.fr** pour les PME (assistance, orientation vers des prestataires de proximité), CSIRT régional, police ou gendarmerie pour la plainte, CNIL pour les violations de données personnelles.`),
  encadre('exemple', 'Logivia : le kit de crise', `
Nadia prépare une boîte rangée dans le coffre de l'accueil et une copie chez Bertrand : l'annuaire de crise imprimé, deux ordinateurs portables neufs jamais raccordés à l'annuaire de Logivia, une clé 4G, les fiches réflexes, le contrat signé avec un prestataire qualifié et le numéro de l'assureur. Elle crée aussi un groupe sur une messagerie hors de Logivia, avec les membres des deux cellules.`),
  approfondir('Ce que contient une fiche réflexe « rançongiciel »', `
Une page, pas plus, lisible sous le stress :

1. Ne pas éteindre les machines touchées ; les **isoler du réseau** (câble débranché, Wi-Fi coupé, isolement par l'EDR).
2. Prévenir l'astreinte et la RSSI par téléphone, pas par la messagerie.
3. Noter l'heure, la machine, le message affiché (photo avec un téléphone).
4. Ne rien supprimer, ne pas lancer d'antivirus « pour nettoyer », ne pas contacter l'attaquant.
5. Si plusieurs machines sont touchées : décision de couper les liaisons entre sites et vers Internet, par la personne désignée.
6. Déconnecter et protéger les sauvegardes.`, ['anssi-rancongiciel']),
  encadre('a_retenir', 'À retenir', `
- Ce qui n'existe pas avant l'incident n'existera pas pendant.
- Qui décide quoi, une cellule de crise à deux niveaux, une astreinte.
- Annuaire imprimé, moyens hors bande, fiches réflexes, cartographie, sauvegardes hors ligne exercées.
- Contrat avec un prestataire qualifié (PRIS), conditions de l'assurance, contacts des autorités connus à l'avance.`),
  refs('anssi-crise', 'anssi-pris', 'cybermalveillance', 'anssi-rancongiciel'),
]);

const roles = lecon('qui-fait-quoi', 'Qui fait quoi dans la réponse', 9, [
  texte(`
### Les rôles de la cellule opérationnelle

| Rôle | Mission |
|---|---|
| **Responsable de l'incident** | Coordonne l'équipe technique, tient les priorités, fait le point avec la cellule décisionnelle |
| **Analystes** | Enquêtent : journaux, machines, chronologie, périmètre |
| **Exploitation** | Applique les mesures : isoler, couper, restaurer, reconstruire |
| **Scribe** | Tient la **[[main courante]]** : chaque fait, décision et action, avec l'heure et l'auteur |
| **Prestataire** | Apporte expertise et bras, sous la coordination du responsable de l'incident |

### Les rôles de la cellule décisionnelle

| Rôle | Mission |
|---|---|
| **Directeur de crise** | Souvent le directeur général ou son délégué : décide, arbitre, fixe le rythme |
| **Métiers** | Disent ce qui est vital, organisent le fonctionnement en mode dégradé |
| **Juridique et DPO** | Obligations de notification, plainte, contrats, preuves |
| **Communication** | Salariés, clients, partenaires, presse |
| **RSSI** | Fait le lien entre les deux cellules, traduit l'état technique en risques et en choix |
| **Ressources humaines** | Salariés au chômage technique, horaires, épuisement des équipes |

### La main courante

La main courante est le journal de la crise. Elle sert à :

- **se coordonner** : chacun sait ce qui a été fait, par qui, à quelle heure ;
- **décider** : la cellule décisionnelle voit l'état réel, pas des rumeurs ;
- **prouver** : pour l'assureur, la plainte, la CNIL, l'ANSSI ;
- **apprendre** : le retour d'expérience s'appuie sur elle.

Elle se tient dès la première minute, hors du système attaqué (un cahier, un document sur un poste isolé), en heure précise et en phrases factuelles : « 04 h 31, Julien débranche srv-wms01 du réseau », pas « on a sécurisé ».

### Tenir dans la durée

Une crise cyber dure des jours, souvent des semaines. Les équipes s'épuisent, et un administrateur qui n'a pas dormi depuis trente heures fait des erreurs graves. Dès le premier jour, on organise des **relèves**, on impose le repos, et on écarte de la cellule ceux qui ne sont pas indispensables.`),
  encadre('a_retenir', 'À retenir', `
- Responsable de l'incident, analystes, exploitation, scribe, prestataire côté opérationnel.
- Directeur de crise, métiers, juridique, communication, RSSI, RH côté décisionnel.
- La main courante, tenue dès la première minute et hors du système attaqué, sert à se coordonner, décider, prouver et apprendre.
- Organiser les relèves dès le premier jour.`),
  refs('anssi-crise'),
]);

const relier = association('relier-roles-et-actions', 'Qui fait quoi ?', 4,
  "Associez chaque action à la personne de Logivia qui doit la porter pendant une crise.", [
    ['Décider de couper la liaison de toute l\'entreprise vers Internet', 'Bertrand Muller, directeur de crise'],
    ['Organiser le chargement des camions avec des bons papier', 'Karim Haddad, entrepôt de Mâcon'],
    ['Évaluer s\'il faut notifier la CNIL', 'Élodie Marchand, juriste et DPO'],
    ['Isoler les serveurs touchés et protéger les sauvegardes', 'Julien Roche, exploitation'],
    ['Noter chaque fait et chaque décision, avec l\'heure', 'Hugo Perrin, scribe'],
    ['Traduire l\'état technique en choix pour la direction', 'Nadia Benali, RSSI'],
  ], "Chacun son rôle : la direction décide, les métiers organisent le mode dégradé, le juridique traite les obligations, l'exploitation agit, le scribe trace, la RSSI fait le lien.");

const scenario = {
  id: 'logivia-l-exercice-de-preparation',
  type: 'scenario',
  titre: 'Logivia : trois questions avant la crise',
  dureeEstimeeMinutes: 6,
  contexte: "Nadia présente au comité de direction son plan de préparation. Trois questions restent à trancher, et le budget est limité.",
  debut: 'n1',
  noeuds: {
    n1: {
      texte: "Sophie Lambert, la DAF, propose de garder les numéros de crise « dans l'annuaire de la messagerie, c'est là que tout le monde les cherche ». Que répond Nadia ?",
      choix: [
        { texte: "Un annuaire imprimé, avec des numéros joignables hors de Logivia, rangé en deux endroits, et revu chaque trimestre", points: 2, retour: "Le jour d'un rançongiciel, la messagerie est souvent la première chose qui tombe, ou que l'attaquant lit.", suivant: 'n2' },
        { texte: "D'accord, avec une copie dans le partage réseau", points: 0, retour: "Le partage réseau sera chiffré avec le reste.", suivant: 'n2' },
        { texte: "Chacun garde les numéros dans son téléphone", points: 1, retour: "Mieux que la messagerie, mais incomplet et jamais à jour. Une liste commune imprimée fait mieux.", suivant: 'n2' },
      ],
    },
    n2: {
      texte: "Le budget permet une seule de ces dépenses cette année. Laquelle choisir en priorité ?",
      choix: [
        { texte: "Des sauvegardes hors ligne ou immuables, avec un test de restauration complet du logiciel d'entrepôt", points: 2, retour: "Sans sauvegarde intacte, il ne reste que la reconstruction à partir de rien, ou la rançon. C'est la mesure qui sauve l'entreprise.", suivant: 'n3' },
        { texte: "Un nouvel antivirus plus cher", points: 0, retour: "Il réduirait peut-être le risque, mais ne sauverait rien le jour où l'attaque réussit.", suivant: 'n3' },
        { texte: "Une formation à la négociation avec les attaquants", points: 0, retour: "L'ANSSI recommande de ne pas payer ; la négociation, si elle a lieu, se fait avec des spécialistes et n'est pas une priorité.", suivant: 'n3' },
      ],
    },
    n3: {
      texte: "Faut-il signer dès maintenant un contrat avec un prestataire de réponse aux incidents, alors qu'aucun incident n'est en cours ?",
      choix: [
        { texte: "Oui : un contrat cadre avec un prestataire qualifié, des délais d'intervention garantis, et ses conditions vérifiées avec l'assureur", points: 2, retour: "Le jour J, on appelle un numéro au lieu de chercher, comparer et négocier pendant que l'attaque s'étend.", suivant: 'fin' },
        { texte: "Non : on cherchera le jour venu", points: 0, retour: "Un vendredi à 4 heures, les bons prestataires sont déjà occupés ailleurs ; ceux qui restent ne connaissent pas Logivia.", suivant: 'fin' },
        { texte: "Non : Julien saura faire", points: 0, retour: "Julien sera indispensable pour l'exploitation ; l'enquête et la reconstruction demandent d'autres compétences et d'autres bras.", suivant: 'fin' },
      ],
    },
  },
  paliers: [
    { minPoints: 6, etoiles: 3, message: 'Excellent : Logivia saura qui appeler, avec quoi, et aura de quoi repartir.' },
    { minPoints: 3, etoiles: 2, message: 'Bonne base. Relisez la leçon « Se préparer avant l\'incident ».' },
    { minPoints: 0, etoiles: 1, message: 'Relisez les leçons du module, puis rejouez.' },
  ],
};

const revision = fiches('fiches-i1', [
  ['Incident', 'Atteinte réelle ou probable à la disponibilité, l\'intégrité ou la confidentialité.'],
  ['Crise', 'Incident qui dépasse le fonctionnement normal et engage la direction.'],
  ['Six étapes', 'Préparation, détection et qualification, confinement, éradication, rétablissement, retour d\'expérience.'],
  ['Cellule de crise', 'Décisionnelle (direction, métiers, juridique, communication) et opérationnelle (technique).'],
  ['Hors bande', 'Moyens de communication qui ne dépendent pas du système attaqué.'],
  ['Annuaire de crise', 'Imprimé, numéros joignables hors de l\'entreprise, revu régulièrement.'],
  ['PRIS', "Prestataire de réponse aux incidents qualifié par l'ANSSI ; contrat signé avant."],
  ['Main courante', 'Journal horodaté des faits, décisions et actions, tenu dès la première minute.'],
]);

const qz = quiz('quiz-i1', 'Quiz du module 1', 8, [
  q('q1', "Qu'est-ce qui distingue une crise cyber d'un incident ?", [
    ["Ses effets dépassent le fonctionnement normal et engagent la direction", true], ['Elle touche plus de dix postes', false], ['Elle est forcément causée par un rançongiciel', false], ['Elle est déclarée par l\'ANSSI', false],
  ], "Une crise se gère avec la direction, pas seulement avec l'équipe technique.", ['anssi-crise']),
  q('q2', "Quelle étape vient juste après la qualification d'un incident ?", [
    ['Le confinement', true], ['Le retour d\'expérience', false], ['Le rétablissement', false], ['La préparation', false],
  ], "On empêche d'abord l'attaque de s'étendre.", ['nist-800-61']),
  q('q3', 'Pourquoi imprimer l\'annuaire de crise ?', [
    ['Parce que la messagerie et les partages peuvent être indisponibles ou lus par l\'attaquant', true], ['Par habitude', false], ['Parce que la loi l\'impose', false], ['Pour économiser des licences', false],
  ], 'Les moyens hors bande ne dépendent pas du système attaqué.'),
  vf('q4', "On peut chercher un prestataire de réponse aux incidents le jour de l'incident sans perdre de temps.", false, "Contrat, délais et conditions de l'assurance se règlent avant.", ['anssi-pris']),
  q('q5', 'Qui tient la main courante ?', [
    ['Un scribe désigné, dès la première minute', true], ['Personne, on reconstitue après', false], ['L\'attaquant', false], ['Le prestataire seulement, à la fin', false],
  ], "Elle sert à se coordonner, décider, prouver et apprendre."),
  qm('q6', 'Que contient un kit de crise ? (plusieurs réponses)', [
    ['Un annuaire imprimé', true], ['Des ordinateurs portables jamais raccordés à l\'annuaire de l\'entreprise', true], ['Les fiches réflexes', true], ['Le mot de passe de l\'administrateur du domaine, en clair sur un post-it', false],
  ], "Le kit permet de travailler quand le système d'information est hors service."),
  q('q7', 'Quelle dépense de préparation a le plus de chances de sauver l\'entreprise après un rançongiciel ?', [
    ['Des sauvegardes hors ligne ou immuables dont la restauration a été exercée', true], ['Un écran plus grand pour le SOC', false], ['Un abonnement à une revue spécialisée', false], ['Un deuxième pare-feu identique', false],
  ], 'Sans sauvegarde intacte, il ne reste que la reconstruction à partir de rien ou la rançon.', ['anssi-rancongiciel']),
  q('q8', 'À qui une PME peut-elle demander de l\'aide en cas de cyberattaque ?', [
    ['Cybermalveillance.gouv.fr, qui oriente vers des prestataires de proximité', true], ['Personne, il faut se débrouiller', false], ['Au fournisseur de son antivirus uniquement', false], ['Aux attaquants', false],
  ], 'Le dispositif public d\'assistance aux victimes.', ['cybermalveillance']),
  vf('q9', 'Les étapes de la réponse se déroulent toujours strictement l\'une après l\'autre.', false, "Elles se chevauchent : on confine en enquêtant, on découvre une machine pendant l'éradication."),
  q('q10', "Pourquoi organiser des relèves dès le premier jour d'une crise ?", [
    ["Parce qu'une crise dure des jours ou des semaines, et que la fatigue cause des erreurs graves", true], ['Pour respecter les horaires de bureau', false], ['Pour réduire le nombre de personnes informées', false], ['Ce n\'est pas utile', false],
  ], 'Un administrateur épuisé peut aggraver l\'incident.'),
]);

export default {
  id: 'i1-se-preparer',
  titre: 'Se préparer à la réponse',
  resume: "Événement, incident et crise ; les six étapes de la réponse ; les plans technique et stratégique. Se préparer avant : qui décide, cellule de crise, astreinte, annuaire imprimé, moyens hors bande, fiches réflexes, cartographie, sauvegardes hors ligne, prestataire qualifié, assurance, autorités. Les rôles et la main courante.",
  objectifs: [
    'Distinguer événement, incident et crise',
    'Décrire les étapes de la réponse à un incident',
    'Préparer l\'organisation, les outils et les appuis extérieurs avant un incident',
    'Répartir les rôles et tenir une main courante',
  ],
  activites: [comprendre, preparer, roles, relier, scenario, revision, qz],
};
