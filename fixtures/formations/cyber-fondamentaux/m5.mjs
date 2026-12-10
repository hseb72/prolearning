import { lecon, texte, encadre, approfondir, refs, q, qm, vf, quiz, fiches, ordre } from './h.mjs';

const reconnaitre = lecon('reconnaitre-un-incident', 'Reconnaître un incident', 8, [
  texte(`
Un **événement** de sécurité, c'est quelque chose d'inhabituel : une alerte, un e-mail étrange, une connexion refusée. Un **[[incident]]** de sécurité, c'est un événement qui porte atteinte, ou risque de porter atteinte, à la disponibilité, à l'intégrité, à la confidentialité ou à la traçabilité d'un bien. La plupart des événements ne sont pas des incidents ; mais on ne le sait qu'après les avoir signalés et analysés.

### Les signaux qui doivent alerter

Sur votre poste ou dans vos outils :

- des fichiers **renommés** avec une extension inconnue, qui ne s'ouvrent plus, ou un fichier texte « LISEZ-MOI » qui réclame un paiement ;
- un antivirus **désactivé** sans votre intervention, une lenteur soudaine et inhabituelle ;
- une **demande de validation** de connexion que vous n'avez pas déclenchée ;
- des **e-mails envoyés** depuis votre compte que vous n'avez pas écrits, des règles de transfert que vous n'avez pas créées ;
- votre compte **bloqué** ou votre mot de passe refusé alors que vous ne l'avez pas changé.

Autour de vous :

- un appel d'un « technicien » qui vous demande un code ou d'installer un outil ;
- un collègue qui reçoit un message de votre part que vous n'avez pas envoyé ;
- un client qui signale un e-mail frauduleux au nom de l'entreprise.

### Votre propre erreur est aussi un signal

Avoir cliqué sur un lien piégé, envoyé un fichier au mauvais destinataire, perdu un portable ou une clé USB : ce sont des incidents. Les signaler **tout de suite** est le geste le plus utile que vous puissiez faire.`),
  encadre('cas', 'Chez Logivia : un signalement qui a fait gagner une semaine', `
Un lundi matin, Léa Fontaine remarque qu'une règle de sa messagerie transfère automatiquement vers une adresse externe tous les e-mails contenant « facture ». Elle ne l'a pas créée. Elle prévient immédiatement le support.

L'analyse montre que son mot de passe avait été saisi sur une fausse page dix jours plus tôt, sans qu'elle s'en rende compte. La double authentification avait bloqué l'accès au VPN, mais l'attaquant avait pu se connecter à la messagerie depuis un appareil déjà autorisé. Grâce au signalement, le compte est sécurisé en une heure et les clients concernés sont prévenus avant qu'un faux RIB ne leur soit envoyé.`),
  encadre('attention', 'Signaler sans craindre le reproche', `
Un signalement « pour rien » ne coûte que quelques minutes à l'équipe qui l'analyse. Un incident non signalé peut coûter des semaines d'arrêt. Une bonne culture de sécurité **remercie** ceux qui signalent, y compris leurs propres erreurs, et cherche des causes plutôt que des coupables.`),
  encadre('a_retenir', 'À retenir', `
- Un incident porte atteinte, ou risque de porter atteinte, à la disponibilité, l'intégrité, la confidentialité ou la traçabilité.
- Signaux : fichiers renommés ou illisibles, note de rançon, validations non sollicitées, e-mails ou règles inconnus, compte bloqué.
- Vos propres erreurs (clic, envoi, perte) sont des incidents à signaler **tout de suite**.
- Dans le doute, on signale.`),
]);

