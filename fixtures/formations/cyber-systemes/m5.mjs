import { lecon, texte, encadre, approfondir, refs, q, qm, vf, quiz, fiches, ordre } from '../cyber-fondamentaux/h.mjs';

const ecrite = lecon('configuration-ecrite', 'Une configuration écrite, appliquée et contrôlée', 10, [
  texte(`
Trois mois après le début du chantier, Hugo fait un constat décourageant : sur les dix serveurs durcis à la main en septembre, trois ont déjà « bougé ». Un \`PasswordAuthentication yes\` remis pour dépanner un prestataire, un service réactivé, un dossier redevenu ouvert à tous. C'est la **[[dérive de configuration]]** : sans contrôle, un système revient lentement vers ses réglages les plus permissifs.

### Écrire la configuration

La réponse est d'**écrire** la configuration attendue dans des fichiers, et de la faire **appliquer par un outil** :

- pour **Windows** dans un domaine, les **stratégies de groupe** (GPO), ou un outil de gestion des postes (comme Intune) pour les postes gérés depuis le cloud ;
- pour **Linux**, un outil de gestion de configuration comme **Ansible**, Puppet ou Salt.

Exemple de tâche Ansible écrite par Hugo pour tous les serveurs Linux de Logivia :

\`\`\`yaml
- name: Durcir le serveur SSH
  ansible.builtin.copy:
    dest: /etc/ssh/sshd_config.d/00-logivia.conf
    content: |
      PermitRootLogin no
      PasswordAuthentication no
      AllowGroups ssh-admins
    mode: "0644"
  notify: Recharger SSH
\`\`\`

Le fichier s'appelle \`00-logivia.conf\` pour être lu **en premier** : avec SSH, la première valeur lue l'emporte (module 3).

Ces fichiers sont rangés dans un **dépôt Git**, modifiés par des demandes de fusion relues par un collègue, et appliqués régulièrement : un réglage modifié à la main est **remis en place** à l'application suivante, et la différence apparaît dans le rapport.

### Partir d'une image de référence

Plutôt que d'installer chaque serveur puis de le durcir, on prépare une **[[image de référence]]** : un système déjà installé au minimum, durci, à jour, à partir duquel on crée chaque nouvelle machine. Elle est reconstruite régulièrement, avec les derniers correctifs.

### Contrôler la conformité

Des outils comparent une machine à un référentiel et produisent un rapport mesure par mesure :

- **OpenSCAP**, avec les profils du projet ComplianceAsCode, qui comprennent des profils pour les niveaux de l'ANSSI (BP-028) et pour les CIS Benchmarks ;
- pour Windows, l'outil de comparaison de stratégies du *Security Compliance Toolkit* de Microsoft, ou les rapports de l'outil de gestion des postes.

Le contrôle tourne **régulièrement**, pas seulement le jour de l'installation.`),
  encadre('a_retenir', 'À retenir', `
- Sans contrôle, la configuration dérive vers le permissif.
- Configuration écrite (GPO, Ansible…), rangée dans Git, relue, appliquée régulièrement.
- Image de référence durcie pour les nouvelles machines.
- Contrôle de conformité automatique et régulier (OpenSCAP, outils Microsoft).`),
  approfondir('Les profils ANSSI dans ComplianceAsCode', `
Le projet libre **ComplianceAsCode** (anciennement *SCAP Security Guide*) traduit des référentiels de durcissement en règles vérifiables automatiquement, et souvent en corrections prêtes à appliquer (scripts ou tâches Ansible). Il propose, pour plusieurs distributions, des profils qui suivent les niveaux des recommandations de l'ANSSI pour GNU/Linux (minimal, intermédiaire, renforcé, élevé).

L'outil **OpenSCAP** évalue une machine à partir de ces profils et produit un rapport HTML lisible, mesure par mesure, avec la justification de chacune. Lancé régulièrement, il mesure la dérive ; lancé sur une image de référence avant sa publication, il en garantit la conformité.`, ['complianceascode', 'anssi-linux', 'ms-baselines']),
]);

