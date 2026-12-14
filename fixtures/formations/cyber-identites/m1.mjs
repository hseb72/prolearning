import { lecon, texte, encadre, approfondir, refs, q, qm, vf, quiz, fiches, association, ordre } from '../cyber-fondamentaux/h.mjs';

const notions = lecon('identifier-authentifier-autoriser', 'Identifier, authentifier, autoriser, tracer', 10, [
  encadre('cas', 'Logivia, quatrième chantier', `
Vous retrouvez **Logivia**, le transporteur fictif du cursus. Le réseau est cloisonné, les serveurs sont durcis. Reste la question que Nadia Benali, la responsable de la sécurité, juge la plus importante : **qui accède à quoi ?** Car les attaques récentes ne forcent presque plus de porte : elles **se connectent**, avec un compte valide.

- **Julien Roche**, administrateur systèmes et réseaux, gère l'annuaire et l'authentification unique.
- **Hugo Perrin**, alternant, l'aide à écrire les procédures.
- **Claire Dubois**, responsable des ressources humaines, sait qui arrive, qui change de poste et qui part.
- **Sophie Lambert**, directrice administrative et financière, gère les droits les plus sensibles : fournisseurs, virements, paie.
- **Léa Fontaine** développe le portail de suivi des colis, qui doit reconnaître les salariés et les clients.`),
  texte(`
Quand Hugo ouvre le logiciel de gestion de Logivia, quatre opérations s'enchaînent, que l'on confond souvent :

| Étape | La question | Chez Logivia |
|---|---|---|
| **Identification** | Qui dites-vous être ? | Hugo saisit \`hugo.perrin\` |
| **Authentification** | Le prouvez-vous ? | Mot de passe et clé d'accès sur son téléphone |
| **Autorisation** | Qu'avez-vous le droit de faire ? | Consulter les commandes, pas les modifier |
| **Traçabilité** | Qu'avez-vous fait ? | Chaque consultation est journalisée à son nom |

L'**authentification** prouve une identité ; l'**autorisation** décide de ce que cette identité peut faire. Une authentification parfaite ne sert à rien si chaque compte a tous les droits, et des droits bien réglés ne servent à rien si n'importe qui peut prendre le compte.

### Une identité, plusieurs comptes

Une **[[identité numérique]]** représente une personne (ou un logiciel) dans le système d'information. Elle porte des **comptes** dans plusieurs applications : messagerie, logiciel de gestion, VPN, portail. Tout le défi est de garder ces comptes **cohérents** avec la réalité : la personne est-elle toujours là ? Dans quel service ? Avec quel besoin ?

### L'annuaire, référence des identités

Plutôt que de gérer des comptes séparés dans chaque application, on tient les identités dans un **annuaire** (Active Directory, Microsoft Entra ID, un annuaire LDAP, Keycloak…). Les applications s'y adossent : elles délèguent l'authentification à un **fournisseur d'identité** (module 3) et reçoivent avec l'identité quelques informations utiles (service, rôles). Un compte désactivé dans l'annuaire ne peut plus se connecter **nulle part**.`),
  encadre('a_retenir', 'À retenir', `
- Identification, authentification, autorisation, traçabilité : quatre étapes distinctes, toutes nécessaires.
- Une identité porte des comptes dans plusieurs applications ; ils doivent rester cohérents avec la réalité.
- Un annuaire central et un fournisseur d'identité permettent de tout couper en un seul geste.`),
]);