const gestes = lecon('premiers-gestes', 'Les premiers gestes, et ceux à éviter', 10, [
  texte(`
Ce que vous faites dans les premières minutes compte beaucoup. Voici les gestes recommandés pour un salarié qui constate un incident sur son poste. **Les consignes de votre organisation priment** : renseignez-vous dès aujourd'hui sur le numéro ou l'adresse à utiliser.

### Les bons gestes

1. **Isoler** l'appareil du réseau : débrancher le câble réseau, désactiver le Wi-Fi. On coupe ainsi l'accès de l'attaquant et la propagation.
2. **Ne pas éteindre** l'appareil, sauf consigne contraire : sa mémoire contient des traces utiles à l'analyse, qui disparaissent à l'extinction.
3. **Alerter** le support ou l'équipe sécurité par le canal prévu. Si la messagerie peut être compromise, **téléphonez**.
4. **Noter** ce que vous avez vu, avec l'heure : messages affichés, actions faites, personnes prévenues. Une photo de l'écran avec votre téléphone est utile.
5. **Ne plus toucher à rien** et suivre les instructions de l'équipe qui prend le relais.

### Les gestes à éviter

- Tenter de « nettoyer » soi-même, supprimer des fichiers ou lancer des outils trouvés en ligne : on efface des traces et on peut aggraver la situation.
- **Payer** une rançon ou répondre aux attaquants : c'est la décision de la direction, et les autorités recommandent de ne pas payer.
- En parler à l'extérieur (réseaux sociaux, clients, presse) : la communication de crise est organisée par la direction.
- Rebrancher l'appareil « pour voir si ça remarche ».`),
  encadre('definition', 'Pourquoi isoler, mais ne pas éteindre', `
Débrancher le réseau arrête la communication avec l'attaquant et protège les autres machines. Garder l'appareil allumé préserve la **mémoire vive**, qui contient des informations précieuses pour l'enquête : programmes en cours, connexions actives, parfois même des clés de chiffrement. Éteindre fait tout disparaître. Votre équipe sécurité peut toutefois demander d'éteindre dans certains cas : suivez ses consignes.`),
  texte(`
### Ce que fait ensuite l'organisation

**Schéma : les grandes étapes de la réponse à un incident.**

\`\`\`text

 Signalement
     │
     ▼
 Qualification
 (est-ce grave ? quelle
  étendue ?)
     │
     ▼
 Endiguement
 (isoler, couper les accès)
     │
     ▼
 Éradication
 (retirer l'attaquant,
  fermer la porte)
     │
     ▼
 Reprise
 (restaurer depuis des
  sauvegardes saines)
     │
     ▼
 Retour d'expérience
\`\`\`

En parallèle, la direction :

- réunit une **cellule de crise** et tient un **journal** de toutes les décisions ;
- **préserve les preuves** et **dépose plainte** (condition de l'assurance cyber, module 4) ;
- fait les **notifications** obligatoires : la CNIL dans les 72 heures si des données personnelles sont touchées, l'autorité NIS 2 si l'organisation y est soumise ;
- se fait **aider** : son prestataire de réponse à incident, l'ANSSI et son CERT-FR pour les organisations qui relèvent de son périmètre, Cybermalveillance.gouv.fr pour les autres (le dispositif **17Cyber** oriente les victimes vers une assistance) ;
- organise la **communication** vers les salariés, les clients et les partenaires.`),
  encadre('a_retenir', 'À retenir', `
- **Isoler** du réseau, **ne pas éteindre** (sauf consigne), **alerter** par téléphone si besoin, **noter**.
- Ne pas nettoyer soi-même, ne pas payer, ne pas communiquer à l'extérieur.
- L'organisation qualifie, endigue, éradique, reprend, puis tire les leçons.
- Les délais légaux courent : plainte et notifications.`),
  approfondir('Se préparer avant la crise', `
Les guides de l'ANSSI sur la gestion de crise d'origine cyber insistent sur la **préparation** : un annuaire de crise imprimé (contacts internes, prestataires, assureur, autorités), des moyens de communication de secours qui ne dépendent pas du système d'information attaqué, des procédures de fonctionnement en mode dégradé pour les activités essentielles (à Logivia : préparer les expéditions sur papier), et des **exercices** réguliers. Une crise se gère d'autant mieux qu'on l'a répétée.

Cybermalveillance.gouv.fr propose, pour les petites structures, des fiches réflexes par type d'incident (rançongiciel, piratage de messagerie, fraude au président…) et met en relation avec des prestataires de proximité.`, ['anssi-crise', 'cybermalveillance', '17cyber']),
  refs('cybermalveillance', '17cyber'),
]);

