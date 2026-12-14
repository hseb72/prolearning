import { lecon, texte, encadre, approfondir, refs, q, qm, vf, quiz, fiches, ordre } from '../cyber-fondamentaux/h.mjs';

const cycle = lecon('la-securite-dans-le-cycle', 'La sécurité dans le cycle de développement', 13, [
  texte(`
Corriger une injection en revue de code prend dix minutes ; la corriger après un test d'intrusion prend une journée ; la corriger après une fuite de données coûte bien plus. Le **développement sécurisé** consiste à placer des contrôles à chaque étape, pour trouver les failles le plus tôt possible.

### Avant le code : exiger et modéliser

- **Des exigences** : on choisit un niveau de l'ASVS, et ses exigences entrent dans les critères d'acceptation des fonctions (« la route vérifie que le colis appartient au compte connecté »).
- **La [[modélisation des menaces]]** : pour chaque fonction importante, l'équipe se pose quatre questions simples, en une heure autour d'un schéma des flux de données :
  1. Sur quoi travaillons-nous ?
  2. Qu'est-ce qui peut mal tourner ?
  3. Que faisons-nous contre ?
  4. Avons-nous bien travaillé ?

Pour la deuxième question, la grille **STRIDE** aide à ne rien oublier : usurpation d'identité (*Spoofing*), altération (*Tampering*), répudiation, divulgation d'information, déni de service, élévation de privilèges (*Elevation of privilege*). C'est là qu'on trouve les failles de **conception**, celles qu'aucun outil ne voit : un changement d'adresse de livraison possible jusqu'à la dernière minute, sans confirmation, sur un colis de valeur.

### Pendant le code : relire et analyser

- **La revue de code** par un pair, avec quelques questions de sécurité : d'où vient cette donnée, où va-t-elle, qui a le droit ?
- **Le [[SAST]]** (*Static Application Security Testing*) analyse le code source sans l'exécuter, et signale les motifs dangereux : une concaténation dans une requête SQL, un \`exec\`, un \`innerHTML\` (Semgrep, CodeQL, SonarQube). Rapide, il trouve tôt ; il produit aussi des faux positifs, qu'il faut trier et marquer.
- **L'analyse des dépendances** (module 4) et **la détection des secrets** (formation « Cryptographie appliquée ») tournent à chaque modification.

### Sur l'application en marche : tester

- **Le [[DAST]]** (*Dynamic Application Security Testing*) attaque l'application déployée en préproduction, sans voir le code : il envoie des charges d'injection, vérifie les en-têtes, les cookies (ZAP, par exemple). Il trouve ce qui est réellement exploitable, mais tard, et ne voit pas le contrôle d'accès entre deux comptes.
- **Les tests de sécurité automatisés**, écrits par l'équipe : les tests à deux comptes, les charges d'injection sur chaque route. Ils empêchent qu'une faille corrigée revienne.
- **Le test d'intrusion**, par des spécialistes, avant une ouverture importante et ensuite à intervalles réguliers : il trouve ce que les outils ratent, les failles de logique et les enchaînements.

**Schéma : les contrôles dans le pipeline du portail.**

\`\`\`text

 POSTE DU DÉVELOPPEUR
 détection des secrets
      │ envoi
      ▼
 DEMANDE DE FUSION
 revue · SAST · dépendances
 · tests automatisés
      │ fusion
      ▼
 PRÉPRODUCTION
 DAST · test d'intrusion
 avant ouverture
      │ mise en production
      ▼
 PRODUCTION
 surveillance · journaux
 · signalements externes
\`\`\`

### Après la mise en production : écouter

Des chercheurs trouveront des failles. Un fichier **\`/.well-known/security.txt\`** indique à qui les signaler, et une **politique de divulgation** dit comment elles seront traitées (sans poursuites pour qui respecte les règles). Certaines entreprises vont plus loin avec un programme de primes aux bogues.`),
  encadre('cas', 'Chez Logivia', `
Léa ajoute au pipeline du portail une analyse Semgrep et une analyse des dépendances, bloquantes pour les alertes graves, et une analyse ZAP chaque nuit sur la préproduction. Les tests à deux comptes d'Hugo tournent à chaque demande de fusion. La prochaine fonction, le changement d'adresse en cours de livraison, passera d'abord par une heure de modélisation des menaces avec Nadia.`),
  encadre('a_retenir', 'À retenir', `
- Plus une faille est trouvée tôt, moins elle coûte.
- Avant : exigences de l'ASVS, modélisation des menaces (quatre questions, STRIDE).
- Pendant : revue de code, SAST, dépendances, secrets.
- Sur l'application : DAST, tests automatisés, test d'intrusion.
- Après : security.txt et politique de divulgation.`),
  refs('owasp-modelisation', 'owasp-asvs', 'zap', 'rfc9116'),
]);

