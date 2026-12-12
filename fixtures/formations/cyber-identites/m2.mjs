import { lecon, texte, encadre, approfondir, refs, q, qm, vf, quiz, fiches, association, ordre } from '../cyber-fondamentaux/h.mjs';

const attaques = lecon('contourner-l-authentification', "Comment les attaquants contournent l'authentification", 12, [
  texte(`
La formation « Fondamentaux » a présenté les bons réflexes : un mot de passe long et unique, un gestionnaire, la double authentification, et les clés d'accès qui résistent à l'hameçonnage. Ce module se place du côté de **l'organisation** : comment les attaquants contournent ces protections, et comment les déployer pour qu'ils n'y arrivent pas.

### Sur les mots de passe

- **Le bourrage d'identifiants** réessaie, sur vos services, des couples adresse et mot de passe volés ailleurs.
- **La [[pulvérisation de mots de passe]]** essaie **un** mot de passe courant (\`Hiver2026!\`) sur **tous** les comptes de l'organisation, lentement, pour ne bloquer aucun compte. Un verrouillage après cinq échecs par compte ne la voit pas.

### Sur la double authentification

- **L'hameçonnage en temps réel.** La fausse page relaie en direct vers la vraie : la victime saisit son mot de passe **et** son code, l'attaquant les rejoue aussitôt et récupère le **jeton de session**. Codes à usage unique, SMS et notifications simples n'y résistent pas ; les clés FIDO2 et les clés d'accès, liées à l'adresse exacte du site, si.
- **Le bombardement de notifications.** L'attaquant, qui a le mot de passe, déclenche des dizaines de demandes de validation, souvent la nuit, jusqu'à ce que la victime valide pour avoir la paix. La parade : un **nombre à recopier** dans l'application, et un bouton « je n'ai pas fait cette demande » qui alerte.
- **L'échange de carte SIM.** L'attaquant convainc l'opérateur de transférer le numéro de la victime sur sa propre carte : il reçoit les codes par SMS.

### Après l'authentification

- **Le vol de jeton de session.** Un logiciel espion (*infostealer*) copie les cookies de session du navigateur ; l'attaquant reprend la session **sans** s'authentifier. D'où l'intérêt de sessions de durée limitée, liées à l'appareil, et d'une réauthentification pour les actions sensibles.

### À côté de l'authentification

- **Le support.** « Bonjour, j'ai changé de téléphone, pouvez-vous réinitialiser ma double authentification ? » Plusieurs attaques très médiatisées ont commencé ainsi : un simple appel au support, avec quelques informations trouvées sur les réseaux sociaux. La procédure de **récupération** d'un compte est un chemin d'authentification comme un autre, et souvent le plus faible.`),
  encadre('cas', 'Chez Logivia : la nuit de Karim', `
Une nuit, Karim Haddad, chef d'équipe à l'entrepôt de Mâcon, reçoit quatorze demandes de validation en une heure. Depuis la formation « Fondamentaux », l'application exige un nombre à recopier : il ne peut rien valider par erreur. Il appuie sur « Je n'ai pas fait cette demande ». L'alerte part chez Julien, qui force le changement du mot de passe, fuité sur un site de petites annonces. Le lendemain, la journalisation montre la même adresse en train d'essayer \`Hiver2026!\` sur 300 comptes : une pulvérisation, que personne n'avait remarquée.`),
  encadre('a_retenir', 'À retenir', `
- Pulvérisation : un mot de passe sur tous les comptes, lentement. Elle se voit globalement, pas compte par compte.
- L'hameçonnage en temps réel contourne codes et notifications ; les clés FIDO2 et clés d'accès y résistent.
- Bombardement de notifications : nombre à recopier, et un bouton pour signaler.
- Le vol de jeton de session contourne toute authentification : sessions courtes, réauthentification pour le sensible.
- La récupération de compte par le support est un chemin d'attaque à part entière.`),
  approfondir('Les techniques dans MITRE ATT&CK', `
La base MITRE ATT&CK décrit ces techniques et les moyens de les détecter : *Brute Force* et sa sous-technique *Password Spraying* (T1110.003), *Multi-Factor Authentication Request Generation* (T1621) pour le bombardement de notifications, *Steal Web Session Cookie* (T1539) pour le vol de jeton, et *Valid Accounts* (T1078) pour l'usage de comptes légitimes volés.

Les recommandations de l'ANSSI sur l'authentification multifacteur classent les facteurs selon leur résistance, et insistent sur la sécurité de l'enrôlement et de la récupération.`, ['mitre-attack', 'anssi-authentification']),
]);