const cycle = lecon('cycle-de-vie', "Le cycle de vie des identités : arrivée, mobilité, départ", 11, [
  texte(`
Les droits d'accès ne sont pas un réglage qu'on fait une fois. Ils suivent la vie de la personne dans l'organisation, en trois moments.

### L'arrivée

Le compte est créé **à partir d'une information fiable**, venue des ressources humaines (un contrat signé) ou de l'acheteur (un contrat de prestation), pas d'un e-mail « peux-tu créer un compte pour mon stagiaire ? ». Il reçoit les droits **du poste**, définis à l'avance par des rôles (module 4), pas une copie des droits d'un collègue.

### La mobilité

Quand Aurélie passe de la paie à la logistique, elle reçoit les droits de la logistique… et garde souvent ceux de la paie, « au cas où ». Changement après changement, les droits s'**accumulent** : c'est l'un des défauts les plus fréquents des audits. À chaque mobilité, on **retire** les droits de l'ancien poste, éventuellement après une courte période de recouvrement, datée.

### Le départ

Le jour du départ, le compte est **désactivé**, et les accès qui ne passent pas par l'annuaire (comptes locaux, accès à des services en ligne, badges, clés de sécurité, téléphones) sont retirés. Le compte est supprimé plus tard, après la période de conservation prévue. Un départ conflictuel se traite **avant** l'annonce, pas après.

Un compte resté actif après un départ est un **[[compte orphelin]]** : personne ne le surveille, personne ne remarquera qu'il se connecte.

**Schéma : le cycle de vie d'une identité, piloté par les ressources humaines.**

\`\`\`text

  Ressources humaines
  (contrat, mobilité,
   départ)
        │ informe
        ▼
  Annuaire ── crée, modifie,
        │      désactive
        ▼
  Applications : messagerie,
  gestion, VPN, portail…
\`\`\`

### Les prestataires et les comptes techniques

Les prestataires, intérimaires et stagiaires ne sont pas toujours connus des ressources humaines. Leurs comptes reçoivent **systématiquement une date de fin**, et un **responsable interne** qui confirme le besoin. Les comptes d'essai et les comptes partagés n'ont pas leur place : on ne saurait pas qui s'en sert.`),
  encadre('cas', 'Chez Logivia : le premier rapprochement', `
Hugo compare la liste des salariés fournie par Claire Dubois et la liste des comptes de l'annuaire. Sur 512 comptes actifs pour 450 salariés : 23 anciens salariés, 14 prestataires dont le contrat est fini, 9 comptes d'essai, 6 comptes partagés, et une dizaine de comptes que personne ne sait expliquer. L'un des anciens salariés s'est connecté au VPN trois semaines après son départ.`),
  encadre('a_retenir', 'À retenir', `
- Arrivée : un compte créé à partir d'une source fiable, avec les droits du poste.
- Mobilité : on retire les droits de l'ancien poste, sinon ils s'accumulent.
- Départ : désactivation le jour même, sur l'annuaire et partout ailleurs.
- Prestataires : une date de fin et un responsable interne. Pas de comptes d'essai ni partagés.
- Un rapprochement régulier entre les ressources humaines et l'annuaire révèle les comptes orphelins.`),
  approfondir('Automatiser le cycle de vie', `
Les organisations de taille moyenne automatisent souvent le cycle de vie : le logiciel des ressources humaines alimente l'annuaire, qui crée, modifie et désactive les comptes, puis propage ces changements aux applications. Le protocole **SCIM** (*System for Cross-domain Identity Management*, RFC 7644) standardise cette propagation entre un annuaire et des applications en ligne.

L'automatisation ne dispense pas du **rapprochement** : une application qui n'est pas reliée à l'annuaire, un compte créé à la main pour dépanner, et l'écart réapparaît. Le guide d'hygiène de l'ANSSI fait de la gestion des arrivées, des départs et des changements de fonction l'une de ses premières mesures.`, ['scim', 'anssi-hygiene']),
]);

const etapes = ordre('depart-d-un-salarie', "Le départ d'un salarié, dans l'ordre", 3,
  "Marc, du service logistique, quitte Logivia vendredi soir. Remettez dans l'ordre ce qui doit se passer.", [
    'Les ressources humaines enregistrent la date de départ dans leur logiciel',
    "L'information arrive à l'équipe informatique avant le départ",
    "Vendredi soir, le compte est désactivé dans l'annuaire et ses sessions sont fermées",
    'Les accès hors annuaire (comptes locaux, services en ligne, badge, clé de sécurité) sont retirés',
    'Son responsable récupère les fichiers utiles et la messagerie est redirigée pour une durée limitée',
    'Après la période de conservation prévue, le compte est supprimé',
  ], "Tout part d'une information fiable et à l'heure. La désactivation précède la suppression : elle coupe l'accès tout de suite, tout en gardant ce qui doit l'être le temps prévu.");

