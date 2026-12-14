import { lecon, texte, encadre, approfondir, refs, q, qm, vf, quiz, fiches, association, ordre } from '../cyber-fondamentaux/h.mjs';

const signaux = lecon('signaux-sur-les-identites', 'Les signaux à surveiller sur les identités', 10, [
  texte(`
Puisque les attaquants se **connectent** plutôt qu'ils ne forcent, leurs traces sont dans les **journaux d'authentification** : ceux du fournisseur d'identité, de la messagerie en ligne, de l'annuaire, du VPN. L'authentification unique (module 3) a un avantage ici : presque toutes les connexions passent au même endroit.

### Les signaux qui comptent

| Signal | Ce qu'il peut révéler |
|---|---|
| Échecs sur **beaucoup de comptes**, depuis peu d'adresses | Une pulvérisation de mots de passe |
| Demandes de double authentification **refusées** ou signalées | Un mot de passe connu de l'attaquant |
| Connexions du même compte depuis deux pays éloignés en une heure (**[[voyage impossible]]**) | Un jeton ou un mot de passe volé, utilisé ailleurs |
| Connexion depuis un **appareil** ou un **pays** inhabituel | Idem, ou un déplacement : à confirmer |
| **Ajout d'un facteur** d'authentification, surtout juste après une connexion inhabituelle | L'attaquant s'installe durablement |
| **Règle de transfert** ou de suppression créée dans la messagerie | Préparation d'une fraude au virement, discrète |
| **Consentement** accordé à une application inconnue | Hameçonnage par consentement |
| Ajout à un **groupe d'administrateurs** | Élévation de privilèges |
| Connexion d'un **compte de secours** | Toujours à expliquer |
| Compte **inactif** depuis des mois qui se reconnecte | Compte orphelin réutilisé |

Aucun de ces signaux n'est une preuve. Chacun mérite une **question**, et leur **combinaison** (connexion inhabituelle, puis ajout d'un facteur, puis règle de transfert) dessine presque toujours une compromission.

### Éviter le bruit

Les fournisseurs d'identité proposent souvent un **score de risque** et des alertes toutes faites. Elles sont utiles à condition d'être **réglées** : un « voyage impossible » déclenché à chaque connexion par le VPN de l'entreprise, qui sort par un autre pays, finit ignoré. On documente les cas normaux (le VPN, les commerciaux qui voyagent) plutôt que de couper l'alerte.

La formation « Détection et supervision » montrera comment centraliser ces journaux avec ceux des réseaux et des systèmes, et écrire des règles de détection.`),
  encadre('a_retenir', 'À retenir', `
- Les traces d'une compromission de compte sont dans les journaux d'authentification.
- Signaux clés : échecs en masse, double authentification refusée, voyage impossible, nouveau facteur, règle de messagerie, consentement, ajout à un groupe d'administrateurs, compte de secours, compte inactif qui se réveille.
- C'est la combinaison des signaux qui convainc ; les alertes se règlent plutôt qu'elles ne se coupent.`),
  refs('mitre-attack'),
]);