const journaliser = lecon('journaliser-et-alerter', 'Journaliser, alerter, échouer proprement', 9, [
  texte(`
Deux catégories du Top 10 2025 concernent ce qui se passe **quand ça tourne mal** : les défaillances de journalisation et d'alerte (A09), et la mauvaise gestion des conditions exceptionnelles (A10).

### Ce que l'application doit journaliser

- Les **connexions** réussies et échouées, les déconnexions, les changements de mot de passe et d'adresse e-mail, l'activation ou la désactivation du second facteur.
- Les **refus d'accès** (403, 404 sur l'objet d'un autre) : un même compte qui en accumule des centaines énumère les identifiants.
- Les **erreurs de validation** en série, les jetons CSRF invalides.
- Les **actions sensibles** : changement d'adresse de livraison, changement de rôle, exports.

Pour chaque événement : quand, qui (compte, adresse IP), quoi, sur quel objet, avec quel résultat. Dans un format structuré (JSON), envoyé à un système central (la formation « Détection et supervision » y revient).

### Ce qu'il ne faut jamais journaliser

Mots de passe (y compris ceux saisis par erreur dans le champ identifiant), identifiants de session, jetons, clés, numéros de carte bancaire complets, et le moins possible de données personnelles. Un journal est lu par beaucoup de monde et conservé longtemps.

Et une donnée reçue **ne doit pas pouvoir fabriquer de fausses lignes** : un nom d'utilisateur qui contient un retour à la ligne suivi de « connexion réussie admin » trompe celui qui lit un journal en texte brut. Le format structuré règle le problème.

### Alerter

Un journal que personne ne lit ne sert qu'après coup. Quelques alertes simples font la différence : une rafale d'échecs de connexion, un compte qui lit des centaines de colis, un changement de rôle hors de l'outil d'administration.

### Échouer proprement

Une erreur inattendue (une base qui ne répond pas, une valeur absente, une exception non prévue) ne doit **jamais** :

- **ouvrir l'accès** : une vérification de droit qui lève une exception aboutit à un **refus**, pas à la suite du traitement ;
- **laisser un état à moitié fait** : un changement d'adresse et sa journalisation se font dans la même transaction ;
- **révéler** des détails : le message générique pour l'utilisateur, le détail dans les journaux.`),
  encadre('exemple', 'Une vérification qui échoue ouverte', `
\`\`\`js
let autorise = true;
try { autorise = await verifierDroit(compte, colis); } catch (err) { log.warn(err); }
if (autorise) modifierAdresse(colis, nouvelleAdresse);
\`\`\`

Si le service des droits ne répond pas, \`autorise\` reste à \`true\` : tout le monde peut modifier toutes les adresses pendant la panne. Il fallait partir de \`false\`.`),
  encadre('a_retenir', 'À retenir', `
- Journaliser connexions, refus d'accès, erreurs en série, actions sensibles ; en format structuré.
- Jamais de mots de passe, de jetons, de clés ; le moins possible de données personnelles.
- Quelques alertes simples sur les comportements anormaux.
- Une erreur aboutit à un refus, ne laisse pas d'état à moitié fait, ne révèle rien.`),
  refs('owasp-journalisation'),
]);

