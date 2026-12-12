import { lecon, texte, encadre, approfondir, refs, q, qm, vf, quiz, fiches, ordre } from '../cyber-fondamentaux/h.mjs';

const cadrage = lecon('cadrage-et-socle', 'Atelier 1 : cadrer et vérifier le socle', 11, [
  texte(`
Dans « Fondamentaux », vous avez vu la grille gravité × vraisemblance et les cinq ateliers d'[[EBIOS RM]]. Ce module applique la méthode à un cas réel de Logivia : le **portail de suivi des colis**, que Léa Fontaine développe et qu'un prestataire héberge. Le comité de direction veut savoir s'il peut ouvrir le portail aux **destinataires** des colis, et plus seulement aux clients professionnels.

Une analyse EBIOS RM se mène en **ateliers** avec les métiers : Nadia anime, Léa, Julien, Élodie Marchand et le directeur des opérations participent. On n'analyse pas « tout Logivia » : on choisit un **périmètre** qui correspond à une décision à prendre.

### Les valeurs métier et les biens supports

On commence par ce qui a de la valeur (les **valeurs métier**, ou biens essentiels) et ce sur quoi elles reposent (les **biens supports**) :

| Valeurs métier | Biens supports |
|---|---|
| Informer clients et destinataires de l'état des livraisons | Application du portail, base de suivi, hébergeur, interface avec le logiciel d'entrepôt |
| Données personnelles des destinataires (nom, adresse, téléphone) | Base de suivi, sauvegardes, comptes d'administration |
| Image de fiabilité de Logivia auprès des clients | Tout ce qui précède, et le service client |

### Les événements redoutés

Pour chaque valeur métier, on décrit ce qu'on redoute, et sa **gravité** pour Logivia, avec les échelles du comité de direction :

| Événement redouté | Gravité |
|---|---|
| Portail indisponible plus de 24 heures | 2 : significative (appels au service client, pénalités sur deux contrats) |
| Vol des données des destinataires | 3 : grave (notification à la CNIL, information des personnes, hameçonnage de ces personnes, sanctions possibles) |
| Statuts de livraison falsifiés (colis « livré » qui ne l'est pas) | 3 : grave (fraude, litiges, perte de confiance des clients) |

Un **[[événement redouté]]** ne dit pas **comment** il arrive : c'est le rôle des ateliers suivants. Ici, on se met d'accord sur **ce qui ferait mal**, et à quel point.

### Le socle de sécurité

Avant d'imaginer des attaques sophistiquées, on vérifie le **socle** : les règles qui s'appliquent de toute façon (guide d'hygiène de l'ANSSI, PSSI de Logivia, exigences du RGPD et, le cas échéant, de NIS 2). Chaque **écart** est noté, avec sa justification ou une mesure prévue. Chez Logivia, l'analyse relève deux écarts : les comptes d'administration de l'hébergeur ne sont pas nominatifs, et la restauration des sauvegardes du portail n'a jamais été testée.`),
  encadre('a_retenir', 'À retenir', `
- Un périmètre qui correspond à une décision à prendre.
- Valeurs métier (ce qui a de la valeur), biens supports (ce sur quoi elles reposent).
- Événements redoutés : ce qui ferait mal, et sa gravité, sans encore dire comment.
- Le socle d'abord : les écarts aux règles de base sont traités avant les scénarios sophistiqués.`),
  refs('ebios-rm', 'anssi-hygiene'),
]);