const reagir = lecon('reagir-a-un-compte-compromis', 'Réagir à un compte compromis', 10, [
  texte(`
L'erreur la plus fréquente face à un compte compromis : **changer le mot de passe, et s'arrêter là**. L'attaquant garde alors ses sessions ouvertes, ses jetons de rafraîchissement, le facteur qu'il a ajouté, l'application à laquelle il a fait consentir, et la règle de transfert qu'il a créée. Il n'a même pas besoin du nouveau mot de passe.

### Confirmer

Joindre la personne **par un autre canal** que le compte suspect (téléphone, en personne) : s'est-elle connectée depuis ce pays ? A-t-elle ajouté un téléphone ? Si elle ne reconnaît pas l'activité, on traite comme une compromission, sans attendre d'être sûr.

### Contenir : tout ce qui donne accès

- **Désactiver** le compte, ou bloquer la connexion, le temps de faire le ménage.
- **Révoquer les sessions et les jetons** de rafraîchissement, partout.
- **Retirer les facteurs** d'authentification inconnus.
- **Retirer les consentements** aux applications suspectes.
- **Supprimer les règles** de messagerie (transfert, suppression, déplacement) créées par l'attaquant, et les délégations d'accès à la boîte.
- **Changer le mot de passe**, puis réactiver le compte avec un enrôlement contrôlé.

### Comprendre ce qui a été fait

Avec les journaux : depuis quand ? Quels e-mails envoyés ou lus, quels fichiers consultés ou partagés, quels droits modifiés ? Le compte a-t-il servi à hameçonner des collègues ou des clients ? A-t-il accès à des comptes à privilèges ?

### Prévenir et corriger

- Prévenir les **destinataires** des e-mails frauduleux (collègues, clients, fournisseurs), surtout en cas de faux RIB.
- Si des données personnelles ont pu être lues, évaluer avec le délégué à la protection des données l'obligation de **notifier** la CNIL (formation « Fondamentaux »).
- Corriger la **cause** : un facteur faible, une récupération trop facile, un consentement ouvert à tous.

La formation « Réponse aux incidents et gestion de crise » replace ces gestes dans la conduite d'un incident complet.`),
  encadre('cas', "Chez Logivia : le faux RIB qui n'est pas parti", `
Une alerte signale qu'une règle de messagerie vient de déplacer dans un dossier « Archives RSS » tous les e-mails contenant « RIB » ou « virement » du compte de Nina, comptable. Dix minutes plus tôt, son compte s'était connecté depuis un appareil inconnu, et avait consenti à une application « PDF Viewer Pro ». Julien désactive le compte, révoque sessions et jetons, retire le consentement et la règle. Les journaux montrent deux e-mails préparés, pas envoyés, annonçant à un client un changement de coordonnées bancaires. Nina avait saisi son mot de passe et son code sur une fausse page la veille : elle passera à une clé d'accès.`),
  encadre('a_retenir', 'À retenir', `
- Changer le mot de passe ne suffit pas.
- Confirmer par un autre canal ; puis désactiver, révoquer sessions et jetons, retirer facteurs inconnus, consentements et règles de messagerie, changer le mot de passe.
- Comprendre ce qui a été fait ; prévenir les destinataires ; corriger la cause.`),
  approfondir('Les fiches réflexes', `
Cybermalveillance.gouv.fr publie des fiches réflexes pour les victimes, dont une sur le piratage de compte, qui détaille les gestes à faire et les signalements possibles. Les éditeurs de messagerie en ligne publient des guides de réponse aux compromissions de compte, avec les commandes pour lister les règles, les délégations et les applications autorisées d'une boîte.`, ['cybermalveillance-piratage']),
]);

const gestes = ordre('compte-compromis', "Un compte compromis, dans l'ordre", 3,
  "Une alerte signale une connexion inhabituelle sur le compte de Nina, suivie d'une règle de messagerie. Remettez les gestes dans l'ordre.", [
    'Joindre Nina par téléphone pour confirmer qu\'elle ne reconnaît pas l\'activité',
    'Désactiver le compte et révoquer toutes ses sessions et ses jetons',
    'Retirer le facteur inconnu, le consentement suspect et la règle de messagerie',
    'Lire les journaux pour savoir ce qui a été lu, envoyé ou modifié',
    'Prévenir les destinataires concernés, changer le mot de passe et réactiver le compte avec une clé d\'accès',
  ], "On confirme vite, on coupe tous les accès (pas seulement le mot de passe), on comprend, puis on répare et on prévient.");