const deployer = lecon('deployer-l-authentification-forte', "Déployer l'authentification forte dans une organisation", 11, [
  texte(`
### Par où commencer

Toutes les populations n'ont pas le même risque. Nadia a fixé l'ordre :

1. **Les administrateurs**, l'annuaire et les outils d'administration : clés FIDO2 obligatoires.
2. **La finance et la direction**, cibles de la fraude au virement : clés d'accès ou clés FIDO2.
3. **Tout ce qui est accessible depuis Internet** (messagerie, VPN, portail) pour tous les salariés : notification avec nombre à recopier, puis clés d'accès au fil de l'eau.
4. Les applications internes, en les branchant sur l'authentification unique (module 3) plutôt qu'une par une.

### L'enrôlement et la récupération

L'**enrôlement** (l'enregistrement d'un nouveau facteur) est un moment critique : quelqu'un qui connaît le mot de passe et enrôle **son** téléphone a gagné. On l'encadre :

- premier enrôlement depuis le réseau de l'entreprise ou avec un code remis en main propre ;
- tout ajout ou retrait de facteur **notifié** à l'utilisateur et journalisé ;
- au moins **deux facteurs** enregistrés (une clé de secours, des codes de récupération imprimés), pour éviter les appels au support.

La **récupération**, quand tout est perdu, suit une procédure écrite : vérifier l'identité **autrement** que par ce que dit l'appelant (rappel sur le numéro connu de l'annuaire, présence physique, validation par le responsable), jamais sur la seule foi d'un appel entrant.

### L'accès conditionnel

Avec l'[[accès conditionnel]], les fournisseurs d'identité modernes décident **au cas par cas** : un appareil géré par l'entreprise, depuis la France, en semaine, passe avec la double authentification habituelle ; une connexion depuis un appareil inconnu, d'un pays inhabituel, ou un compte signalé à risque, demande un facteur résistant à l'hameçonnage, ou est refusée. Les actions sensibles (modifier un RIB, ajouter un administrateur) demandent une **réauthentification**.

### Les mots de passe qui restent

Tant qu'il reste des mots de passe, l'organisation les encadre :

- une **longueur** minimale plutôt que des règles de composition ;
- une **liste de mots de passe interdits** (déjà fuités, nom de l'entreprise, saison et année), vérifiée à chaque changement ;
- un **ralentissement** progressif après des échecs, plutôt qu'un blocage qui servirait à paralyser des comptes ;
- **pas de changement périodique** imposé sans raison, mais un changement forcé en cas de fuite.

### Les comptes de secours

Si le fournisseur d'identité tombe, ou si l'accès conditionnel est mal réglé, plus personne ne peut se connecter, administrateurs compris. On garde un ou deux **comptes de secours** (*bris de glace*). Chaque [[compte de secours]] est exclu des règles qui pourraient le bloquer, protégé par une clé FIDO2 rangée au coffre, **surveillé** (toute connexion déclenche une alerte) et testé régulièrement.`),
  encadre('a_retenir', 'À retenir', `
- D'abord les administrateurs, puis la finance et la direction, puis tout ce qui est exposé à Internet.
- Enrôlement encadré et notifié ; deux facteurs par personne ; récupération par une procédure qui vérifie l'identité autrement.
- Accès conditionnel selon l'appareil, le lieu et le risque ; réauthentification pour les actions sensibles.
- Mots de passe restants : longueur, liste interdite, ralentissement, pas de changement périodique sans raison.
- Deux comptes de secours, au coffre, surveillés.`),
  refs('anssi-authentification', 'nist-800-63b'),
]);