const ordreGestes = ordre('ordre-premiers-gestes', 'Les premiers gestes, dans l\'ordre', 3,
  "Karim découvre une note de rançon sur un terminal de l'entrepôt. Remettez ses gestes dans l'ordre.", [
    "Débrancher le câble réseau et couper le Wi-Fi du terminal, sans l'éteindre",
    'Appeler le numéro d\'urgence du support informatique',
    "Photographier l'écran et noter l'heure et ce qu'il a vu",
    "Prévenir son équipe de ne plus utiliser les autres terminaux en attendant les consignes",
    "Suivre les instructions de l'équipe qui prend le relais",
  ], "On coupe d'abord la propagation (isoler), on alerte immédiatement, on garde la trace de ce qu'on a vu, on protège l'équipe, puis on laisse les spécialistes conduire la suite. Éteindre, nettoyer ou payer ne font pas partie des gestes du premier témoin.");

const vendredi = {
  id: 'logivia-vendredi-soir',
  type: 'scenario',
  titre: 'Logivia : un vendredi soir à 19 h',
  dureeEstimeeMinutes: 7,
  contexte: "Vendredi, 19 h. Karim Haddad, chef d'équipe à l'entrepôt de Mâcon, termine sa journée. Vous êtes à sa place. Un préparateur l'appelle : « Mon terminal affiche un message bizarre, tous les fichiers ont une extension `.lkx` et il y a un texte qui demande des bitcoins. » Logivia a une procédure de gestion d'incident depuis deux mois ; le numéro d'urgence du support est affiché dans le local.",
  debut: 'n1',
  noeuds: {
    n1: {
      texte: "Vous arrivez devant le terminal. La note de rançon est affichée. Que faites-vous en premier ?",
      choix: [
        { texte: "Je débranche le câble réseau et coupe le Wi-Fi du terminal, sans l'éteindre", points: 2, retour: "C'est le bon premier geste : vous coupez la propagation et la communication avec l'attaquant, en préservant les traces en mémoire.", suivant: 'n2' },
        { texte: "J'éteins le terminal pour arrêter le chiffrement", points: 1, retour: "L'intention est bonne (arrêter les dégâts), mais l'extinction efface les traces en mémoire. Isoler du réseau arrête la propagation tout en préservant les preuves, sauf consigne contraire de l'équipe sécurité.", suivant: 'n2' },
        { texte: "Je redémarre le terminal pour voir si le message disparaît", points: 0, retour: "Le redémarrage efface les traces en mémoire et ne déchiffre rien. Pire : le terminal reste connecté au réseau pendant ce temps.", suivant: 'n2' },
      ],
    },
    n2: {
      texte: "Le terminal est isolé. Qui prévenez-vous, et comment ?",
      choix: [
        { texte: "J'envoie un e-mail au support, il le lira lundi", points: 0, retour: "Un rançongiciel ne s'arrête pas le week-end : c'est même souvent le moment choisi par les attaquants. Et la messagerie peut être compromise. Il faut téléphoner au numéro d'urgence.", suivant: 'n3' },
        { texte: "J'appelle le numéro d'urgence du support affiché dans le local, et je décris ce que j'ai vu", points: 2, retour: "Oui. Le canal prévu, par téléphone, tout de suite. Julien Roche, d'astreinte, déclenche la procédure et prévient Nadia Benali.", suivant: 'n3' },
        { texte: "Je publie un message dans le groupe de discussion de l'entrepôt pour savoir si d'autres ont le problème", points: 1, retour: "Vérifier l'étendue est utile, mais ce n'est pas le premier appel : le support doit être alerté immédiatement. Et un groupe de discussion peut inclure des personnes extérieures.", suivant: 'n3' },
      ],
    },
    n3: {
      texte: "Julien vous demande d'empêcher les préparateurs d'utiliser les autres terminaux en attendant. Un préparateur s'agace : « Il faut finir les expéditions de ce soir ! »",
      choix: [
        { texte: "Je laisse continuer : les expéditions d'abord", points: 0, retour: "Si le rançongiciel se propage, ce ne sont pas les expéditions de ce soir mais celles des trois prochaines semaines qui seront bloquées. Les consignes de l'équipe qui gère l'incident priment.", suivant: 'n4' },
        { texte: "J'applique la consigne et je bascule sur la procédure papier prévue pour les expéditions urgentes", points: 2, retour: "C'est le fonctionnement en mode dégradé prévu par la procédure : l'activité essentielle continue, sans risquer d'étendre l'incident.", suivant: 'n4' },
      ],
    },
    n4: {
      texte: "Le préparateur vous dit : « Sur la note, il y a une adresse pour discuter. On pourrait leur écrire pour savoir combien ils veulent, non ? »",
      choix: [
        { texte: "Non : on ne contacte pas les attaquants. C'est à la direction de décider de la suite, avec les spécialistes et les autorités", points: 2, retour: "Exactement. Tout contact avec les attaquants relève de la cellule de crise. Les autorités recommandent de ne pas payer : rien ne garantit la restitution des données, et le paiement finance de nouvelles attaques.", suivant: 'n5' },
        { texte: "Pourquoi pas, une simple question n'engage à rien", points: 0, retour: "Un contact confirme aux attaquants qu'ils ont touché une cible réactive et peut compliquer la gestion de crise. C'est une décision de la direction.", suivant: 'n5' },
      ],
    },
    n5: {
      texte: "Avant de partir, que faites-vous ?",
      choix: [
        { texte: "Je note par écrit l'heure, ce que j'ai vu, ce que j'ai fait et qui j'ai prévenu, et je joins la photo de l'écran", points: 2, retour: "Ces notes alimentent le journal de crise et l'enquête. Les détails s'oublient vite, surtout sous stress.", suivant: 'fin' },
        { texte: "Rien de plus, le support a tout ce qu'il faut", points: 0, retour: "Vos constats de première main sont précieux : heure exacte, message affiché, actions faites. Notez-les tant qu'ils sont frais.", suivant: 'fin' },
        { texte: "Je supprime la note de rançon pour que l'équipe de lundi ne panique pas", points: 0, retour: "La note est une preuve et contient des informations utiles à l'enquête (identification du groupe, moyens de contact). On ne touche à rien.", suivant: 'fin' },
      ],
    },
  },
  paliers: [
    { minPoints: 9, etoiles: 3, message: "Excellent : vous avez appliqué les premiers gestes sans faute, en protégeant l'activité et l'enquête." },
    { minPoints: 5, etoiles: 2, message: "Bonne réaction. Relisez les retours sur les points manqués : isoler sans éteindre, alerter par téléphone, ne rien effacer." },
    { minPoints: 0, etoiles: 1, message: "Relisez la leçon « Les premiers gestes, et ceux à éviter », puis rejouez." },
  ],
};

