import { lecon, texte, encadre, approfondir, refs, q, qm, vf, quiz, fiches, ordre } from '../cyber-fondamentaux/h.mjs';

const preuves = lecon('collecter-les-preuves', 'Collecter et conserver les preuves', 11, [
  texte(`
Vendredi, 9 heures. Les deux analystes du prestataire qualifié arrivent à Lyon. Leur première question : « Qu'avez-vous touché ? » Grâce à la main courante, Julien peut répondre précisément.

### Pourquoi des preuves

Les traces laissées par l'attaquant servent à trois choses :

- **comprendre** l'attaque, pour l'éradiquer complètement (module suivant) ;
- **justifier** auprès de l'assureur, de la CNIL, de l'ANSSI, des clients ;
- **poursuivre** : la plainte et l'enquête judiciaire s'appuient sur elles.

### L'ordre de volatilité

Certaines traces disparaissent en quelques secondes, d'autres restent des années. On les collecte de la plus fragile à la plus durable : c'est l'**[[ordre de volatilité]]**, décrit dans la RFC 3227.

1. **La mémoire vive** : processus, connexions réseau, commandes, parfois des clés de chiffrement ou des mots de passe. Perdue à l'extinction.
2. **L'état du système** : processus en cours, connexions ouvertes, sessions, tâches.
3. **Les fichiers temporaires**, qui s'effacent vite.
4. **Le disque** : fichiers, journaux locaux, registre, traces d'exécution.
5. **Les journaux distants** : SIEM, pare-feu, VPN, EDR, cloud, qui s'écrasent selon leur durée de rétention.
6. **Les sauvegardes et archives.**

### Copier, ne pas analyser l'original

- On fait une **copie de la mémoire** avec un outil dédié, puis une **image** du disque, bit à bit.
- On calcule l'**empreinte** (SHA-256) de chaque copie au moment de la collecte : elle prouve plus tard que la copie n'a pas changé.
- On analyse **les copies**, jamais l'original.
- Pour une machine virtuelle, l'instantané de l'hyperviseur, mémoire comprise, est souvent le plus simple.

### La chaîne de conservation

Pour qu'une preuve garde sa valeur, il faut pouvoir dire à tout moment qui l'a eue entre les mains : c'est la **[[chaîne de conservation des preuves]]**. Pour chaque élément : ce que c'est, son empreinte, qui l'a collecté, quand, comment, où il est rangé, et chaque passage de main en main. Un disque laissé sur un bureau pendant deux jours sans registre sera contesté.

### Qui fait quoi

La collecte d'une mémoire ou d'une image disque demande des outils et un savoir-faire : c'est le travail du prestataire, ou d'un analyste formé. L'équipe interne, elle, **préserve** : ne pas éteindre, ne pas réinstaller, exporter les journaux distants, tenir la main courante.`),
  encadre('a_retenir', 'À retenir', `
- Les preuves servent à comprendre, justifier et poursuivre.
- Ordre de volatilité : mémoire, état du système, fichiers temporaires, disque, journaux distants, sauvegardes.
- Copier, calculer l'empreinte, analyser la copie.
- Une chaîne de conservation pour chaque élément : quoi, empreinte, qui, quand, où.`),
  refs('rfc3227', 'nist-800-61'),
]);