const menaces = lecon('sources-et-scenarios-strategiques', 'Ateliers 2 et 3 : qui attaquerait, et par où', 11, [
  texte(`
### Atelier 2 : les sources de risque

On se demande **qui** pourrait vouloir atteindre les valeurs métier, et **pour quoi faire**. On forme des couples **[[source de risque]]** / **objectif visé** :

| Source de risque | Objectif visé | Retenu ? |
|---|---|---|
| Cybercriminels | Chiffrer le portail et ses données, puis demander une rançon | Oui : très motivés, très actifs dans le secteur |
| Cybercriminels | Voler les données des destinataires pour les revendre ou les utiliser dans des hameçonnages (« votre colis est en attente ») | Oui |
| Fraudeurs | Marquer « livrés » des colis détournés | Oui : déjà constaté dans le secteur |
| Concurrent | Récupérer la liste des clients et leurs volumes | Non : peu vraisemblable, peu de moyens |
| Salarié mécontent | Saboter le portail | À surveiller : pris en compte par les mesures sur les droits |

On ne retient que les couples **pertinents**, pour ne pas se disperser.

### Atelier 3 : l'écosystème et les scénarios stratégiques

Les attaquants passent souvent par un tiers moins protégé. On recense chaque **[[partie prenante]]** de l'écosystème (hébergeur, prestataire qui maintient le logiciel d'entrepôt, clients connectés par API, sous-traitants transporteurs qui saisissent les livraisons) et on évalue pour chacune la **dépendance** de Logivia, son **accès** au système, et sa **maturité** en sécurité. Les plus dangereuses sont celles qui ont beaucoup d'accès et peu de maturité.

Chez Logivia, une partie prenante ressort : les **sous-traitants transporteurs**, une quarantaine de petites entreprises qui marquent les colis livrés depuis le portail, avec des comptes partagés entre chauffeurs.

Un **scénario stratégique** décrit, vu de haut, le chemin d'une source de risque vers un événement redouté :

**Schéma : un scénario stratégique de fraude, qui passe par un sous-traitant.**

\`\`\`text

 FRAUDEURS
     │ volent le compte
     │ partagé d'un
     ▼ sous-traitant
 SOUS-TRAITANT
 TRANSPORTEUR
     │ marquent livrés
     │ des colis
     ▼ détournés
 STATUTS FALSIFIÉS
 (gravité 3)
\`\`\``),
  encadre('cas', "Ce que l'atelier 3 a changé", `
Personne n'avait pensé aux sous-traitants : l'équipe se concentrait sur l'hébergeur. Le scénario conduit à une décision simple et forte : des comptes **nominatifs** pour chaque chauffeur des sous-traitants, avec un second facteur, et une photo à la livraison pour les colis de valeur. C'est le genre de résultat qu'on attend de l'analyse : regarder là où personne ne regardait.`),
  encadre('a_retenir', 'À retenir', `
- Atelier 2 : des couples source de risque / objectif visé, dont on ne garde que les pertinents.
- Atelier 3 : les parties prenantes de l'écosystème, évaluées par dépendance, accès et maturité.
- Un scénario stratégique : le chemin, vu de haut, d'une source de risque vers un événement redouté, souvent par un tiers.`),
  refs('ebios-rm'),
]);

const traitement = lecon('scenarios-operationnels-et-traitement', 'Ateliers 4 et 5 : le détail, puis la décision', 9, [
  texte(`
### Atelier 4 : les scénarios opérationnels

Pour les scénarios stratégiques les plus graves, on détaille les **modes opératoires** techniques. EBIOS RM propose de les découper en quatre temps : **connaître** (se renseigner sur la cible), **rentrer** (obtenir un premier accès), **trouver** (se déplacer, chercher ce qui intéresse), **exploiter** (atteindre l'objectif). Pour chaque étape, on estime la **vraisemblance**, en tenant compte des mesures existantes. C'est là que servent les autres formations du cursus : réseaux, systèmes, identités.

Exemple, pour le vol des données des destinataires : se renseigner sur le portail (connaître), exploiter une ancienne interface du portail restée sans authentification (rentrer), parcourir les identifiants de colis (trouver), télécharger les fiches en masse (exploiter). Vraisemblance estimée : 3, parce que l'interface existe encore.

### Atelier 5 : le traitement

Pour chaque risque, on reprend les quatre options de « Fondamentaux » (réduire, transférer, éviter, accepter) et on décide des **mesures**, avec un **responsable** et une **échéance**. L'ensemble forme le **plan d'amélioration continue de la sécurité** (PACS). On réévalue ensuite chaque risque **après** mesures : c'est le **[[risque résiduel]]**, que la direction accepte formellement.

| Risque | Avant | Mesures | Résiduel |
|---|---|---|---|
| Vol des données des destinataires | G3 × V3 | Retirer l'ancienne interface ; limiter le nombre de consultations par adresse ; masquer une partie de l'adresse | G3 × V1 |
| Statuts falsifiés | G3 × V3 | Comptes nominatifs avec second facteur ; photo pour les colis de valeur | G3 × V2 |
| Portail indisponible | G2 × V2 | Test de restauration ; engagement de l'hébergeur | G2 × V1 |

Le résultat se reporte dans le **[[registre des risques]]** de l'entreprise, qui rassemble les risques de toutes les analyses, chacun avec son propriétaire, son niveau, sa décision et son suivi.

### Combien de temps ça dure ?

Une analyse comme celle-ci prend quelques demi-journées d'atelier. Elle se **revoit** : les scénarios stratégiques sur un cycle de quelques années, les scénarios opérationnels plus souvent, et toute l'analyse quand le périmètre change (ouverture du portail aux destinataires, changement d'hébergeur).`),
  encadre('attention', "Une analyse n'est pas un livrable", `
Une analyse rangée dans un dossier ne protège rien. Ce qui compte, c'est le **plan d'action** qui en sort, son **suivi** en comité, et la **décision** écrite d'accepter le risque résiduel. Le reste est le moyen d'y arriver.`),
  encadre('a_retenir', 'À retenir', `
- Atelier 4 : connaître, rentrer, trouver, exploiter, avec une vraisemblance pour chaque scénario.
- Atelier 5 : des mesures avec un responsable et une échéance, un risque résiduel accepté par la direction.
- Tout se reporte au registre des risques, et l'analyse se revoit quand le périmètre change.`),
  approfondir('Pour aller plus loin avec EBIOS RM', `
L'ANSSI publie le guide de la méthode, des fiches pratiques et un cas d'étude complet. Le Club EBIOS, association d'utilisateurs, partage des retours d'expérience. La norme ISO/IEC 27005 décrit la gestion des risques de sécurité de l'information de façon plus générale ; EBIOS RM est compatible avec elle et avec ISO 27001.`, ['ebios-rm']),
]);