const parades = association('attaque-et-parade', 'Quelle parade pour quelle attaque ?', 4,
  "Associez chaque attaque à la parade la plus efficace.", [
    ['Pulvérisation de mots de passe', 'Liste de mots de passe interdits et surveillance des échecs sur tous les comptes'],
    ['Hameçonnage en temps réel', "Clé FIDO2 ou clé d'accès, liée à l'adresse du site"],
    ['Bombardement de notifications', 'Nombre à recopier et bouton « je n\'ai pas fait cette demande »'],
    ['Échange de carte SIM', 'Pas de code par SMS pour les comptes sensibles'],
    ['Vol de jeton de session', 'Sessions courtes, liées à l\'appareil, réauthentification pour le sensible'],
    ['Faux appel au support', "Procédure de récupération qui vérifie l'identité autrement"],
  ], "Chaque parade ferme un chemin précis. Les clés liées à l'adresse du site en ferment plusieurs à la fois, ce qui en fait la cible à atteindre pour les comptes sensibles.");

const perte = ordre('telephone-perdu', "Un téléphone perdu, dans l'ordre", 3,
  "Thomas, commercial, a perdu le téléphone qui porte sa double authentification. Remettez dans l'ordre la procédure de Logivia.", [
    'Thomas prévient le support depuis le poste d\'un collègue',
    "Le support rappelle Thomas sur le numéro de son responsable inscrit dans l'annuaire, et le responsable confirme",
    "Le support retire le téléphone perdu des facteurs de Thomas et ferme ses sessions ouvertes",
    "Thomas se connecte avec sa clé de secours et enrôle son nouveau téléphone",
    "Thomas reçoit la notification de l'ajout du facteur, et l'événement est journalisé",
  ], "L'identité est vérifiée par un canal que l'appelant ne contrôle pas. Le facteur perdu est retiré avant tout ajout, et les sessions ouvertes sont fermées : le téléphone pourrait les porter encore.");

const support = {
  id: 'logivia-appel-au-support',
  type: 'scenario',
  titre: "Logivia : un appel au support",
  dureeEstimeeMinutes: 6,
  contexte: "Hugo Perrin assure ce jour-là une permanence au support informatique. Un appel arrive, un vendredi à 17 h 40.",
  debut: 'n1',
  noeuds: {
    n1: {
      texte: "« Bonjour, ici Sophie Lambert, la directrice financière. Je suis à l'aéroport, j'ai changé de téléphone et je ne peux plus valider ma connexion. J'ai un virement urgent à valider avant 18 h. Pouvez-vous désactiver ma double authentification juste ce soir ? » La voix est pressée, le numéro est masqué.",
      choix: [
        { texte: "Désactiver la double authentification jusqu'à lundi, c'est la directrice financière", points: 0, retour: "Urgence, autorité, numéro inconnu, demande de baisser la sécurité : c'est la combinaison classique de l'ingénierie sociale. Et le compte de la directrice financière est la cible idéale d'une fraude au virement.", suivant: 'n2' },
        { texte: "Expliquer que la procédure impose de vérifier son identité, et la rappeler sur son numéro inscrit dans l'annuaire", points: 2, retour: "C'est la procédure : un canal que l'appelant ne contrôle pas. Si c'est bien elle, elle décrochera sur son ancien numéro, ou passera par son assistante, que vous connaissez.", suivant: 'n2' },
        { texte: "Lui poser des questions : date de naissance, matricule, nom de son responsable", points: 1, retour: "Mieux que rien, mais ces informations se trouvent souvent en ligne ou dans un ancien bulletin de paie. Elles ne prouvent rien.", suivant: 'n2' },
      ],
    },
    n2: {
      texte: "Au numéro de l'annuaire, la vraie Sophie Lambert décroche… depuis son bureau. Elle n'a pas changé de téléphone et n'a pas appelé. Que faites-vous ?",
      choix: [
        { texte: "Rien de plus : la tentative a échoué", points: 0, retour: "L'appelant connaissait le nom, la fonction et le fonctionnement du support : il prépare peut-être autre chose, ici ou chez un collègue.", suivant: 'n3' },
        { texte: "Signaler l'incident à Nadia et prévenir l'équipe du support et la direction financière", points: 2, retour: "Une tentative est un incident : elle révèle une campagne en cours. Les collègues du support recevront peut-être le même appel, et la direction financière doit redoubler de vigilance sur les virements.", suivant: 'n3' },
        { texte: "Demander à Sophie de changer immédiatement son mot de passe, sans en parler à personne", points: 1, retour: "Prudent si le mot de passe a fuité, mais le vrai risque est ailleurs : d'autres appels, d'autres cibles. Il faut prévenir.", suivant: 'n3' },
      ],
    },
    n3: {
      texte: "Le lundi, Nadia vous demande ce qu'il faudrait changer dans la procédure de récupération.",
      choix: [
        { texte: "Ajouter une question secrète choisie par chaque salarié", points: 0, retour: "Les réponses aux questions secrètes se devinent ou se trouvent en ligne. Elles ajoutent peu.", suivant: 'fin' },
        { texte: "Aucune réinitialisation sans rappel sur le numéro de l'annuaire et confirmation du responsable ; clés de secours pour la direction ; alerte à chaque retrait de facteur", points: 2, retour: "Vérification par un canal indépendant, double regard, moyens de secours qui évitent l'appel, et visibilité : la procédure ne dépend plus du sang-froid de la personne qui décroche.", suivant: 'fin' },
        { texte: "Interdire toute réinitialisation par le support", points: 1, retour: "Les pertes de téléphone sont réelles : sans procédure de récupération, les salariés chercheront des contournements. Il faut une procédure sûre, pas une interdiction.", suivant: 'fin' },
      ],
    },
  },
  paliers: [
    { minPoints: 6, etoiles: 3, message: 'Excellent : vous avez vérifié, signalé, et rendu la procédure robuste.' },
    { minPoints: 3, etoiles: 2, message: 'Bonne base. Relisez la partie sur la récupération dans « Déployer l\'authentification forte ».' },
    { minPoints: 0, etoiles: 1, message: "Relisez la leçon « Comment les attaquants contournent l'authentification », puis rejouez." },
  ],
};