const comprendre = lecon('comprendre-l-attaque', "Comprendre l'attaque", 10, [
  texte(`
Avant d'éradiquer, il faut savoir **tout** ce que l'attaquant a fait. Une éradication partielle est presque pire que pas d'éradication : l'attaquant revient par la porte oubliée, souvent plus discrètement, et sait désormais qu'il est surveillé.

### Les questions de l'enquête

| Question | Pourquoi elle compte |
|---|---|
| **Par où est-il entré ?** (l'accès initial) | Si la porte reste ouverte, il revient |
| **Quand ?** | Délimite la période à examiner, et les sauvegardes qui sont saines |
| **Quelle a été la première machine touchée ?** (le **[[patient zéro]]**) | Point de départ de la chronologie |
| **Quels comptes a-t-il obtenus ?** | Ce qu'il faudra réinitialiser |
| **Comment revient-il ?** (la persistance) | Ce qu'il faudra retirer |
| **Où est-il allé ?** | Les machines à reconstruire ou vérifier |
| **Qu'a-t-il pris ?** | Les obligations de notification et le risque pour les personnes |

### Où se cache la persistance

Un attaquant installé prévoit toujours plusieurs façons de revenir :

- des **comptes** créés ou détournés, souvent avec des noms anodins (« svc-backup2 », « adm-support ») ;
- des **tâches planifiées** et des **services** qui relancent ses outils ;
- des **stratégies de groupe** (GPO) qui déploient un script sur tout le parc ;
- des **outils d'accès à distance** commerciaux, légitimes en apparence ;
- des **clés d'accès** dans le cloud, des applications autorisées dans la messagerie en ligne ;
- des **portes dérobées** sur un équipement exposé (VPN, pare-feu).

### Chercher partout

Chaque trace trouvée (une empreinte de fichier, un nom de service, une adresse) devient un **indicateur** qu'on cherche sur **tout** le parc, avec l'EDR et le SIEM. On découvre souvent ainsi des machines touchées que personne n'avait vues.

### Le vol de données

Les rançongiciels actuels pratiquent la **double extorsion** : ils volent les données avant de les chiffrer, et menacent de les publier. L'enquête cherche ce qui est sorti : les journaux du pare-feu (volumes, destinations), les outils de transfert retrouvés sur les serveurs, les archives créées juste avant. Savoir **quelles** données sont parties décide des notifications (module 4).`),
  encadre('exemple', 'Logivia, samedi', `
L'analyse de srv-admin02 montre que l'attaquant est entré le 6 janvier par le boîtier VPN, dont une faille avait été publiée le 21 décembre sans que le correctif soit appliqué. Il a récupéré les empreintes des mots de passe de tout l'annuaire le 8 janvier, créé un compte « adm-support », et sorti 38 Go des partages Compta et RH le 12. Le compte du prestataire de décembre n'y est pour rien : c'est une autre attaque.`),
  encadre('a_retenir', 'À retenir', `
- Une éradication partielle est presque pire que rien.
- Accès initial, date, patient zéro, comptes, persistance, machines, données prises.
- La persistance est multiple : comptes, tâches, services, GPO, outils d'accès, clés cloud, équipements.
- Chaque trace devient un indicateur cherché sur tout le parc.`),
  refs('mitre-attack', 'anssi-crise'),
]);

const eradiquer = lecon('eradiquer', "Éradiquer : retirer l'attaquant d'un seul coup", 12, [
  texte(`
### Les principes

1. **Tout en même temps.** Retirer un accès, puis un autre le lendemain, prévient l'attaquant, qui en crée d'autres. On prépare toutes les actions, puis on les exécute dans une fenêtre courte, souvent Internet coupé : c'est le **jour de l'éradication**.
2. **Reconstruire plutôt que nettoyer.** Une machine compromise par un administrateur du domaine ne se « nettoie » pas de façon sûre : on la réinstalle à partir d'une image saine, puis on restaure les **données**, pas le système.
3. **Fermer la porte d'entrée.** Corriger la faille, remplacer l'équipement, imposer le second facteur : sinon l'attaquant revient en une heure.
4. **Réinitialiser les identités.** Si l'annuaire a été compromis, tous les secrets qu'il contient sont à changer.
5. **Vérifier** : surveillance renforcée et chasse aux indicateurs pendant des semaines.

### Réinitialiser l'annuaire

Quand l'attaquant a obtenu les empreintes de tout l'annuaire, il peut se faire passer pour n'importe qui, et même fabriquer des tickets d'authentification Kerberos valides (« golden ticket ») grâce au compte spécial **krbtgt**. Il faut alors :

- supprimer les comptes créés par l'attaquant et retirer les droits ajoutés ;
- changer les mots de passe de **tous** les comptes d'administration et de service, puis de tous les utilisateurs ;
- changer **deux fois** le mot de passe du compte **krbtgt**, en laissant entre les deux au moins la durée de vie maximale d'un ticket (10 heures par défaut) et le temps de la réplication entre contrôleurs : l'annuaire garde l'ancien mot de passe en mémoire, une seule réinitialisation ne suffit pas ;
- vérifier les stratégies de groupe, les délégations, les relations d'approbation.

Si les contrôleurs de domaine eux-mêmes portent une persistance profonde, ou si l'enquête ne peut pas établir tout ce qui a été fait, la solution la plus sûre est de **reconstruire l'annuaire** : c'est lourd, et cela se décide avec la direction et le prestataire.

### Restaurer sans réinfecter

Une sauvegarde faite **après** l'intrusion contient peut-être la persistance de l'attaquant. On restaure de préférence les données (fichiers, bases), qu'on analyse, sur des systèmes reconstruits ; si l'on restaure un système, on choisit une sauvegarde antérieure à l'accès initial, et on la vérifie avec les indicateurs de l'enquête.

### Les autres secrets

L'attaquant a pu lire bien plus que l'annuaire : mots de passe dans des scripts, clés du cloud sur un partage, comptes des applications métiers, accès des prestataires. Tous ceux qu'il a pu voir se changent.`),
  approfondir('Payer la rançon ?', `
L'ANSSI et les autorités recommandent de **ne pas payer** : rien ne garantit la remise d'une clé qui fonctionne, ni la suppression des données volées ; le paiement finance d'autres attaques et désigne la victime comme solvable. Payer ne dispense d'aucune des étapes : l'attaquant est toujours dans le réseau, et il faut toujours éradiquer et reconstruire. La décision, si elle se pose, appartient à la direction, avec l'avocat, l'assureur et les autorités ; certains attaquants sont sous sanctions internationales, ce qui rend le paiement illégal.`, ['anssi-rancongiciel']),
  encadre('a_retenir', 'À retenir', `
- Tout en même temps, le jour de l'éradication, souvent Internet coupé.
- Reconstruire plutôt que nettoyer ; restaurer les données, pas les systèmes infectés.
- Fermer la porte d'entrée ; réinitialiser tous les secrets, dont krbtgt deux fois.
- Reconstruire l'annuaire si l'on ne peut pas établir tout ce que l'attaquant a fait.
- Ne pas payer : cela ne retire pas l'attaquant.`),
  refs('ms-krbtgt', 'anssi-rancongiciel'),
]);