const pipeline = ordre('placer-les-controles', 'Remettre les contrôles dans l\'ordre du cycle', 3,
  "Une nouvelle fonction du portail, « changer l'adresse en cours de livraison », va de l'idée à la production. Remettez les contrôles de sécurité dans l'ordre où ils interviennent.", [
    "Modélisation des menaces de la fonction avec Nadia",
    'Détection des secrets sur le poste avant l\'envoi',
    'Revue de code, SAST et analyse des dépendances sur la demande de fusion',
    'Analyse DAST de la préproduction',
    'Surveillance des changements d\'adresse anormaux en production',
  ], "Du plus tôt au plus tard : chaque étape trouve ce que la précédente ne pouvait pas voir, et la modélisation des menaces trouve les failles de conception avant qu'une ligne soit écrite.");

const scenario = {
  id: 'logivia-avant-l-ouverture',
  type: 'scenario',
  titre: "Logivia : décider de l'ouverture du portail",
  dureeEstimeeMinutes: 6,
  contexte: "Le rapport du test d'intrusion est arrivé, deux semaines avant l'ouverture du portail aux destinataires. Léa, Nadia et Bertrand Muller, le directeur général, se réunissent pour décider. Vous animez la réunion.",
  debut: 'n1',
  noeuds: {
    n1: {
      texte: "Le rapport contient 2 failles critiques (l'IDOR sur les colis, déjà corrigé et vérifié, et l'assignation de masse, corrigée mais pas encore vérifiée par le testeur), 5 moyennes et 9 faibles. Bertrand demande : « On ouvre ou pas ? » Que proposez-vous ?",
      choix: [
        { texte: "Ouvrir à la date prévue si le testeur confirme la correction de l'assignation de masse ; les moyennes ont chacune un responsable et une date, les faibles entrent dans le carnet", points: 2, retour: "Une décision fondée sur le risque, avec une condition vérifiable. Les failles restantes sont suivies, pas oubliées.", suivant: 'n2' },
        { texte: "Repousser l'ouverture jusqu'à ce que les seize failles soient corrigées", points: 0, retour: "Les faibles ne justifient pas un report ; on n'atteint jamais zéro faille. La question est le risque résiduel, pas le nombre.", suivant: 'n2' },
        { texte: "Ouvrir à la date prévue, les corrections suivront", points: 0, retour: "Une faille critique non vérifiée sur une application ouverte à des milliers de destinataires : c'est accepter un risque que la direction ne connaît pas.", suivant: 'n2' },
      ],
    },
    n2: {
      texte: "Une faille moyenne ne pourra pas être corrigée avant six semaines : la liste des colis d'un compte révèle le nom du livreur. Comment la traiter ?",
      choix: [
        { texte: "La faire accepter formellement par le responsable du portail, avec une date de correction, et la noter dans le registre des risques", points: 2, retour: "Une acceptation du risque est une décision, écrite et datée, prise par celui qui en a l'autorité (formation « Gouvernance, risques et conformité »).", suivant: 'n3' },
        { texte: "Ne pas en parler, elle est moyenne", points: 0, retour: "Une faille connue et tue reste une faille, et devient une faute le jour où elle sert.", suivant: 'n3' },
        { texte: "Retirer le nom du livreur de la réponse dès cette semaine, et corriger le reste ensuite", points: 2, retour: "Un contournement simple qui supprime l'exposition : souvent la meilleure réponse quand la vraie correction prend du temps.", suivant: 'n3' },
      ],
    },
    n3: {
      texte: "Que retenez-vous pour la suite ?",
      choix: [
        { texte: "Ajouter au pipeline un test automatisé pour chaque faille du rapport, et refaire un test d'intrusion après les grandes évolutions", points: 2, retour: "Chaque faille trouvée devient un test : elle ne reviendra pas sans qu'on le sache.", suivant: 'fin' },
        { texte: "Refaire le même test d'intrusion chaque mois", points: 1, retour: "Coûteux, et un test d'intrusion ne remplace pas les contrôles automatiques à chaque modification.", suivant: 'fin' },
        { texte: "Rien : le test d'intrusion est passé", points: 0, retour: "Le test donne une photographie à une date ; l'application change chaque semaine.", suivant: 'fin' },
      ],
    },
  },
  paliers: [
    { minPoints: 6, etoiles: 3, message: "Excellent : une décision fondée sur le risque, des failles suivies, et des tests qui empêchent leur retour." },
    { minPoints: 3, etoiles: 2, message: 'Bonne base. Relisez la leçon sur le cycle de développement.' },
    { minPoints: 0, etoiles: 1, message: 'Relisez les leçons du module, puis rejouez.' },
  ],
};