const revision = fiches('fiches-i2', [
  ['Pulvérisation de mots de passe', 'Un mot de passe courant essayé sur tous les comptes, lentement. Se voit globalement.'],
  ['Hameçonnage en temps réel', 'La fausse page relaie mot de passe et code vers la vraie, et vole la session.'],
  ['Ce qui résiste à l\'hameçonnage', "Les clés FIDO2 et les clés d'accès, liées à l'adresse exacte du site."],
  ['Bombardement de notifications', 'Parade : nombre à recopier, bouton pour signaler.'],
  ['Vol de jeton de session', 'Reprise d\'une session sans authentification. Sessions courtes, réauthentification.'],
  ["L'enrôlement", "Moment critique : encadré, notifié, journalisé ; deux facteurs par personne."],
  ['Récupération par le support', "Vérifier l'identité par un canal que l'appelant ne contrôle pas."],
  ['Accès conditionnel', "Décision au cas par cas : appareil, lieu, risque."],
  ['Comptes de secours', 'Un ou deux, au coffre, exclus des règles bloquantes, surveillés, testés.'],
]);

const qz = quiz('quiz-i2', 'Quiz du module 2', 8, [
  q('q1', "Un attaquant essaie `Hiver2026!` sur les 450 comptes de Logivia, un essai par compte et par heure. Comment s'appelle cette attaque ?", [
    ['Une pulvérisation de mots de passe', true], ['Un bourrage d\'identifiants', false], ['Un bombardement de notifications', false], ['Un échange de carte SIM', false],
  ], "Un seul mot de passe sur beaucoup de comptes, lentement, pour ne déclencher aucun verrouillage."),
  q('q2', "Quelle méthode résiste à l'hameçonnage en temps réel ?", [
    ["Une clé FIDO2 ou une clé d'accès", true], ['Un code reçu par SMS', false], ["Un code d'une application, valable 30 secondes", false], ['Une notification simple à valider', false],
  ], "La clé vérifie l'adresse du site : sur la fausse page, elle ne répond pas."),
  vf('q3', "Un attaquant qui vole le cookie de session d'un navigateur doit encore passer la double authentification.", false, "La session est déjà authentifiée : il la reprend telle quelle. D'où des sessions courtes et liées à l'appareil."),
  q('q4', "Quelle parade contre le bombardement de notifications ?", [
    ["Un nombre à recopier dans l'application, et un bouton pour signaler la demande", true], ['Désactiver les notifications la nuit', false], ['Allonger le mot de passe', false], ['Passer aux codes SMS', false],
  ], "On ne peut plus valider par lassitude, et la demande non sollicitée devient une alerte."),
  q('q5', "Pourquoi l'enrôlement d'un nouveau facteur est-il un moment critique ?", [
    ["Quelqu'un qui connaît le mot de passe et enrôle son propre téléphone prend le contrôle du compte", true], ['Il prend du temps', false], ['Il efface les anciens mots de passe', false], ["Il désactive l'accès conditionnel", false],
  ], "D'où un enrôlement encadré, notifié et journalisé."),
  q('q6', "Un appelant demande au support de réinitialiser sa double authentification. Comment vérifier son identité ?", [
    ["Le rappeler sur le numéro inscrit dans l'annuaire, et faire confirmer par son responsable", true], ['Lui demander sa date de naissance', false], ['Vérifier que sa voix semble sincère', false], ["Lui demander son mot de passe", false],
  ], "Il faut un canal que l'appelant ne contrôle pas. Les informations personnelles se trouvent souvent en ligne."),
  qm('q7', "Quelles règles conviennent aux mots de passe qui restent ? (plusieurs réponses)", [
    ['Une longueur minimale', true], ['Une liste de mots de passe interdits, dont ceux déjà fuités', true], ['Un changement forcé en cas de fuite', true], ['Un changement obligatoire tous les trois mois', false],
  ], "Le changement périodique pousse à des variantes prévisibles ; on change en cas de raison."),
  q('q8', "À quoi servent les comptes de secours (bris de glace) ?", [
    ["À se connecter si le fournisseur d'identité ou l'accès conditionnel bloque tout le monde", true], ['À dépanner les utilisateurs qui oublient leur mot de passe', false], ['À tester les nouvelles applications', false], ['À remplacer les comptes des prestataires', false],
  ], "Ils sont rares, au coffre, surveillés : toute connexion déclenche une alerte."),
  q('q9', "Dans quel ordre déployer l'authentification forte ?", [
    ['Administrateurs, puis finance et direction, puis ce qui est exposé à Internet pour tous', true], ['Tous les salariés en même temps', false], ['Les stagiaires d\'abord, pour tester', false], ['Les applications internes avant la messagerie', false],
  ], "On commence là où un compte volé ferait le plus de dégâts."),
  q('q10', "Qu'est-ce que l'accès conditionnel ?", [
    ["Une décision au cas par cas selon l'appareil, le lieu ou le risque, qui peut demander un facteur plus fort ou refuser", true], ['Un accès réservé aux heures ouvrées', false], ['Un mot de passe différent par application', false], ["Un accès accordé sous condition de formation", false],
  ], "Le fournisseur d'identité adapte l'exigence au contexte de chaque connexion."),
]);

export default {
  id: 'i2-authentification-forte',
  titre: "L'authentification forte en pratique",
  resume: "Comment les attaquants contournent l'authentification (pulvérisation, hameçonnage en temps réel, bombardement de notifications, vol de session, faux appels au support), et comment l'organisation déploie l'authentification forte : priorités, enrôlement et récupération, accès conditionnel, mots de passe restants, comptes de secours. Cas pratique : un appel au support.",
  objectifs: [
    "Décrire les principales techniques de contournement de l'authentification",
    'Choisir une parade adaptée à chacune',
    "Organiser le déploiement de l'authentification forte par priorité",
    "Encadrer l'enrôlement et la récupération d'un compte",
    'Expliquer l\'accès conditionnel et le rôle des comptes de secours',
  ],
  activites: [attaques, deployer, parades, perte, support, revision, qz],
};