const rh = `matricule;nom;service;statut;date_sortie
1024;Aurelie Masson;Logistique;present;
1031;Marc Girard;Logistique;sorti;2026-09-30
1047;Nina Royer;Comptabilite;present;
1052;Paul Garnier;Entrepot Macon;present;
1060;Ines Benoit;Paie;sorti;2026-11-15
1068;Thomas Weber;Commercial;present;
1075;Lucie Fabre;Paie;present;
`;

const annuaire = `identifiant;nom;actif;derniere_connexion;groupes;commentaire
aurelie.masson;Aurelie Masson;oui;2026-12-01;GG-Logistique,GG-Paie;
marc.girard;Marc Girard;oui;2026-10-14;GG-Logistique,GG-VPN;
nina.royer;Nina Royer;oui;2026-12-01;GG-Comptabilite;
paul.garnier;Paul Garnier;oui;2026-11-30;GG-Entrepot;
ines.benoit;Ines Benoit;non;2026-11-14;GG-Paie;
thomas.weber;Thomas Weber;oui;2026-11-28;GG-Commercial,GG-VPN;
lucie.fabre;Lucie Fabre;oui;2026-12-01;GG-Paie;
presta.scanners;Prestataire scanners;oui;2026-06-02;GG-Entrepot,GG-VPN;contrat termine en juin
test.julien;Compte d'essai;oui;2025-03-18;GG-Admins-Serveurs;
accueil;Accueil siege;oui;2026-12-01;GG-Bureaux;poste partage de l'accueil
`;