const ateliers = ordre('ateliers-dans-l-ordre', 'Les étapes de l\'analyse, dans l\'ordre', 3,
  "Remettez dans l'ordre les étapes de l'analyse du portail de suivi des colis.", [
    'Choisir le périmètre : le portail, avant son ouverture aux destinataires',
    'Recenser valeurs métier, biens supports et événements redoutés, et vérifier le socle',
    'Retenir les couples source de risque / objectif visé pertinents',
    "Évaluer les parties prenantes et décrire les scénarios stratégiques",
    'Détailler les scénarios opérationnels les plus graves et estimer leur vraisemblance',
    'Décider des mesures, puis faire accepter le risque résiduel par la direction',
  ], "C'est l'enchaînement des cinq ateliers d'EBIOS RM, précédé du choix du périmètre.");

const echelles = `ECHELLES DE RISQUE DE LOGIVIA (comite de direction, 15 janvier 2026)

Gravite (G)
  1 Mineure        gene de quelques heures, sans consequence client
  2 Significative  retards d'une journee, reclamations, penalites
  3 Grave          plusieurs jours d'arret, fuite de donnees personnelles,
                   sanctions possibles
  4 Critique       survie de l'entreprise en jeu

Vraisemblance (V)
  1 Peu vraisemblable   jamais vu dans le secteur
  2 Vraisemblable       deja arrive a d'autres
  3 Tres vraisemblable  arrive regulierement dans le secteur
  4 Quasi certain       deja arrive chez nous, ou tentatives observees

Niveau de risque
  G + V >= 6          ELEVE    : traitement obligatoire ; seul le comite
                                 de direction peut l'accepter, par ecrit
  G + V = 5           MOYEN    : traitement planifie ; le proprietaire
                                 du risque peut l'accepter, par ecrit
  G + V <= 4          FAIBLE   : acceptable, revu chaque annee

Regles du registre
  - chaque risque a un proprietaire (une personne, pas un service)
  - chaque mesure a un responsable et une echeance
  - un risque accepte porte la reference de la decision ecrite
  - le registre est revu en comite de securite chaque trimestre
`;