const constats = `CONSTATS DE L'ENQUETE - prestataire, dimanche 17 janvier, 18h (donnees fictives)

Acces initial
  - 6 janvier, 23h14 : exploitation d'une faille du boitier VPN (vpn01), publiee le 21 decembre.
    Correctif non applique. Le boitier garde une porte derobee (fichier ajoute dans son systeme).
Comptes
  - 8 janvier : extraction des empreintes de tous les comptes de l'annuaire (replication depuis srv-admin02,
    technique dite DCSync). Tous les mots de passe de l'annuaire sont a considerer comme connus, krbtgt compris.
  - Compte cree : adm-support (membre du groupe Admins du domaine).
  - Compte detourne : svc-sauvegarde (deja administrateur du domaine).
Persistance
  - srv-admin02 : tache planifiee "\\Microsoft\\Windows\\Maintenance" qui relance la balise.
  - srv-dc01 et srv-dc02 : service "WinUpdateHelper" (meme balise).
  - GPO "Maintenance postes" creee le 9 janvier, liee a l'OU Serveurs, qui copie la balise.
  - Outil d'acces a distance commercial installe le 10 janvier sur srv-tms01, srv-fichiers, srv-paie.
Exfiltration
  - 12 janvier : 38 Go des partages Compta et RH envoyes vers un stockage en ligne, avec un outil de
    synchronisation depose sur srv-fichiers.
Autres secrets vus par l'attaquant
  - \\\\srv-fichiers\\Exploitation\\scripts\\deploiement.ps1 : cle d'acces du compte cloud du portail.
  - Mot de passe du compte d'administration de la console de sauvegarde dans le meme dossier.
Machines
  - Chiffrees : srv-wms01, srv-fichiers, PC-QUAI-02, 03, 04.
  - Compromises sans chiffrement : srv-admin02, srv-dc01, srv-dc02, srv-sauvegarde, srv-tms01, srv-paie.
  - Rien trouve : portail-cloud (hors annuaire), autres postes (recherche des indicateurs par l'EDR).
Sauvegardes
  - Copie hors ligne du mardi 12 janvier, 18h : intacte (verifiee sur une machine isolee) ; posterieure a
    l'acces initial du 6 janvier. Copie hors ligne du mardi 5 janvier : intacte, anterieure a l'intrusion.
`;