const signauxAssoc = association('signal-et-sens', 'Que peut révéler ce signal ?', 4,
  'Associez chaque signal à ce qu\'il peut révéler.', [
    ['Échecs sur 300 comptes depuis deux adresses', 'Une pulvérisation de mots de passe'],
    ['Connexions depuis Lyon puis Singapour en quarante minutes', 'Un jeton ou un mot de passe utilisé ailleurs'],
    ['Nouvelle règle qui déplace les e-mails contenant « RIB »', 'La préparation discrète d\'une fraude au virement'],
    ['Consentement à « PDF Viewer Pro » pour lire la messagerie', 'Un hameçonnage par consentement'],
    ['Connexion du compte de secours un samedi', 'Une connexion toujours à expliquer'],
    ['Compte sans connexion depuis huit mois qui se reconnecte', 'Un compte orphelin réutilisé'],
  ], "Un signal seul pose une question ; plusieurs signaux qui s'enchaînent sur le même compte décrivent une compromission.");

const alerte = {
  id: 'logivia-voyage-impossible',
  type: 'scenario',
  titre: 'Logivia : une alerte « voyage impossible »',
  dureeEstimeeMinutes: 6,
  contexte: "Lundi, 9 h 12. Le fournisseur d'identité lève une alerte sur le compte de Thomas Weber, commercial : une connexion depuis Lyon à 8 h 30, puis une autre depuis un pays d'Asie à 9 h 05, sur la messagerie. Vous êtes avec Julien Roche, qui vous demande votre avis.",
  debut: 'n1',
  noeuds: {
    n1: {
      texte: "Par quoi commencez-vous ?",
      choix: [
        { texte: "Ignorer : les alertes « voyage impossible » se déclenchent souvent à tort", points: 0, retour: "Elles se déclenchent parfois à tort, mais on le vérifie ; on ne le suppose pas. Ce genre d'alerte ignorée est souvent le seul signal avant une fraude.", suivant: 'n2' },
        { texte: "Regarder ce qui distingue les deux connexions (appareil, application, VPN de l'entreprise) et appeler Thomas sur son téléphone", points: 2, retour: "Deux gestes rapides : les détails de la connexion disent si c'est un cas connu (le VPN qui sort par un autre pays, par exemple), et Thomas confirme ou non.", suivant: 'n2' },
        { texte: "Supprimer le compte de Thomas", points: 0, retour: "On ne supprime pas : on désactiverait au besoin, et on perdrait des traces utiles à l'analyse.", suivant: 'n2' },
      ],
    },
    n2: {
      texte: "La seconde connexion vient d'un navigateur inconnu, hors VPN. Thomas est au bureau à Lyon et ne reconnaît pas cette connexion. Il se souvient d'un e-mail « document partagé » vendredi. Que faites-vous ?",
      choix: [
        { texte: "Lui faire changer son mot de passe", points: 0, retour: "Insuffisant : l'attaquant a sans doute volé une session (hameçonnage en temps réel) et garde ses jetons. Le changement de mot de passe ne les révoque pas toujours.", suivant: 'n3' },
        { texte: "Désactiver le compte, révoquer sessions et jetons, puis chercher facteurs ajoutés, règles de messagerie et consentements", points: 2, retour: "Vous coupez tous les accès de l'attaquant, pas seulement le mot de passe, et vous cherchez ce qu'il a pu installer pour revenir.", suivant: 'n3' },
        { texte: "Bloquer le pays de la connexion dans l'accès conditionnel, et c'est tout", points: 1, retour: "Utile en complément, mais l'attaquant peut se connecter depuis un autre pays ; et ce qu'il a déjà installé reste en place.", suivant: 'n3' },
      ],
    },
    n3: {
      texte: "Les journaux montrent que l'attaquant a lu des e-mails de clients et envoyé, depuis la boîte de Thomas, un message « document partagé » à quarante contacts externes. Que faites-vous ensuite ?",
      choix: [
        { texte: "Rien de plus : le compte est sécurisé", points: 0, retour: "Quarante contacts ont reçu un hameçonnage depuis une adresse de confiance : certains vont cliquer. Et des données de clients ont été lues.", suivant: 'fin' },
        { texte: "Prévenir les quarante destinataires, signaler l'incident à Nadia, et évaluer avec le délégué à la protection des données la notification à la CNIL ; puis passer Thomas à une clé d'accès", points: 2, retour: "Vous limitez la propagation, vous faites porter la décision réglementaire par les bonnes personnes, et vous corrigez la cause : un facteur qui ne résistait pas à l'hameçonnage.", suivant: 'fin' },
        { texte: "Envoyer à tous les clients de Logivia un message général d'alerte", points: 1, retour: "L'intention est bonne, mais un message ciblé aux destinataires concernés est plus clair et plus utile. Et la question de la notification reste entière.", suivant: 'fin' },
      ],
    },
  },
  paliers: [
    { minPoints: 6, etoiles: 3, message: "Excellent : vérifié, contenu, compris, prévenu, corrigé." },
    { minPoints: 3, etoiles: 2, message: 'Bonne base. Relisez « Réagir à un compte compromis » : tout ce qui donne accès, pas seulement le mot de passe.' },
    { minPoints: 0, etoiles: 1, message: "Relisez les leçons du module, puis rejouez." },
  ],
};