const registre = `id;risque;proprietaire;G;V;decision;mesures;responsable;echeance;statut;reference decision
R01;Rancongiciel par le VPN;Bertrand Muller;4;3;reduire;Double facteur sur le VPN, sauvegardes hors ligne;Julien Roche;2026-03-31;fait;
R02;Fraude au faux RIB;Sophie Lambert;2;4;reduire;Rappel systematique du fournisseur avant tout changement de RIB;Sophie Lambert;2026-06-30;fait;
R03;Vol des donnees des destinataires du portail;Direction des operations;1;3;reduire;Retirer l'ancienne interface du portail;Lea Fontaine;2026-09-30;en cours;
R04;Statuts de livraison falsifies par un compte de sous-traitant;Service exploitation;3;3;accepter;;;;;
R05;Panne de l'imprimante d'etiquettes de Macon;Karim Haddad;1;2;accepter;;;;;CODIR-2026-04
R06;Portail indisponible chez l'hebergeur;Lea Fontaine;2;2;reduire;Test de restauration des sauvegardes;Julien Roche;;a faire;
R07;Postes d'entrepot sous Windows non maintenu;Karim Haddad;3;3;reduire;Isoler le reseau des postes, remplacer en 2027;Julien Roche;2027-06-30;en cours;
`;

const tp = {
  id: 'tp-registre-des-risques',
  type: 'pratique',
  titre: 'TP : remettre en ordre le registre des risques',
  dureeEstimeeMinutes: 20,
  objectif: "À la fin de ce TP, vous saurez **relire un registre des risques** avant un comité : calculer le niveau de chaque risque avec les échelles de l'entreprise, repérer les **gravités mal notées**, les **décisions qui ne respectent pas les règles** et les **mesures sans suivi**, et préparer les décisions à demander.",
  environnement: "- Un tableur ou un éditeur de texte.\n- `echelles-logivia.txt` : les échelles de gravité et de vraisemblance, la règle de calcul du niveau, et les règles du registre, adoptées par le comité de direction.\n- `registre-risques.csv` : le registre des risques de Logivia, tel qu'Hugo l'a trouvé le 1er décembre 2026.\n- La date du jour, pour le TP : **1er décembre 2026**.\n- Logivia et ses risques sont fictifs.",
  fichiers: [
    { nom: 'echelles-logivia.txt', langage: 'texte', description: 'Les échelles, le calcul du niveau et les règles du registre.', contenu: echelles },
    { nom: 'registre-risques.csv', langage: 'texte', description: 'Le registre des risques de Logivia au 1er décembre 2026.', contenu: registre },
  ],
  etapes: [
    {
      titre: 'Calculer le niveau de chaque risque',
      markdown: "Ouvrez `registre-risques.csv` dans un tableur (séparateur `;`). Ajoutez une colonne **niveau** : additionnez G et V, et traduisez le total avec la règle de `echelles-logivia.txt`.",
      resultat: "R01 : élevé (7). R02 : élevé (6). R03 : faible (4). R04 : élevé (6). R05 : faible (3). R06 : faible (4). R07 : élevé (6).",
    },
    {
      titre: 'Vérifier les gravités',
      markdown: "Relisez chaque risque à la lumière de l'échelle de gravité. Une note vous paraît-elle incohérente avec la définition des niveaux ?",
      resultat: "R03 est noté G1 (« gêne de quelques heures »), alors qu'un vol de données personnelles est explicitement **grave** (G3) dans l'échelle. Corrigé, R03 passe à G3 + V3 = 6 : **élevé**.",
    },
    {
      titre: 'Contrôler les décisions et les propriétaires',
      markdown: "Pour chaque risque, appliquez les règles du registre : propriétaire nommé, décision compatible avec le niveau, référence de la décision écrite pour un risque accepté.",
      resultat: "R03 et R04 ont un service pour propriétaire, pas une personne. R04 est **accepté** alors qu'il est élevé, **sans référence** de décision du comité de direction. R05 est accepté correctement (faible, décision référencée).",
    },
    {
      titre: 'Repérer les mesures sans suivi',
      markdown: "Pour les risques à réduire, vérifiez le responsable, l'échéance et le statut, au 1er décembre 2026.",
      resultat: "R03 : échéance du 30 septembre **dépassée**, toujours en cours. R06 : **aucune échéance**. R07 : échéance lointaine, à garder en tête avec une mesure intermédiaire déjà prévue (isolement).",
    },
    {
      titre: 'Préparer le comité',
      markdown: "Rédigez en quelques lignes les **décisions à demander** au prochain comité de sécurité, et au comité de direction si nécessaire.",
      resultat: "Une courte liste : chaque point dit le risque, le problème, et la décision attendue de qui.",
    },
  ],
  verification: [
    { id: 'v1', texte: "J'ai calculé le niveau des sept risques" },
    { id: 'v2', texte: "J'ai corrigé la gravité du vol des données des destinataires, et son niveau" },
    { id: 'v3', texte: "J'ai repéré le risque élevé accepté sans décision du comité de direction" },
    { id: 'v4', texte: "J'ai repéré les deux risques dont le propriétaire n'est pas une personne" },
    { id: 'v5', texte: "J'ai repéré l'échéance dépassée et la mesure sans échéance" },
  ],
  solution: {
    titre: 'Les points à porter au comité',
    markdown: "| Risque | Problème | Décision à demander |\n|---|---|---|\n| R03 Vol des données des destinataires | Gravité sous-estimée (G1 au lieu de G3) : le risque est **élevé** ; échéance du 30 septembre dépassée ; propriétaire = un service | Nommer le directeur des opérations comme propriétaire ; fixer une nouvelle échéance courte pour retirer l'ancienne interface, et la tenir |\n| R04 Statuts falsifiés | Risque **élevé** accepté sans décision écrite du comité de direction ; propriétaire = un service | Nommer le directeur des opérations comme propriétaire. Puis, soit le comité de direction l'accepte par écrit, en connaissance de cause, soit (recommandé) on le **réduit** : comptes nominatifs avec second facteur pour les chauffeurs des sous-traitants |\n| R06 Portail indisponible | Mesure sans échéance | Fixer une date pour le test de restauration (l'hébergeur et Julien Roche) |\n| R07 Postes d'entrepôt | Élevé, remplacement en 2027 | Confirmer que l'isolement du réseau est fait d'ici là ; c'est lui qui rend le délai acceptable |\n| R01, R02 | Mesures faites | Réévaluer la vraisemblance après mesures, et inscrire le risque résiduel |\n\n**Pourquoi R03 compte le plus** : c'est un risque grave mal noté, donc invisible dans le haut de la grille, et dont la mesure a pris du retard. C'est exactement ce que la relecture d'un registre doit faire remonter.\n\n**R01 et R02** : leur colonne de décision est juste, mais le registre ne montre que le risque d'avant mesures. Une fois les mesures faites, on note le risque résiduel, et la direction l'accepte.",
  },
  nettoyage: 'Rien à remettre en état : les fichiers sont fictifs.',
  references: ['ebios-rm'],
};