const suite = lecon('et-maintenant', 'Et maintenant : la suite du cursus', 3, [
  texte(`
Vous avez maintenant le vocabulaire et les réflexes communs à tout le cursus Cybersécurité :

- **ce qu'on protège** et selon quels critères (module 1) ;
- **comment on est attaqué** (module 2) ;
- **les gestes de base** qui arrêtent la plupart des attaques (module 3) ;
- **comment décider** quoi protéger en priorité (module 4) ;
- **comment réagir** quand quelque chose arrive (module 5).

### Les formations suivantes

Les quatre formations de l'étape suivante du cursus s'appuient directement sur celle-ci, et peuvent se suivre dans l'ordre de votre choix :

- **Réseaux et protocoles, vus par la sécurité** : ce qui circule, ce qu'on peut y voir, comment cloisonner ;
- **Durcir les systèmes (Linux, Windows)** : comptes, services, mises à jour, journaux ;
- **Identités et accès** : authentification forte, authentification unique, moindre privilège en pratique ;
- **Gouvernance, risques et conformité** : EBIOS RM, ISO 27001, NIS 2 et RGPD appliqués.

Logivia vous y accompagnera : Nadia, Julien, Léa et les autres ont encore du travail.`),
  encadre('a_retenir', 'Trois gestes à faire cette semaine', `
1. Activer la **double authentification** sur vos comptes professionnels et personnels importants (messagerie, banque).
2. Installer ou adopter le **gestionnaire de mots de passe** autorisé, et remplacer les mots de passe réutilisés.
3. Repérer le **numéro ou l'adresse** pour signaler un incident dans votre organisation, et l'enregistrer dans votre téléphone.`),
], { obligatoire: false });