const difficiles = lecon('cas-difficiles-et-suivi', 'Les cas difficiles, et le suivi dans la durée', 9, [
  texte(`
### Ce qu'on ne peut pas durcir

Il reste toujours des machines qu'on ne peut ni mettre à jour ni durcir comme les autres : un poste qui pilote une machine industrielle, un logiciel métier qui n'existe que sur un ancien système, un équipement dont le fabricant interdit toute modification. On ne les ignore pas, on les **entoure** :

- **isoler** : une zone réseau à part, un seul flux autorisé vers ce qui est strictement nécessaire, ni Internet, ni messagerie ;
- **réduire l'usage** : un compte dédié, sans droits d'administrateur, et personne ne navigue ni ne lit ses e-mails depuis cette machine ;
- **verrouiller l'exécution** : une liste d'autorisation qui n'accepte que le logiciel métier ;
- **surveiller** : journaux centralisés, alerte sur toute connexion inhabituelle ;
- **fixer une date de sortie** : l'écart est documenté (module 1), avec un plan de remplacement et une échéance.

### Suivre l'effort

Nadia présente chaque trimestre à la direction quelques **indicateurs**, toujours les mêmes, pour voir la tendance :

| Indicateur | Ce qu'il montre |
|---|---|
| Part des machines conformes au référentiel | L'état du durcissement et la dérive |
| Délai moyen d'installation des correctifs critiques | La réactivité |
| Machines en fin de support | Le risque qui reste ouvert |
| Écarts ouverts, et écarts échus | La discipline sur les exceptions |
| Machines absentes de l'inventaire ou des rapports | Les angles morts |

Le dernier est souvent le plus parlant : une machine qui n'apparaît dans aucun rapport n'est ni durcie, ni mise à jour, ni surveillée.`),
  encadre('a_retenir', 'À retenir', `
- Ce qu'on ne peut pas durcir, on l'isole, on en réduit l'usage, on verrouille l'exécution, on le surveille, et on fixe une date de sortie.
- Quelques indicateurs stables, présentés régulièrement : conformité, délai des correctifs, fin de support, écarts, angles morts.`),
  refs('anssi-hygiene'),
]);

const cycle = ordre('cycle-de-durcissement', 'Le cycle du durcissement', 3,
  "Remettez dans l'ordre les étapes d'un chantier de durcissement, tel que Logivia l'a mené.", [
    'Inventorier les machines, leur rôle, leur version et leur responsable',
    'Choisir un référentiel et le niveau visé pour chaque catégorie de machines',
    'Écrire la configuration dans des fichiers (stratégies de groupe, Ansible)',
    'Appliquer sur un groupe pilote, en mode audit quand c\'est possible',
    'Déployer sur le parc et documenter les écarts',
    'Contrôler la conformité régulièrement et corriger la dérive',
  ], "Le cycle ne s'arrête pas : chaque nouvelle version du référentiel ou du système relance les dernières étapes, et chaque contrôle peut révéler de nouvelles machines à inventorier.");

const imprimante = {
  id: 'logivia-poste-imprimante',
  type: 'scenario',
  titre: "Logivia : le poste de l'imprimante d'étiquettes",
  dureeEstimeeMinutes: 6,
  contexte: "À l'entrepôt de Mâcon, un vieux poste Windows 10, qui ne reçoit plus de correctifs, pilote l'imprimante d'étiquettes des colis. Son pilote exige SMB version 1. Le fabricant ne propose un nouveau pilote qu'avec une nouvelle imprimante, et le budget ne sera disponible que dans quatre mois. Karim Haddad, le chef d'équipe, en a besoin chaque jour. Vous aidez Nadia et Julien à décider.",
  debut: 'n1',
  noeuds: {
    n1: {
      texte: "Karim : « Il marche très bien, ce poste. Pourquoi y toucher ? » Que proposez-vous ?",
      choix: [
        { texte: "Le laisser tel quel : il marche, et l'entrepôt ne peut pas s'arrêter", points: 0, retour: "Un poste sans correctifs, avec SMB v1, sur le réseau de l'entrepôt : c'est exactement le point d'entrée d'un rançongiciel comme WannaCry. « Il marche » ne dit rien de sa sécurité.", suivant: 'n2' },
        { texte: "Le débrancher aujourd'hui et commander une imprimante en urgence, hors budget", points: 1, retour: "La direction est juste, mais l'entrepôt ne peut pas cesser d'étiqueter les colis, et la commande prendra des semaines. Il faut une solution pour la période d'attente.", suivant: 'n2' },
        { texte: "Le garder le temps du remplacement, en l'entourant de mesures compensatoires, avec un écart documenté et une date de sortie", points: 2, retour: "C'est la démarche des cas difficiles : on accepte un risque connu, réduit, limité dans le temps et validé, plutôt qu'un risque ignoré ou un arrêt de l'activité.", suivant: 'n2' },
      ],
    },
    n2: {
      texte: "Quelles mesures compensatoires retenez-vous pour les quatre mois d'attente ?",
      choix: [
        { texte: "Un antivirus à jour : il suffit", points: 0, retour: "L'antivirus aide, mais ne corrige aucune faille du système ni de SMB v1. Il faut réduire ce que le poste peut joindre et ce qui peut le joindre.", suivant: 'n3' },
        { texte: "Une zone réseau dédiée avec un seul flux vers le logiciel d'entrepôt, ni Internet ni messagerie, un compte local sans droits d'administrateur, une liste d'autorisation, et des journaux centralisés", points: 2, retour: "Le poste ne peut presque plus être atteint, ne peut presque rien joindre, n'exécute que le logiciel prévu, et toute anomalie se voit. Le risque résiduel est faible et connu.", suivant: 'n3' },
        { texte: "Le sortir du réseau et transférer les fichiers d'étiquettes par clé USB", points: 1, retour: "Le poste n'est plus joignable par le réseau, mais les clés USB qui passent d'un poste à l'autre deviennent un nouveau chemin d'infection, et la manipulation ralentit l'entrepôt.", suivant: 'n3' },
      ],
    },
    n3: {
      texte: "Six mois plus tard, l'écart arrive à échéance. L'imprimante n'est toujours pas remplacée : le budget a été reporté. Que faites-vous ?",
      choix: [
        { texte: "Prolonger l'écart de six mois, sans en parler", points: 0, retour: "Un écart prolongé en silence devient permanent. C'est ainsi que naissent les systèmes oubliés que l'on retrouve, des années plus tard, au cœur d'un incident.", suivant: 'fin' },
        { texte: "Présenter le risque à la direction, avec le coût du remplacement et l'état des mesures compensatoires, et faire acter une nouvelle date ou le budget", points: 2, retour: "Le risque appartient à la direction, qui seule peut arbitrer le budget. Une décision écrite, avec une nouvelle date, garde l'écart sous contrôle.", suivant: 'fin' },
        { texte: "Débrancher le poste sans prévenir, pour forcer la décision", points: 0, retour: "Arrêter l'étiquetage des colis sans décision de la direction, c'est provoquer soi-même l'incident de disponibilité qu'on voulait éviter.", suivant: 'fin' },
      ],
    },
  },
  paliers: [
    { minPoints: 6, etoiles: 3, message: "Excellent : le risque est réduit, connu, daté et porté par la bonne personne." },
    { minPoints: 3, etoiles: 2, message: "Bonne base. Relisez la leçon sur les cas difficiles et la gestion des écarts." },
    { minPoints: 0, etoiles: 1, message: "Relisez la leçon « Les cas difficiles, et le suivi dans la durée », puis rejouez." },
  ],
};