const tp = {
  id: 'tp-preparer-l-eradication',
  type: 'pratique',
  titre: "TP : préparer le jour de l'éradication",
  dureeEstimeeMinutes: 22,
  objectif: "À la fin de ce TP, vous saurez transformer les constats d'une enquête en **plan d'éradication** : ce qu'on prépare avant, ce qu'on fait le jour même et dans quel ordre, ce qu'on reconstruit, ce qu'on restaure et à partir de quoi.",
  environnement: "- Un éditeur de texte.\n- `constats-enquete.txt` : la synthèse de l'enquête du prestataire, dimanche soir.\n- Logivia a coupé Internet (sauf le portail dans le cloud et la messagerie de secours) depuis vendredi. La direction veut rouvrir l'entrepôt mercredi. Les données sont fictives.",
  fichiers: [
    { nom: 'constats-enquete.txt', langage: 'texte', description: "Les constats de l'enquête.", contenu: constats },
  ],
  etapes: [
    {
      titre: 'Lister tout ce qu\'il faut retirer ou changer',
      markdown: "À partir des constats, dressez la liste : porte d'entrée, comptes, persistances, secrets, machines.",
      resultat: "Une liste d'une vingtaine d'éléments, classés en cinq familles.",
    },
    {
      titre: 'Décider : reconstruire, nettoyer, restaurer',
      markdown: "Pour chaque machine touchée, décidez : reconstruire ou nettoyer ? Si l'on restaure des données, à partir de quelle copie, et avec quelles précautions ?",
      resultat: "Un tableau machine par machine, et un choix motivé pour l'annuaire.",
    },
    {
      titre: 'Ordonner',
      markdown: "Répartissez les actions en trois temps : **préparation** (avant le jour J, sans alerter l'attaquant), **jour de l'éradication** (dans l'ordre), **après** (vérification).",
      resultat: "Un plan en trois parties, avec l'ordre des actions du jour J.",
    },
  ],
  verification: [
    { id: 'v1', texte: "J'ai fermé la porte d'entrée : le boîtier VPN est remplacé ou réinstallé et corrigé, pas seulement mis à jour" },
    { id: 'v2', texte: "J'ai prévu la double réinitialisation de krbtgt, avec un délai, et celle de tous les comptes" },
    { id: 'v3', texte: "J'ai retiré toutes les persistances (tâche, services, GPO, outil d'accès à distance) en une seule fenêtre" },
    { id: 'v4', texte: "J'ai changé les secrets lus par l'attaquant, dont la clé cloud du portail" },
    { id: 'v5', texte: "Je restaure les données sur des machines reconstruites, en vérifiant la copie du 12 janvier avec les indicateurs" },
  ],
  solution: {
    titre: 'Un plan proposé',
    markdown: "**Machines** :\n\n| Machine | Décision |\n|---|---|\n| srv-wms01, srv-fichiers, PC-QUAI-02 à 04 | **Reconstruire** ; restaurer les données |\n| srv-admin02 | **Reconstruire**, et revoir l'administration : postes d'administration dédiés, plus de serveur de rebond partagé |\n| srv-sauvegarde | **Reconstruire**, hors de l'annuaire de production, avec ses propres comptes |\n| srv-tms01, srv-paie | Reconstruire (outil d'accès à distance installé par un administrateur du domaine : on ne sait pas ce qu'il a fait d'autre) |\n| srv-dc01, srv-dc02 | Persistance sur les deux contrôleurs : **décision de la direction** entre assainissement encadré par le prestataire (nouveaux contrôleurs installés à neuf, anciens retirés, krbtgt deux fois, revue complète des comptes, GPO et délégations) et reconstruction d'un annuaire neuf. Le prestataire juge l'assainissement possible parce que l'enquête a établi la chronologie complète et que l'annuaire est petit |\n| vpn01 | **Remplacer ou réinstaller** à partir de l'image du constructeur, corriger, second facteur obligatoire ; une porte dérobée a été déposée dans son système |\n| portail-cloud | Pas touché, mais sa clé d'accès a été lue : la **révoquer** et passer à une identité temporaire (formation « Sécurité du cloud et des conteneurs ») ; vérifier les journaux d'audit du compte cloud depuis le 6 janvier |\n\n**Restauration** : les données (fichiers, base du WMS et du TMS) depuis la copie du **12 janvier**, la plus récente, analysée sur une machine isolée avec les indicateurs de l'enquête (balise, outil de synchronisation, scripts) ; si un doute subsiste sur un serveur, repartir de la copie du 5 janvier, antérieure à l'intrusion, et ressaisir l'écart. Aucun **système** n'est restauré depuis une copie postérieure au 6 janvier.\n\n**Préparation (lundi, sans alerter l'attaquant, Internet toujours coupé)** :\n\n1. Installer à neuf les nouveaux serveurs et postes d'administration sur un réseau isolé.\n2. Préparer le nouveau boîtier VPN, avec second facteur.\n3. Écrire les scripts de réinitialisation des mots de passe et la liste des comptes de service à mettre à jour dans les applications.\n4. Prévenir les salariés : changement de mot de passe obligatoire à la réouverture, avec la procédure.\n\n**Jour de l'éradication (mardi)** :\n\n1. Vérifier que Internet et les VPN sont coupés ; débrancher vpn01.\n2. Supprimer `adm-support` ; désactiver `svc-sauvegarde` et le remplacer par un compte dédié, non administrateur du domaine.\n3. Supprimer la GPO « Maintenance postes », les services `WinUpdateHelper`, la tâche planifiée, et désinstaller l'outil d'accès à distance ; bloquer son domaine et la balise au pare-feu.\n4. Réinitialiser **krbtgt** une première fois.\n5. Réinitialiser tous les comptes d'administration et de service, puis tous les utilisateurs (changement imposé à la prochaine connexion).\n6. Changer les secrets lus : clé cloud du portail (révoquée), compte de la console de sauvegarde, comptes des applications.\n7. Au moins dix heures plus tard, une fois la réplication vérifiée : réinitialiser **krbtgt** une seconde fois.\n8. Remettre en service les machines reconstruites et restaurer les données.\n\n**Après** :\n\n- surveillance renforcée pendant au moins un mois : EDR sur tout, alertes sur les indicateurs de l'enquête, sur toute création de compte à privilèges et sur toute nouvelle GPO ;\n- chasse aux menaces une semaine après la réouverture ;\n- rouvrir Internet progressivement, en commençant par les flux indispensables.",
  },
  nettoyage: "Rien à remettre en état : l'incident est fictif. Ne réinitialisez jamais le compte krbtgt d'un annuaire réel sans procédure et sans l'accord de son responsable.",
  references: ['ms-krbtgt', 'anssi-rancongiciel'],
};