const suite = lecon('et-maintenant', 'Et maintenant : la suite du cursus', 3, [
  texte(`
Vous savez maintenant distinguer authentification et autorisation, tenir le cycle de vie des identités, déployer une authentification forte qui résiste aux contournements, comprendre l'authentification unique et les jetons, organiser les droits et les privilèges, et réagir à un compte compromis.

Deux formations du cursus Cybersécurité s'appuient directement sur celle-ci :

- **Sécurité des applications web** : comment une application gère sessions, jetons et droits, et les failles les plus courantes quand elle s'y prend mal ;
- **Sécurité du cloud et des conteneurs** : les identités des services et des charges de travail, les droits dans un cluster, les secrets.

Logivia continue : Hugo prépare la prochaine revue des accès avec Sophie Lambert.`),
  encadre('a_retenir', 'Trois vérifications à faire cette semaine', `
1. Vérifier quels facteurs d'authentification sont enregistrés sur votre compte, et en ajouter un second de secours.
2. Revoir les applications auxquelles vous avez donné accès à votre messagerie ou à vos fichiers, et retirer celles que vous n'utilisez plus.
3. Si vous êtes propriétaire d'une application : demander la liste de ceux qui y ont accès, et la relire.`),
], { obligatoire: false });

const revision = fiches('fiches-i5', [
  ['Où sont les traces ?', "Dans les journaux d'authentification : fournisseur d'identité, messagerie, annuaire, VPN."],
  ['Voyage impossible', 'Deux connexions du même compte, trop éloignées pour le temps écoulé.'],
  ['Trois signaux qui s\'enchaînent', 'Connexion inhabituelle, nouveau facteur, règle de messagerie : compromission probable.'],
  ['Une alerte trop bavarde', 'On documente les cas normaux et on la règle ; on ne la coupe pas.'],
  ['Changer le mot de passe suffit-il ?', 'Non : sessions, jetons, facteurs, consentements et règles restent.'],
  ['Contenir un compte compromis', 'Désactiver, révoquer sessions et jetons, retirer facteurs, consentements et règles, changer le mot de passe.'],
  ['Après la contention', 'Comprendre ce qui a été fait, prévenir les destinataires, évaluer la notification, corriger la cause.'],
]);