const suite = lecon('et-maintenant', 'Et maintenant : la suite du cursus', 3, [
  texte(`
Vous savez maintenant réduire la surface d'attaque d'un système, limiter ses comptes et ses droits, désactiver ce qui ne sert pas, durcir l'administration à distance, gérer les correctifs, journaliser ce qui compte, et tenir le tout dans la durée.

Deux formations du cursus Cybersécurité s'appuient directement sur celle-ci :

- **Sécurité du cloud et des conteneurs** : les mêmes principes appliqués aux images, aux droits et aux secrets dans un cluster, avec la part de responsabilité du fournisseur ;
- **Détection et supervision** : exploiter les journaux que vous avez appris à produire pour voir une attaque à temps, sans se noyer dans le bruit.

Logivia continue : Hugo a encore une vingtaine de serveurs à faire passer dans Ansible.`),
  encadre('a_retenir', 'Trois vérifications à faire cette semaine', `
1. Refaire l'état des lieux de votre poste (module 1) et signaler ce qui ne va pas.
2. Si vous administrez des serveurs : vérifier qu'aucun n'accepte les mots de passe en SSH, ni la connexion de root (\`sshd -T\`).
3. Demander à votre équipe informatique où partent les journaux de vos serveurs, et combien de temps ils sont gardés.`),
], { obligatoire: false });

const revision = fiches('fiches-s5', [
  ['Dérive de configuration', 'Retour lent et silencieux vers des réglages permissifs, faute de contrôle.'],
  ['Configuration écrite', 'Stratégies de groupe pour Windows, Ansible (ou Puppet, Salt) pour Linux, rangées dans Git et relues.'],
  ['Image de référence', 'Système minimal, durci et à jour, à partir duquel on crée chaque nouvelle machine.'],
  ['Contrôler la conformité', 'OpenSCAP avec les profils ComplianceAsCode (dont ANSSI BP-028), outils Microsoft. Régulièrement.'],
  ['Une machine impossible à durcir', 'Isoler, réduire l\'usage, verrouiller l\'exécution, surveiller, fixer une date de sortie.'],
  ['Un écart arrive à échéance', 'On le présente à la direction, qui arbitre et décide par écrit.'],
  ['Cinq indicateurs', 'Conformité, délai des correctifs critiques, fin de support, écarts, machines absentes des rapports.'],
]);