const etapes = ordre('ordre-de-collecte', "L'ordre de collecte", 3,
  "Sur srv-admin02, encore allumé et isolé par l'EDR, remettez dans l'ordre les gestes de l'analyste.", [
    "Noter dans la main courante l'heure, la machine et l'état observé",
    'Copier la mémoire vive avec un outil dédié et en calculer l\'empreinte',
    "Relever les processus, les connexions et les sessions en cours",
    'Éteindre la machine et faire une image bit à bit de son disque, avec son empreinte',
    'Enregistrer la copie dans le registre de la chaîne de conservation et la ranger',
    'Analyser une copie de l\'image, jamais l\'original',
  ], "On suit l'ordre de volatilité : la mémoire d'abord, le disque ensuite, et chaque copie entre dans la chaîne de conservation.");

const revision = fiches('fiches-i3', [
  ['Ordre de volatilité', 'Mémoire, état du système, temporaires, disque, journaux distants, sauvegardes.'],
  ['Empreinte', 'SHA-256 calculée à la collecte : prouve que la copie n\'a pas changé.'],
  ['Chaîne de conservation', 'Quoi, empreinte, qui, quand, comment, où, chaque passage de main.'],
  ['Patient zéro', 'La première machine touchée.'],
  ['Persistance', 'Comptes, tâches, services, GPO, outils d\'accès, clés cloud, équipements.'],
  ['Jour de l\'éradication', 'Toutes les actions dans une fenêtre courte, Internet coupé.'],
  ['krbtgt', 'Réinitialisé deux fois, avec au moins dix heures et la réplication entre les deux.'],
  ['Restaurer', 'Les données sur des systèmes reconstruits ; jamais un système postérieur à l\'intrusion.'],
]);