const revision = fiches('fiches-c5', [
  ['Événement ou incident ?', "L'**incident** porte atteinte (ou risque de porter atteinte) à la D, l'I, la C ou la T. On ne le sait qu'après avoir **signalé** l'événement."],
  ['Les signaux d\'un rançongiciel', 'Fichiers renommés avec une extension inconnue, fichiers illisibles, note demandant un paiement.'],
  ['Premier geste devant une note de rançon', '**Isoler** du réseau (câble, Wi-Fi), **sans éteindre**.'],
  ['Pourquoi ne pas éteindre ?', 'La **mémoire vive** contient des traces utiles à l\'enquête, perdues à l\'extinction.'],
  ['Alerter comment ?', 'Par le canal prévu ; **par téléphone** si la messagerie peut être compromise.'],
  ['Payer la rançon ?', 'Décision de la direction ; les autorités recommandent de **ne pas payer**.'],
  ['Les étapes de la réponse', 'Qualification, endiguement, éradication, reprise, retour d\'expérience.'],
  ['Qui peut aider une petite structure ?', '**Cybermalveillance.gouv.fr** et le dispositif **17Cyber**.'],
]);

const qz = quiz('quiz-c5', 'Quiz du module 5', 8, [
  q('q1', "Une règle de votre messagerie transfère vos e-mails vers une adresse externe ; vous ne l'avez pas créée. Que faites-vous ?", [
    ['Je préviens immédiatement le support ou l\'équipe sécurité', true], ['Je supprime la règle et je n\'en parle pas', false], ["J'attends de voir si d'autres anomalies apparaissent", false], ['Je change de messagerie', false],
  ], "C'est un signe classique de compromission de compte. La supprimer soi-même efface une trace et laisse l'attaquant en place : il faut sécuriser le compte et chercher l'origine."),
  q('q2', "Quel est le premier geste devant une note de rançon sur votre poste ?", [
    ["Isoler le poste du réseau (câble, Wi-Fi) sans l'éteindre", true], ['Éteindre le poste', false], ['Redémarrer pour voir si le message disparaît', false], ["Chercher sur Internet un outil de déchiffrement", false],
  ], "Isoler arrête la propagation et la communication avec l'attaquant ; laisser allumé préserve les traces en mémoire."),
  vf('q3', "Avoir cliqué sur un lien piégé est une faute à garder pour soi, pour éviter d'être sanctionné.", false, "C'est un incident à signaler tout de suite. Le signalement rapide permet de couper l'accès de l'attaquant ; une bonne culture de sécurité le remercie."),
  q('q4', "La messagerie de l'entreprise est peut-être compromise. Comment alerter le support ?", [
    ['Par téléphone, au numéro prévu', true], ['Par e-mail, avec accusé de réception', false], ['Par un message sur un réseau social', false], ["Par un post-it sur l'écran", false],
  ], "Si l'attaquant contrôle la messagerie, il peut lire, voire intercepter, l'alerte. On utilise un autre canal."),
  qm('q5', "Lesquels de ces gestes faut-il éviter lors d'un incident ? (plusieurs réponses)", [
    ['Supprimer les fichiers suspects pour nettoyer', true], ['Répondre aux attaquants pour négocier', true], ['Publier un message sur les réseaux sociaux pour prévenir les clients', true], ["Noter l'heure et ce qu'on a vu", false],
  ], "Nettoyer efface des preuves, négocier et communiquer à l'extérieur relèvent de la cellule de crise. Noter ses constats, en revanche, est très utile."),
  q('q6', "Dans quel ordre se déroule la réponse à un incident ?", [
    ['Qualification, endiguement, éradication, reprise, retour d\'expérience', true], ['Reprise, qualification, éradication, endiguement', false], ['Éradication, signalement, reprise', false], ['Retour d\'expérience, qualification, reprise', false],
  ], "On comprend d'abord, on limite les dégâts, on retire l'attaquant, on redémarre depuis des sauvegardes saines, puis on tire les leçons."),
  q('q7', "Un incident touche les adresses des destinataires de colis. Quelle obligation s'applique en plus de la gestion technique ?", [
    ['Notifier la CNIL dans les 72 heures si la violation présente un risque pour les personnes', true], ['Aucune, si les données sont récupérées', false], ['Prévenir uniquement le service juridique dans le mois', false], ['Publier un communiqué de presse sous 24 heures', false],
  ], "Une violation de données personnelles se notifie à la CNIL dans les 72 heures (RGPD, article 33), et aux personnes si le risque est élevé."),
  q('q8', "Pourquoi les autorités recommandent-elles de ne pas payer de rançon ?", [
    ["Rien ne garantit la restitution des données, et le paiement finance de nouvelles attaques", true], ['Parce que c\'est toujours illégal', false], ['Parce que les assurances remboursent automatiquement', false], ['Parce que les données sont de toute façon publiées', false],
  ], "Payer ne garantit ni le déchiffrement ni la non-publication des données volées, et encourage le modèle économique des attaquants. La décision appartient à la direction, conseillée par les spécialistes."),
  q('q9', "Vers qui une petite entreprise victime d'une cyberattaque peut-elle se tourner pour être orientée ?", [
    ['Cybermalveillance.gouv.fr et le dispositif 17Cyber', true], ['Uniquement son fournisseur d\'accès à Internet', false], ['Les attaquants eux-mêmes', false], ['Personne : elle doit se débrouiller seule', false],
  ], "Cybermalveillance.gouv.fr met en relation avec des prestataires et propose des fiches réflexes ; 17Cyber oriente les victimes vers l'assistance adaptée.", ['17cyber']),
  q('q10', "Que permet un fonctionnement « en mode dégradé » prévu à l'avance ?", [
    ["Continuer les activités essentielles sans le système attaqué, par exemple sur papier", true], ['Laisser le système attaqué tourner au ralenti', false], ['Reporter toutes les décisions à la fin de la crise', false], ['Éviter de prévenir la direction', false],
  ], "Une procédure de secours préparée et répétée permet de maintenir l'activité vitale pendant que les équipes traitent l'incident."),
]);

export default {
  id: 'c5-reagir',
  titre: 'Signaler et réagir à un incident',
  resume: "Le jour où quelque chose arrive : reconnaître les signaux d'un incident, appliquer les premiers gestes (isoler, ne pas éteindre, alerter, noter), éviter ceux qui aggravent la situation, et comprendre ce que fait ensuite l'organisation. Mise en situation : un vendredi soir à l'entrepôt de Logivia.",
  objectifs: [
    "Distinguer un événement d'un incident et reconnaître les signaux d'alerte",
    'Appliquer les premiers gestes devant un incident, et éviter ceux qui aggravent la situation',
    "Expliquer pourquoi signaler ses propres erreurs, et vite",
    'Décrire les étapes de la réponse à un incident et les obligations de notification',
    'Savoir vers qui se tourner pour être aidé',
  ],
  activites: [reconnaitre, gestes, ordreGestes, vendredi, suite, revision, qz],
};