const qz = quiz('quiz-s5', 'Quiz du module 5', 8, [
  q('q1', "Qu'est-ce que la dérive de configuration ?", [
    ['Le retour progressif d\'un système vers des réglages permissifs, faute de contrôle', true], ['Le vieillissement du matériel', false], ['Le décalage des horloges', false], ['Le changement de référentiel', false],
  ], "Un dépannage par-ci, un service réactivé par-là : sans contrôle, le durcissement s'efface."),
  q('q2', "Quel est l'intérêt d'écrire la configuration dans des fichiers appliqués par un outil ?", [
    ['Elle est identique partout, relue, historisée, et un réglage modifié à la main est remis en place', true], ['Elle rend inutiles les mises à jour', false], ['Elle évite de choisir un référentiel', false], ['Elle accélère le démarrage des machines', false],
  ], "C'est le principe « reproductible » du module 1, rendu concret."),
  vf('q3', "Un contrôle de conformité suffit le jour de l'installation d'une machine.", false, "La dérive commence dès le lendemain. Le contrôle doit être régulier."),
  q('q4', "Qu'est-ce qu'une image de référence ?", [
    ['Un système minimal, durci et à jour, à partir duquel on crée chaque nouvelle machine', true], ['Une capture d\'écran de la configuration', false], ['Une sauvegarde complète du serveur le plus important', false], ['Le schéma du réseau', false],
  ], "Chaque nouvelle machine naît durcie, au lieu d'être durcie après coup."),
  qm('q5', "Un poste ne peut pas être mis à jour avant plusieurs mois. Quelles mesures compensatoires conviennent ? (plusieurs réponses)", [
    ['Une zone réseau dédiée avec un seul flux nécessaire', true], ['Un compte sans droits d\'administrateur et sans messagerie', true], ['Une liste d\'autorisation des programmes', true], ['Un accès à Internet pour télécharger les pilotes', false],
  ], "On réduit ce qui peut atteindre la machine, ce qu'elle peut joindre et ce qu'elle peut exécuter."),
  q('q6', "Un écart arrive à échéance sans que le remplacement prévu ait eu lieu. Que faire ?", [
    ['Le présenter à la direction, qui arbitre et fixe par écrit une nouvelle date ou un budget', true], ['Le prolonger discrètement', false], ['Supprimer l\'écart du registre', false], ['Débrancher la machine sans prévenir', false],
  ], "Le risque appartient à la direction ; l'équipe sécurité l'éclaire et trace la décision."),
  q('q7', "Pourquoi le fichier Ansible de Hugo s'appelle-t-il `00-logivia.conf` ?", [
    ['Pour être lu en premier, car le serveur SSH retient la première valeur lue', true], ['Par convention esthétique', false], ['Pour être ignoré par le serveur SSH', false], ['Parce qu\'Ansible l\'impose', false],
  ], "C'est le piège des fichiers inclus vu au module 3."),
  q('q8', "Quel indicateur révèle le mieux les angles morts ?", [
    ["Le nombre de machines absentes de l'inventaire ou des rapports", true], ['Le nombre de correctifs publiés par les éditeurs', false], ['Le nombre de pages du référentiel', false], ['Le nombre d\'administrateurs', false],
  ], "Une machine qui n'apparaît dans aucun rapport n'est ni durcie, ni mise à jour, ni surveillée."),
  vf('q9', "OpenSCAP peut vérifier une machine Linux par rapport aux niveaux des recommandations de l'ANSSI.", true, "Avec les profils ANSSI BP-028 du projet ComplianceAsCode."),
  q('q10', "Dans quel ordre mener un chantier de durcissement ?", [
    ['Inventorier, choisir un référentiel, écrire la configuration, piloter, déployer, contrôler', true], ['Déployer, inventorier, contrôler, choisir un référentiel', false], ['Choisir un outil, déployer, inventorier', false], ['Contrôler, déployer, inventorier', false],
  ], "On ne protège bien que ce qu'on connaît, avec une cible claire, et on vérifie dans la durée."),
]);

export default {
  id: 's5-tenir-dans-la-duree',
  titre: 'Tenir dans la durée',
  resume: "Le durcissement s'efface s'il n'est pas entretenu. Écrire la configuration (stratégies de groupe, Ansible), partir d'une image de référence, contrôler la conformité (OpenSCAP, outils Microsoft) ; traiter les machines impossibles à durcir par des mesures compensatoires et une date de sortie ; suivre quelques indicateurs. Cas pratique : le poste de l'imprimante d'étiquettes de Logivia.",
  objectifs: [
    'Expliquer la dérive de configuration et les moyens de la détecter',
    'Décrire une configuration écrite, relue et appliquée automatiquement',
    "Proposer des mesures compensatoires pour une machine qu'on ne peut pas mettre à jour",
    "Faire porter un écart échu par la bonne personne",
    'Choisir quelques indicateurs pour suivre le durcissement',
  ],
  activites: [ecrite, difficiles, cycle, imprimante, suite, revision, qz],
};