const qz = quiz('quiz-i5', 'Quiz du module 5', 8, [
  q('q1', "Des échecs de connexion sur 300 comptes différents, depuis deux adresses, en une nuit. Que soupçonner ?", [
    ['Une pulvérisation de mots de passe', true], ['Une panne du fournisseur d\'identité', false], ['Des salariés qui ont oublié leur mot de passe', false], ['Une mise à jour en cours', false],
  ], "Peu d'essais par compte, beaucoup de comptes : la pulvérisation se voit globalement."),
  q('q2', "Qu'est-ce qu'une alerte « voyage impossible » ?", [
    ['Deux connexions du même compte depuis des lieux trop éloignés pour le temps écoulé', true], ['Un salarié en déplacement à l\'étranger', false], ['Une connexion depuis un avion', false], ['Un compte qui se connecte la nuit', false],
  ], "Elle peut avoir une explication normale (VPN, relais), qu'on vérifie."),
  qm('q3', "Quels événements doivent alerter sur un compte ? (plusieurs réponses)", [
    ["Un nouveau facteur d'authentification ajouté juste après une connexion inhabituelle", true], ['Une règle de messagerie qui déplace les e-mails contenant « virement »', true], ['Un consentement à une application inconnue qui lit la messagerie', true], ['Une connexion habituelle depuis le poste de bureau', false],
  ], "Chacun peut être une étape d'une compromission ; leur enchaînement est très parlant."),
  vf('q4', "Après une compromission, changer le mot de passe du compte suffit à couper l'accès de l'attaquant.", false, "Sessions, jetons de rafraîchissement, facteurs ajoutés, consentements et règles de messagerie survivent au changement de mot de passe."),
  q('q5', "Comment confirmer qu'une connexion suspecte n'est pas celle de la personne ?", [
    ['En la joignant par un autre canal que le compte suspect, par exemple au téléphone', true], ['En lui envoyant un e-mail sur le compte suspect', false], ['En attendant qu\'elle se plaigne', false], ['En regardant sa photo de profil', false],
  ], "Le compte suspect peut être entre les mains de l'attaquant, qui répondrait à sa place."),
  q('q6', "Quel geste vient en premier une fois la compromission confirmée ?", [
    ['Désactiver le compte et révoquer toutes ses sessions et ses jetons', true], ['Lire tous les e-mails du compte', false], ['Prévenir les clients', false], ['Supprimer le compte', false],
  ], "On coupe d'abord l'accès, puis on comprend et on prévient."),
  q('q7', "L'attaquant a envoyé un hameçonnage à quarante contacts depuis le compte compromis. Que faire ?", [
    ['Prévenir ces destinataires, de façon ciblée', true], ['Rien, ils sauront le reconnaître', false], ['Supprimer les e-mails envoyés et ne rien dire', false], ['Changer l\'adresse e-mail du salarié', false],
  ], "Un message venu d'une adresse de confiance trompe facilement : il faut les prévenir vite."),
  q('q8', "Une alerte se déclenche à chaque connexion par le VPN de l'entreprise, qui sort par un autre pays. Que faire ?", [
    ["Documenter ce cas normal dans le réglage de l'alerte, sans la couper", true], ["Couper l'alerte", false], ['Supprimer le VPN', false], ["Ignorer toutes les alertes de ce type", false],
  ], "Une alerte trop bavarde finit ignorée ; on la règle pour qu'elle reste utile."),
  vf('q9', "Une connexion d'un compte de secours doit toujours être expliquée.", true, "Ces comptes ne servent qu'en cas de panne : leur usage est exceptionnel et surveillé."),
  q('q10', "Pourquoi une compromission de compte peut-elle imposer une notification à la CNIL ?", [
    ['Parce que des données personnelles ont pu être lues ou copiées', true], ['Parce que tout incident se notifie à la CNIL', false], ['Parce que le mot de passe a changé', false], ['Ce n\'est jamais le cas', false],
  ], "On évalue avec le délégué à la protection des données s'il y a violation de données personnelles et quel est le risque pour les personnes."),
]);

export default {
  id: 'i5-surveiller-et-reagir',
  titre: 'Surveiller les identités et réagir',
  resume: "Les signaux qui révèlent un compte compromis (échecs en masse, voyage impossible, nouveau facteur, règle de messagerie, consentement, élévation, compte de secours, compte qui se réveille), et les gestes pour réagir : confirmer, couper tous les accès, comprendre, prévenir, corriger. Cas pratique : une alerte « voyage impossible ».",
  objectifs: [
    'Citer les signaux de compromission de compte et ce qu\'ils peuvent révéler',
    'Régler une alerte trop bavarde sans la couper',
    'Réagir à un compte compromis sans se limiter au changement de mot de passe',
    'Savoir quand prévenir les destinataires et évaluer une notification',
  ],
  activites: [signaux, reagir, signauxAssoc, gestes, alerte, suite, revision, qz],
};