const revision = fiches('fiches-g2', [
  ['Périmètre d\'une analyse', 'Il correspond à une décision à prendre ; on n\'analyse pas « tout ».'],
  ['Événement redouté', 'Ce qui ferait mal à une valeur métier, et sa gravité, sans dire comment.'],
  ['Le socle', 'Les règles de base qui s\'appliquent de toute façon ; les écarts se traitent d\'abord.'],
  ['Source de risque / objectif visé', 'Qui attaquerait, et pour quoi faire ; on ne retient que les couples pertinents.'],
  ['Partie prenante dangereuse', 'Beaucoup d\'accès, forte dépendance, faible maturité en sécurité.'],
  ['Scénario opérationnel', 'Connaître, rentrer, trouver, exploiter ; une vraisemblance par scénario.'],
  ['Risque résiduel', 'Le risque qui reste après mesures, accepté formellement par la direction.'],
  ['Registre des risques', 'Chaque risque : un propriétaire nommé, un niveau, une décision, des mesures suivies.'],
]);

const qz = quiz('quiz-g2', 'Quiz du module 2', 8, [
  q('q1', 'Comment choisir le périmètre d\'une analyse de risque ?', [
    ['Il correspond à une décision à prendre, par exemple ouvrir le portail aux destinataires', true], ["Il couvre toujours toute l'entreprise", false], ['Il se limite aux serveurs', false], ['Il est fixé par l\'hébergeur', false],
  ], "Un périmètre précis permet d'aboutir à une décision ; « tout analyser » n'aboutit à rien."),
  q('q2', 'Lequel est un événement redouté ?', [
    ['Vol des données des destinataires', true], ['Une ancienne interface sans authentification', false], ['Un cybercriminel', false], ['Le serveur de la base de suivi', false],
  ], "Les autres sont une vulnérabilité, une source de risque et un bien support."),
  vf('q3', "Dans EBIOS RM, on vérifie le socle de sécurité avant d'étudier des scénarios d'attaque.", true, "Les écarts aux règles de base se traitent d'abord ; les scénarios servent ensuite pour les risques les plus graves."),
  q('q4', 'Pourquoi étudier les parties prenantes de l\'écosystème ?', [
    ['Les attaquants passent souvent par un tiers moins protégé qui a accès au système', true], ['Pour choisir le moins cher', false], ['Parce que la CNIL l\'exige', false], ["Pour leur transférer tous les risques", false],
  ], "Chez Logivia, les comptes partagés des sous-traitants transporteurs étaient le point faible que personne ne regardait."),
  q('q5', 'Quelle partie prenante est la plus dangereuse ?', [
    ['Celle qui a beaucoup d\'accès au système et peu de maturité en sécurité', true], ['Celle qui a le plus gros contrat', false], ['Celle qui est la plus éloignée', false], ['Celle qui n\'a aucun accès au système', false],
  ], "On croise dépendance, accès et maturité."),
  q('q6', 'Quelles sont les quatre étapes d\'un scénario opérationnel dans EBIOS RM ?', [
    ['Connaître, rentrer, trouver, exploiter', true], ['Prévenir, détecter, réagir, reprendre', false], ['Identifier, protéger, détecter, répondre', false], ['Planifier, faire, vérifier, agir', false],
  ], "Les autres listes sont la défense en profondeur, une partie d'un cadre de cybersécurité et la roue de Deming."),
  q('q7', 'Un vol de données personnelles est noté gravité 1 (« gêne de quelques heures »). Que faire ?', [
    ["Corriger la note selon l'échelle : la fuite de données personnelles y est grave", true], ['Laisser la note, le risque est déjà dans le registre', false], ['Baisser la vraisemblance pour compenser', false], ['Supprimer le risque', false],
  ], "Une gravité sous-estimée cache le risque en bas de la grille."),
  qm('q8', 'Que doit porter chaque ligne du registre des risques ? (plusieurs réponses)', [
    ['Un propriétaire nommé', true], ['Une décision de traitement', true], ['Des mesures avec responsable et échéance, ou la référence de la décision d\'acceptation', true], ['Le nom de la personne qui a découvert le risque', false],
  ], "Ce sont les éléments qui permettent de suivre et de rendre compte."),
  q('q9', "Un risque élevé est noté « accepté », sans référence de décision. Qu'en dire ?", [
    ["Il n'est pas accepté tant que l'autorité prévue ne l'a pas décidé par écrit", true], ['Il est accepté, c\'est écrit dans le registre', false], ['La RSSI peut l\'accepter à la place', false], ['Il faut le supprimer du registre', false],
  ], "Chez Logivia, seul le comité de direction peut accepter un risque élevé, par écrit."),
  q('q10', 'Quand faut-il refaire l\'analyse de risque du portail ?', [
    ['Quand le périmètre change (ouverture aux destinataires, nouvel hébergeur), et régulièrement', true], ['Jamais, une fois suffit', false], ['Seulement après un incident', false], ['À chaque mise à jour du portail', false],
  ], "Les scénarios opérationnels se revoient plus souvent que les stratégiques ; un changement de périmètre déclenche une revue."),
]);

export default {
  id: 'g2-analyser-les-risques',
  titre: 'Analyser les risques avec EBIOS Risk Manager',
  resume: "Les cinq ateliers d'EBIOS RM appliqués au portail de suivi des colis de Logivia : périmètre, valeurs métier et événements redoutés, socle, sources de risque, écosystème et scénarios stratégiques, scénarios opérationnels, puis traitement et risque résiduel. TP : remettre en ordre le registre des risques avant un comité.",
  objectifs: [
    'Cadrer une analyse de risque : périmètre, valeurs métier, biens supports, événements redoutés, socle',
    'Retenir les sources de risque pertinentes et repérer les parties prenantes dangereuses',
    "Décrire un scénario stratégique et un scénario opérationnel",
    'Tenir un registre des risques et préparer les décisions à demander',
  ],
  activites: [cadrage, menaces, traitement, ateliers, tp, revision, qz],
};