const suite = lecon('et-maintenant', 'Et maintenant : la suite du cursus', 3, [
  texte(`
Vous savez maintenant regarder une application comme un attaquant, corriger les injections et le XSS, gérer sessions et cookies, vous protéger du CSRF, vérifier le contrôle d'accès avec deux comptes, vous méfier des adresses que le serveur va chercher, trier les alertes de dépendances, auditer une configuration, et placer les contrôles de sécurité tout au long du développement.

Deux formations du cursus prolongent celle-ci :

- **Sécurité du cloud et des conteneurs** : images, registres, secrets dans un cluster, et le service de métadonnées vu du côté du cloud ;
- **Détection et supervision** : que faire des journaux de l'application, et comment repérer une attaque en cours.

Logivia continue : le portail s'ouvre aux destinataires en janvier, avec un pipeline qui bloque les failles connues et des tests qui empêchent leur retour.`),
  encadre('a_retenir', 'Trois vérifications à faire cette semaine', `
1. Choisir une route de votre application qui prend un identifiant, et l'appeler avec un autre compte que le propriétaire de l'objet.
2. Chercher dans votre code les contournements de l'encodage (\`innerHTML\`, \`bypassSecurityTrust\`, \`{{{\`, \`|safe\`) et les justifier un par un.
3. Lancer une analyse des dépendances et trier les alertes selon l'exploitation et l'atteignabilité.`),
], { obligatoire: false });

const revision = fiches('fiches-w5', [
  ['Modélisation des menaces', 'Sur quoi travaillons-nous ? Qu\'est-ce qui peut mal tourner ? Que faisons-nous contre ? Avons-nous bien travaillé ?'],
  ['STRIDE', 'Usurpation, altération, répudiation, divulgation, déni de service, élévation de privilèges.'],
  ['SAST', 'Analyse du code source sans l\'exécuter : tôt, avec des faux positifs.'],
  ['DAST', "Attaque de l'application déployée, sans voir le code : réel, mais tard."],
  ['Test d\'intrusion', 'Des spécialistes ; trouve les failles de logique et les enchaînements.'],
  ['security.txt', 'Dit aux chercheurs à qui signaler une faille.'],
  ['À journaliser', 'Connexions, refus d\'accès, erreurs en série, actions sensibles.'],
  ['Échouer fermé', 'Une vérification qui échoue aboutit à un refus.'],
]);