const tp = {
  id: 'tp-rapprochement-rh-annuaire',
  type: 'pratique',
  titre: "TP : rapprocher la liste du personnel et l'annuaire",
  dureeEstimeeMinutes: 20,
  objectif: "À la fin de ce TP, vous saurez **rapprocher** une liste du personnel et une liste de comptes, repérer les **comptes orphelins**, les **droits accumulés** après une mobilité, les **comptes partagés** et les **comptes d'essai**, et proposer pour chacun une action et une correction du processus.",
  environnement: "- Un tableur (ou un simple éditeur de texte). Les deux fichiers sont au format CSV, séparés par des points-virgules.\n- `rh-effectifs.csv` : un extrait de la liste du personnel fournie par Claire Dubois, au 1er décembre 2026.\n- `comptes-annuaire.csv` : un extrait des comptes de l'annuaire à la même date, avec leurs groupes.\n- Les groupes suivent le service : `GG-Paie` donne accès au logiciel de paie, `GG-VPN` à l'accès à distance, `GG-Admins-Serveurs` à l'administration des serveurs.\n- Toutes les personnes et données sont fictives.",
  fichiers: [
    { nom: 'rh-effectifs.csv', langage: 'texte', description: 'Extrait de la liste du personnel au 1er décembre 2026.', contenu: rh },
    { nom: 'comptes-annuaire.csv', langage: 'texte', description: "Extrait des comptes de l'annuaire au 1er décembre 2026.", contenu: annuaire },
  ],
  etapes: [
    {
      titre: 'Ouvrir et relier les deux listes',
      markdown: "Ouvrez les deux fichiers dans un tableur (en précisant le séparateur **point-virgule** si on vous le demande). Pour chaque compte de l'annuaire, cherchez la personne correspondante dans la liste du personnel, par son nom.",
      resultat: "Sept comptes correspondent à une personne de la liste. Trois comptes n'ont **aucune** correspondance : `presta.scanners`, `test.julien` et `accueil`.",
    },
    {
      titre: 'Repérer les départs mal traités',
      markdown: "Pour les personnes au statut `sorti`, vérifiez que le compte est désactivé, et comparez la **dernière connexion** à la **date de sortie**.",
      resultat: "Le compte d'Inès Benoit est bien désactivé. Celui de **Marc Girard**, parti le 30 septembre, est **encore actif**, avec un accès VPN, et s'est connecté le **14 octobre**, deux semaines après son départ.",
    },
    {
      titre: 'Repérer les droits en trop',
      markdown: "Pour les personnes présentes, comparez les **groupes** du compte au **service** indiqué par les ressources humaines.",
      resultat: "Aurélie Masson est à la logistique mais garde `GG-Paie` : ses droits de l'ancien poste n'ont pas été retirés après sa mobilité. Les autres groupes correspondent au service.",
    },
    {
      titre: 'Décider et corriger le processus',
      markdown: "Pour chaque anomalie, écrivez une **action immédiate** (qui fait quoi), puis une **correction du processus** qui l'empêcherait de se reproduire.",
      resultat: "Votre tableau compte cinq anomalies : le compte de Marc Girard, le droit de paie d'Aurélie Masson, le compte du prestataire, le compte d'essai avec des droits d'administration, et le compte partagé de l'accueil. La connexion de Marc après son départ est traitée comme un **incident**.",
    },
  ],
  verification: [
    { id: 'v1', texte: "J'ai trouvé les trois comptes sans personne correspondante" },
    { id: 'v2', texte: "J'ai repéré le compte de Marc Girard, actif et utilisé après son départ, et je le traite comme un incident" },
    { id: 'v3', texte: "J'ai repéré le droit de paie conservé par Aurélie Masson après sa mobilité" },
    { id: 'v4', texte: "J'ai proposé une action immédiate pour chaque anomalie" },
    { id: 'v5', texte: "J'ai proposé une correction du processus pour chaque anomalie" },
  ],
  solution: {
    titre: 'Les anomalies et leurs suites',
    markdown: "| Anomalie | Action immédiate | Correction du processus |\n|---|---|---|\n| `marc.girard` actif, connecté le 14 octobre après son départ | Désactiver le compte, fermer ses sessions ; **signaler un incident** : qui s'est connecté, d'où, pour faire quoi ? | Départs transmis par les ressources humaines **avant** la date, désactivation le jour même |\n| `aurelie.masson` garde `GG-Paie` | Retirer le groupe après accord de sa responsable | Toute mobilité retire les droits de l'ancien poste |\n| `presta.scanners`, contrat fini en juin | Désactiver, retirer le VPN | Date de fin obligatoire sur tout compte de prestataire, avec un responsable interne |\n| `test.julien` avec des droits d'administration | Supprimer après vérification qu'aucune tâche ne l'utilise | Pas de compte d'essai dans l'annuaire de production |\n| `accueil`, compte partagé | Prévoir des comptes nominatifs, ou une session d'accueil verrouillée, sans messagerie ni droits | Pas de compte partagé : on ne saurait pas qui fait quoi |\n\n**La connexion après le départ** peut être innocente (Marc a consulté ses anciens e-mails) ou non (son mot de passe a fuité, ou quelqu'un a utilisé son poste). Seule une analyse le dira : journaux du VPN, adresse d'origine, actions faites. On ne conclut pas avant.\n\n**Et ensuite** : refaire ce rapprochement chaque trimestre, ou mieux, l'automatiser (leçon « Le cycle de vie des identités »).",
  },
  nettoyage: "Rien à remettre en état : les fichiers sont fictifs.",
  references: ['anssi-hygiene'],
};

const revision = fiches('fiches-i1', [
  ['Identifier, authentifier, autoriser, tracer', 'Qui dites-vous être ? Le prouvez-vous ? Que pouvez-vous faire ? Qu\'avez-vous fait ?'],
  ['Authentification ou autorisation ?', "L'authentification prouve l'identité ; l'autorisation décide des droits."],
  ["L'annuaire", 'La référence des identités ; un compte désactivé ne se connecte plus nulle part.'],
  ['Arrivée', 'Un compte créé à partir d\'une source fiable (RH, contrat), avec les droits du poste.'],
  ['Mobilité', "On retire les droits de l'ancien poste, sinon ils s'accumulent."],
  ['Départ', "Désactivation le jour même, sur l'annuaire et ailleurs ; suppression plus tard."],
  ['Compte orphelin', "Compte resté actif sans personne derrière. Personne ne le surveille."],
  ['Prestataires', 'Toujours une date de fin et un responsable interne.'],
]);