const qz = quiz('quiz-i3', 'Quiz du module 3', 8, [
  q('q1', 'Quelle trace collecter en premier sur une machine allumée ?', [
    ['La mémoire vive', true], ['Le disque', false], ['Les sauvegardes', false], ['Les journaux du SIEM', false],
  ], "C'est la plus volatile : elle disparaît à l'extinction.", ['rfc3227']),
  q('q2', "À quoi sert l'empreinte calculée au moment de la collecte ?", [
    ["À prouver plus tard que la copie n'a pas été modifiée", true], ['À chiffrer la copie', false], ['À compresser l\'image', false], ['À identifier l\'attaquant', false],
  ], 'Elle fonde la chaîne de conservation.'),
  vf('q3', "On peut retirer les accès de l'attaquant un par un, au fil de leur découverte.", false, "Il serait prévenu et en créerait d'autres : on prépare tout, puis on agit en une seule fenêtre."),
  q('q4', 'Pourquoi réinitialiser deux fois le mot de passe du compte krbtgt ?', [
    ["Parce que l'annuaire garde l'ancien mot de passe ; une seule réinitialisation laisse valides les tickets forgés", true], ['Par superstition', false], ['Pour que les utilisateurs le retiennent', false], ['Une seule fois suffit toujours', false],
  ], 'Avec au moins la durée de vie d\'un ticket et la réplication entre les deux.', ['ms-krbtgt']),
  q('q5', 'Un serveur a été compromis par un administrateur du domaine. Que faire ?', [
    ['Le reconstruire et restaurer ses données', true], ['Lancer un antivirus et le remettre en service', false], ['Restaurer le système depuis la sauvegarde d\'hier', false], ['Le laisser tel quel', false],
  ], 'On ne peut pas savoir avec certitude ce qui y a été modifié.'),
  q('q6', "L'attaquant est entré par une faille du boîtier VPN. Que faut-il faire avant de rouvrir ?", [
    ['Remplacer ou réinstaller le boîtier, le corriger et imposer le second facteur', true], ['Changer seulement le mot de passe administrateur du boîtier', false], ['Rien, l\'attaquant est parti', false], ['Le laisser éteint pour toujours', false],
  ], "Sinon il revient par la même porte ; une porte dérobée a pu être déposée."),
  qm('q7', 'Où un attaquant installe-t-il sa persistance ? (plusieurs réponses)', [
    ['Des comptes créés aux noms anodins', true], ['Des tâches planifiées et des services', true], ['Des stratégies de groupe', true], ['Dans la main courante', false],
  ], 'Il en prévoit toujours plusieurs.'),
  q('q8', 'Quelle sauvegarde utiliser pour restaurer un système ?', [
    ["Une sauvegarde antérieure à l'accès initial, vérifiée avec les indicateurs", true], ['La plus récente, quelle qu\'elle soit', false], ['Celle du serveur de sauvegarde compromis', false], ['Aucune, on paie la rançon', false],
  ], 'Une sauvegarde postérieure peut contenir la persistance.'),
  vf('q9', "Payer la rançon dispense d'éradiquer l'attaquant.", false, "L'attaquant reste dans le réseau ; il faut toujours éradiquer et reconstruire.", ['anssi-rancongiciel']),
  q('q10', 'Pourquoi chercher chaque indicateur trouvé sur tout le parc ?', [
    ['Pour découvrir les machines touchées que personne n\'avait vues', true], ['Pour remplir le SIEM', false], ['Par obligation légale', false], ['Ce n\'est pas utile', false],
  ], 'Une machine oubliée suffit à l\'attaquant pour revenir.'),
]);

export default {
  id: 'i3-investiguer-et-eradiquer',
  titre: 'Enquêter et éradiquer',
  resume: "Collecter les preuves dans l'ordre de volatilité, copier et calculer les empreintes, tenir la chaîne de conservation. Comprendre l'attaque : accès initial, patient zéro, comptes, persistance, données volées. Éradiquer d'un seul coup : reconstruire, fermer la porte d'entrée, réinitialiser l'annuaire (krbtgt deux fois), restaurer sans réinfecter. TP : préparer le jour de l'éradication.",
  objectifs: [
    'Préserver et collecter les preuves sans les altérer',
    "Reconstituer l'attaque et repérer toutes les persistances",
    "Planifier une éradication complète, en une seule fenêtre",
    'Restaurer sans réinfecter',
  ],
  activites: [preuves, comprendre, etapes, eradiquer, tp, revision, qz],
};