const qz = quiz('quiz-w5', 'Quiz du module 5', 8, [
  q('q1', "Quel outil trouve les failles de conception qu'aucun analyseur ne voit ?", [
    ['La modélisation des menaces', true], ['Le SAST', false], ['Le DAST', false], ["L'analyse des dépendances", false],
  ], 'Elle se fait avant le code, autour d\'un schéma des flux.', ['owasp-modelisation']),
  q('q2', 'Quelle est la différence entre SAST et DAST ?', [
    ["Le SAST analyse le code sans l'exécuter ; le DAST attaque l'application en marche sans voir le code", true], ['Aucune, ce sont deux marques', false], ['Le SAST est manuel, le DAST automatique', false], ['Le DAST ne fonctionne qu\'en production', false],
  ], 'Ils se complètent : tôt avec des faux positifs, tard mais réel.'),
  vf('q3', "Un DAST détecte facilement qu'un utilisateur peut lire les colis d'un autre.", false, "Il ne connaît pas la notion de propriétaire : il faut des tests à deux comptes ou un test d'intrusion."),
  q('q4', 'À quoi sert le fichier /.well-known/security.txt ?', [
    ['À indiquer aux chercheurs à qui signaler une faille', true], ['À bloquer les robots', false], ['À lister les failles connues du site', false], ['À configurer HTTPS', false],
  ], 'Accompagné d\'une politique de divulgation.', ['rfc9116']),
  qm('q5', "Que faut-il journaliser ? (plusieurs réponses)", [
    ['Les échecs de connexion', true], ["Les refus d'accès", true], ["Les changements de rôle", true], ['Les mots de passe saisis', false],
  ], 'Jamais de mots de passe, de jetons ni de clés.', ['owasp-journalisation']),
  q('q6', "Pourquoi journaliser en format structuré (JSON) plutôt qu'en texte libre ?", [
    ["Une donnée reçue ne peut pas fabriquer de fausses lignes, et les journaux s'analysent automatiquement", true], ['Le JSON prend moins de place', false], ['Le texte libre est interdit par le RGPD', false], ['Il n\'y a aucune différence', false],
  ], 'Un retour à la ligne dans un nom ne crée plus une ligne trompeuse.'),
  q('q7', "Le service des droits ne répond pas. Que doit faire la route de changement d'adresse ?", [
    ['Refuser la modification', true], ['Accepter, pour ne pas gêner le client', false], ['Accepter et vérifier plus tard', false], ['Afficher la pile d\'appels', false],
  ], 'Échouer fermé : une vérification qui échoue aboutit à un refus.'),
  q('q8', "Le test d'intrusion trouve 16 failles, dont une critique corrigée mais non vérifiée. Que décider ?", [
    ['Ouvrir à condition que la correction soit vérifiée, et suivre les autres failles par gravité', true], ['Repousser jusqu\'à zéro faille', false], ['Ouvrir sans condition', false], ['Refaire le test avec un autre prestataire', false],
  ], "La question est le risque résiduel, pas le nombre de failles."),
  vf('q9', "Chaque faille trouvée en test d'intrusion devrait devenir un test automatisé.", true, "Elle ne reviendra pas sans qu'on le sache."),
  q('q10', "Que signifie le E de STRIDE ?", [
    ['Élévation de privilèges', true], ['Encodage', false], ['Exfiltration', false], ['Erreur', false],
  ], 'Spoofing, Tampering, Repudiation, Information disclosure, Denial of service, Elevation of privilege.'),
]);

export default {
  id: 'w5-developper-securise',
  titre: 'Développer de façon sécurisée',
  resume: "Placer les contrôles tout au long du cycle : exigences de l'ASVS et modélisation des menaces avant le code, revue, SAST et analyse des dépendances pendant, DAST, tests automatisés et test d'intrusion sur l'application, signalements après. Journaliser, alerter et échouer proprement. Décider de l'ouverture du portail, puis la suite du cursus.",
  objectifs: [
    'Mener une modélisation des menaces avec les quatre questions et STRIDE',
    'Placer SAST, DAST, analyse des dépendances et tests dans le pipeline',
    "Définir ce que l'application journalise, et ce qu'elle ne journalise jamais",
    "Décider d'une mise en production à partir d'un rapport de test d'intrusion",
  ],
  activites: [cycle, journaliser, pipeline, scenario, suite, revision, qz],
};