const qz = quiz('quiz-i1', 'Quiz du module 1', 8, [
  q('q1', "Hugo saisit son mot de passe et valide une clé d'accès. De quelle étape s'agit-il ?", [
    ["L'authentification", true], ["L'identification", false], ["L'autorisation", false], ['La traçabilité', false],
  ], "Il prouve l'identité qu'il a annoncée en saisissant son identifiant."),
  q('q2', "Hugo est connecté, mais ne peut pas modifier une commande. Quelle étape l'en empêche ?", [
    ["L'autorisation", true], ["L'authentification", false], ["L'identification", false], ['La journalisation', false],
  ], "L'autorisation décide de ce qu'une identité authentifiée a le droit de faire."),
  vf('q3', "Si l'authentification est très forte, le réglage des droits a peu d'importance.", false, "Un compte volé malgré tout, ou une personne malveillante, dispose de tous les droits du compte. Les deux sont nécessaires."),
  q('q4', "Quel est l'intérêt d'un annuaire central auquel s'adossent les applications ?", [
    ["Désactiver une identité coupe l'accès à toutes les applications en un seul geste", true], ['Il rend les mots de passe inutiles', false], ['Il remplace les sauvegardes', false], ["Il évite d'avoir à définir des droits", false],
  ], "C'est la condition d'un départ bien traité : un geste, partout."),
  q('q5', "Aurélie passe de la paie à la logistique. Que faire de ses droits de paie ?", [
    ['Les retirer, éventuellement après une courte période de recouvrement datée', true], ['Les garder au cas où', false], ['Les donner à son remplaçant', false], ['Rien, ils expireront seuls', false],
  ], "Sans retrait, les droits s'accumulent au fil des mobilités."),
  q('q6', "Quand désactiver le compte d'un salarié qui part vendredi ?", [
    ['Vendredi, à la fin de sa dernière journée', true], ['Le mois suivant', false], ['Quand son responsable le demande', false], ['À la prochaine revue annuelle', false],
  ], "Le jour même. La suppression, elle, vient plus tard, après la période de conservation prévue."),
  qm('q7', "Quels comptes posent problème ? (plusieurs réponses)", [
    ["Un compte d'ancien salarié encore actif", true], ["Un compte d'accueil partagé par plusieurs personnes", true], ["Un compte d'essai avec des droits d'administration", true], ['Un compte nominatif d\'un salarié présent, avec les droits de son poste', false],
  ], "Comptes orphelins, partagés ou d'essai échappent à la surveillance et à la traçabilité."),
  q('q8', "Que doit toujours porter le compte d'un prestataire ?", [
    ['Une date de fin et un responsable interne', true], ['Les droits d\'un salarié du même service', false], ['Un mot de passe connu de son responsable', false], ['Un accès VPN', false],
  ], "Les prestataires ne sont pas toujours connus des ressources humaines : la date de fin ferme le compte d'elle-même."),
  q('q9', "Un ancien salarié s'est connecté au VPN deux semaines après son départ. Que faire ?", [
    ['Désactiver le compte et traiter la connexion comme un incident à analyser', true], ['Supprimer le compte sans rien regarder', false], ['Lui envoyer un e-mail de rappel', false], ['Rien, il ne travaille plus là', false],
  ], "On coupe l'accès, puis on cherche qui s'est connecté, d'où et pour quoi faire."),
  q('q10', "D'où doit venir l'information qui déclenche la création d'un compte de salarié ?", [
    ['Des ressources humaines (contrat signé), source fiable', true], ["D'un e-mail du futur responsable", false], ["D'un appel au support", false], ['De la personne elle-même', false],
  ], "Une source fiable évite les comptes créés pour de faux arrivants, et rend possible le rapprochement."),
]);

export default {
  id: 'i1-identites-et-cycle-de-vie',
  titre: 'Les identités et leur cycle de vie',
  resume: "Identification, authentification, autorisation et traçabilité : quatre étapes à ne pas confondre. L'annuaire comme référence, et le cycle de vie des identités : arrivée, mobilité, départ, prestataires. TP : rapprocher la liste du personnel et l'annuaire pour trouver les comptes orphelins et les droits accumulés.",
  objectifs: [
    'Distinguer identification, authentification, autorisation et traçabilité',
    "Expliquer le rôle d'un annuaire central et d'un fournisseur d'identité",
    "Décrire ce qui doit se passer à l'arrivée, à la mobilité et au départ d'une personne",
    "Repérer comptes orphelins, comptes partagés, comptes d'essai et droits accumulés",
  ],
  activites: [notions, cycle, etapes, tp, revision, qz],
};
