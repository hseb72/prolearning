import { lecon, texte, encadre, approfondir, refs, q, qm, vf, quiz, fiches, association, ordre } from '../cyber-fondamentaux/h.mjs';

const modeles = lecon('organiser-les-droits', 'Organiser les droits : rôles, attributs et revues', 11, [
  texte(`
Une fois la personne authentifiée, reste à décider ce qu'elle peut faire. Chez Logivia, les droits ont longtemps été accordés « comme Untel » : on copiait les droits d'un collègue. Résultat : personne ne sait plus pourquoi tel salarié peut modifier les tarifs.

### Des droits par rôle

Le **contrôle d'accès par rôle** ([[RBAC]]) regroupe les droits par **métier** : « préparateur de commandes », « comptable fournisseurs », « responsable d'entrepôt ». Chaque personne reçoit un ou plusieurs rôles, et ce sont les rôles qui portent les droits.

- On accorde des droits à des **groupes** ou des **rôles**, jamais nominativement : à l'arrivée, on donne le rôle ; au départ ou à la mobilité, on le retire, et tous les droits suivent.
- Les rôles sont définis avec les **métiers** : c'est le responsable de la comptabilité qui sait ce dont un comptable a besoin, pas l'équipe informatique.
- Gare à l'**explosion des rôles** : un rôle par personne revient à ne pas avoir de rôles. Une dizaine de rôles bien pensés vaut mieux que deux cents.

Le **contrôle d'accès par attributs** (*ABAC*) va plus loin : la décision tient compte d'**attributs** de la personne, de la ressource et du contexte. « Un responsable d'entrepôt voit les commandes **de son site** » ; « un virement de plus de 10 000 € demande un second validateur ». Les applications combinent souvent les deux.

### Le propriétaire décide, l'informatique applique

Chaque application ou ensemble de données a un **propriétaire** métier : Sophie Lambert pour la comptabilité, Claire Dubois pour la paie. C'est lui qui **valide** les demandes d'accès et qui **revoit** régulièrement qui a accès. L'équipe informatique applique et outille.

### Les revues d'accès

Une **[[revue des accès]]** consiste à présenter au propriétaire la liste des personnes qui ont accès à son application, pour qu'il **confirme** ou **retire** chaque accès. Elle rattrape tout ce que le cycle de vie a raté (module 1).

Pour qu'elle serve à quelque chose :

- fréquence adaptée au risque : chaque trimestre pour la paie, les virements et les comptes à privilèges, chaque année pour le reste ;
- une liste **lisible** : des noms, des services, des rôles parlants, et les anomalies mises en évidence (droits sans rôle, comptes inactifs depuis 90 jours, conflits) ;
- une trace de la décision, et des retraits **effectivement appliqués**.

Le piège : le propriétaire qui reçoit 400 lignes et clique « tout valider ». Mieux vaut lui présenter les **changements** depuis la dernière revue et les **anomalies**.`),
  encadre('a_retenir', 'À retenir', `
- Des droits par rôle métier, accordés à des groupes, jamais copiés d'un collègue.
- ABAC : la décision tient compte d'attributs (site, montant, contexte).
- Le propriétaire métier valide et revoit ; l'informatique applique.
- Revues d'accès régulières, lisibles, centrées sur les changements et les anomalies, suivies d'effet.`),
  refs('nist-rbac', 'anssi-hygiene'),
]);

const separation = lecon('privileges-et-separation', 'Séparation des tâches et comptes à privilèges', 11, [
  texte(`
### La séparation des tâches

Certaines combinaisons de droits permettent à une seule personne de commettre **et** de dissimuler une fraude. La **[[séparation des tâches]]** les interdit :

| Droit A | Droit B | Ce qu'une seule personne pourrait faire |
|---|---|---|
| Modifier les coordonnées bancaires d'un fournisseur | Valider les paiements | Mettre son propre RIB, puis payer |
| Saisir une facture | Valider son paiement | Payer une fausse facture |
| Créer un salarié dans la paie | Valider la paie | Payer un salarié fictif |
| Administrer l'application | Utiliser ses fonctions métier | Se donner n'importe quel droit, puis s'en servir |

Les incompatibilités sont écrites, contrôlées à **l'attribution** (on ne peut pas accorder le second droit) et à **la revue** (on cherche les cumuls). Quand une petite équipe ne permet pas la séparation, on **compense** : double validation au-delà d'un montant, contrôle a posteriori par une autre personne, journal relu.

Vous avez vu dans « Fondamentaux » la fraude au faux fournisseur : elle réussit d'autant mieux que la même personne peut changer un RIB et valider le paiement.

### Les comptes à privilèges

Un **[[compte à privilèges]]** peut modifier le système lui-même : administrateur de l'annuaire, des serveurs, de la messagerie en ligne, du fournisseur d'identité, des sauvegardes ; mais aussi administrateur fonctionnel d'une application de paie. Ce sont les comptes que les attaquants cherchent. On les gère à part (*PAM*, *privileged access management*) :

- un **inventaire** tenu à jour, y compris dans les services en ligne ;
- des comptes **nominatifs** et séparés du compte de tous les jours (formation « Durcir les systèmes ») ;
- l'authentification la plus forte (clés FIDO2) ;
- les mots de passe des comptes partagés qui subsistent (comptes intégrés, équipements) dans un **coffre**, sortis pour une intervention et **changés** après ;
- l'**[[accès juste-à-temps]]** : on n'est pas administrateur en permanence, on demande l'élévation pour une durée limitée, avec un motif, éventuellement une validation ;
- les sessions d'administration passent par un **bastion** qui les enregistre (formation « Réseaux et protocoles »).

### Les comptes de service et les secrets

Les applications aussi ont des identités : un compte pour se connecter à la base, une clé pour appeler une API. Ces **identités non humaines** sont souvent plus nombreuses que les salariés, et moins surveillées. Chacune a un **propriétaire**, les droits minimaux, un secret rangé dans un coffre et **changé** régulièrement, et une date de revue. La formation « Cryptographie appliquée » détaille la gestion des secrets.`),
  encadre('cas', 'Chez Logivia : douze administrateurs de la messagerie', `
L'inventaire des comptes à privilèges de Nadia révèle douze administrateurs globaux de la messagerie en ligne, dont deux anciens prestataires et le compte d'un stagiaire « pour l'aider à configurer son téléphone ». Il en reste trois, avec des comptes d'administration dédiés, des clés FIDO2, et une élévation juste-à-temps de quatre heures au plus. Plus deux comptes de secours, au coffre.`),
  encadre('a_retenir', 'À retenir', `
- Séparation des tâches : pas de cumul de droits qui permette de commettre et de cacher une fraude ; sinon, une compensation (double validation, contrôle a posteriori).
- Comptes à privilèges : inventaire, comptes dédiés, clés FIDO2, coffre, juste-à-temps, sessions enregistrées.
- Identités non humaines : un propriétaire, des droits minimaux, un secret au coffre et changé.`),
  approfondir('Les recommandations sur l\'administration', `
Les recommandations de l'ANSSI relatives à l'administration sécurisée des systèmes d'information décrivent l'environnement d'administration dédié, les comptes d'administration, les bastions et la traçabilité des actions. Elles s'appliquent aussi aux consoles d'administration des services en ligne, souvent oubliées.

Le modèle de contrôle d'accès par rôle a été formalisé par le NIST, qui en a fait une norme. Il distingue notamment la séparation des tâches **statique** (deux rôles ne peuvent jamais être attribués à la même personne) et **dynamique** (deux rôles ne peuvent pas être actifs dans la même session ou sur la même opération).`, ['anssi-admin', 'nist-rbac']),
]);

const demande = ordre('demande-d-acces', "Une demande d'accès, dans l'ordre", 3,
  "Nina, comptable, a besoin d'accéder au module des fournisseurs. Remettez dans l'ordre le circuit prévu chez Logivia.", [
    'Nina demande le rôle « comptable fournisseurs » dans l\'outil de demandes, avec un motif',
    'Sa responsable confirme le besoin',
    "Sophie Lambert, propriétaire de l'application, valide, après le contrôle automatique des incompatibilités",
    'Le rôle est attribué automatiquement par le groupe correspondant dans l\'annuaire',
    'Le rôle apparaîtra dans la prochaine revue des accès de Sophie Lambert',
  ], "Le besoin est confirmé par la responsable, l'accès accordé par la propriétaire, les incompatibilités contrôlées avant l'attribution, et la revue rattrape ce qui aurait changé depuis.");

const droits = `personne;service;roles
Sophie Lambert;Direction financiere;Valider paiements, Modifier fournisseurs (RIB)
Thomas Garnier;Comptabilite;Saisir factures, Valider paiements
Nina Royer;Comptabilite;Saisir factures
Lucas Martin;Comptabilite;Modifier fournisseurs (RIB)
Julien Roche;Informatique;Administrer, Valider paiements
interface-banque;Compte de service;Modifier fournisseurs (RIB), Exporter paiements
Ines Benoit;Paie (partie le 15/11/2026);Saisir factures
`;

const regles = `REGLES DE SEPARATION DES TACHES - logiciel de gestion, module Finances
(validees par Sophie Lambert, proprietaire, le 3 novembre 2026)

Incompatibilites : une meme personne ne peut pas cumuler
  R1  Modifier fournisseurs (RIB)  et  Valider paiements
  R2  Saisir factures              et  Valider paiements
  R3  Administrer                  et  tout role metier

Compensation acceptee quand l'effectif ne permet pas la separation :
  - double validation des paiements de plus de 5 000 EUR par une seconde personne
  - controle mensuel, par une autre personne, du journal des modifications de RIB

Comptes de service : droits strictement necessaires a l'interface,
pas de role de saisie ou de validation.
`;

const tp = {
  id: 'tp-separation-des-taches',
  type: 'pratique',
  titre: 'TP : revoir les droits du module Finances',
  dureeEstimeeMinutes: 20,
  objectif: "À la fin de ce TP, vous saurez **mener la revue des accès** d'une application sensible : repérer les **conflits de séparation des tâches**, les **comptes qui n'ont plus lieu d'être** et les **droits excessifs** d'un compte de service, puis proposer pour chacun une décision argumentée et, si besoin, une compensation.",
  environnement: "- Un tableur ou un éditeur de texte.\n- `droits-finances.csv` : l'export des rôles du module Finances du logiciel de gestion de Logivia, au 1er décembre 2026.\n- `regles-separation.txt` : les règles d'incompatibilité validées par la propriétaire de l'application, Sophie Lambert.\n- Contexte : l'interface avec la banque n'a besoin que d'exporter les paiements validés. Julien Roche administre l'application ; il avait reçu un rôle de validation pour tester une mise à jour en mars.\n- Toutes les personnes et données sont fictives.",
  fichiers: [
    { nom: 'droits-finances.csv', langage: 'texte', description: 'Les rôles de chaque compte dans le module Finances.', contenu: droits },
    { nom: 'regles-separation.txt', langage: 'texte', description: 'Les règles de séparation des tâches du module Finances.', contenu: regles },
  ],
  etapes: [
    {
      titre: 'Chercher les cumuls interdits',
      markdown: "Pour chaque ligne de `droits-finances.csv`, comparez les rôles aux incompatibilités R1, R2 et R3 de `regles-separation.txt`. Notez chaque conflit avec la règle enfreinte.",
      resultat: "Trois conflits : Sophie Lambert (R1 : RIB et validation), Thomas Garnier (R2 : saisie et validation), Julien Roche (R3 : administration et rôle métier).",
    },
    {
      titre: 'Chercher les comptes qui ne devraient plus être là',
      markdown: "Repérez les comptes dont la situation de la personne ne justifie plus l'accès.",
      resultat: "Inès Benoit est partie le 15 novembre : son compte ne devrait plus avoir de rôle, et devrait être désactivé.",
    },
    {
      titre: 'Examiner le compte de service',
      markdown: "Comparez les rôles du compte `interface-banque` à son besoin réel, décrit dans la partie « Prérequis », et aux règles sur les comptes de service.",
      resultat: "`interface-banque` peut **modifier les RIB** des fournisseurs, alors qu'il n'a besoin que d'exporter les paiements. Si son secret fuitait, un attaquant pourrait changer un RIB sans passer par personne.",
    },
    {
      titre: 'Décider, et compenser quand il le faut',
      markdown: "Pour chaque anomalie, proposez une **décision** : retirer un rôle, désactiver, ou garder avec une **compensation** prévue par les règles. Justifiez en une phrase.",
      resultat: "Votre tableau compte six lignes : trois conflits, un ancien salarié, un compte de service, et, pour le conflit qu'on garde, la compensation qui l'accompagne.",
    },
  ],
  verification: [
    { id: 'v1', texte: "J'ai trouvé les trois conflits de séparation des tâches et la règle enfreinte pour chacun" },
    { id: 'v2', texte: "J'ai repéré le compte de la personne partie" },
    { id: 'v3', texte: "J'ai retiré au compte de service le droit de modifier les RIB" },
    { id: 'v4', texte: "J'ai retiré à l'administrateur son rôle de validation, accordé pour un test" },
    { id: 'v5', texte: "Pour le conflit que je garde, j'ai prévu la compensation qui l'accompagne" },
  ],
  solution: {
    titre: 'Les décisions attendues',
    markdown: "| Compte | Anomalie | Décision |\n|---|---|---|\n| Thomas Garnier | R2 : saisit et valide | Retirer « Valider paiements » : Sophie Lambert valide, et la comptabilité saisit |\n| Julien Roche | R3 : administre et valide | Retirer « Valider paiements » : un droit de test se retire après le test, et un administrateur n'a pas de rôle métier |\n| Sophie Lambert | R1 : modifie les RIB et valide | Retirer « Modifier fournisseurs (RIB) », puisque Lucas Martin le tient déjà. Si elle doit le garder, appliquer les deux compensations : double validation au-delà de 5 000 €, contrôle mensuel du journal des RIB par une autre personne |\n| Inès Benoit | Partie le 15 novembre | Retirer le rôle, désactiver le compte ; vérifier qu'il n'a pas servi depuis son départ |\n| interface-banque | Peut modifier les RIB | Retirer « Modifier fournisseurs (RIB) » ; garder « Exporter paiements » seulement ; vérifier dans le journal qu'aucun RIB n'a été modifié par ce compte ; ranger son secret au coffre et le changer |\n| Nina Royer, Lucas Martin | Aucune | Confirmer |\n\n**Pourquoi Sophie et pas un autre ?** Une directrice financière a souvent besoin de voir et de corriger un RIB. Mais c'est justement le compte qu'un fraudeur viserait : le cumul se retire s'il n'est pas indispensable, et se compense s'il l'est.\n\n**Après la revue** : vérifier que les retraits ont été **appliqués** (un nouvel export), et ajouter au circuit de demande un contrôle automatique des incompatibilités pour que ces cumuls ne reviennent pas.",
  },
  nettoyage: "Rien à remettre en état : les fichiers sont fictifs.",
  references: ['nist-rbac'],
};

const revision = fiches('fiches-i4', [
  ['RBAC', 'Des droits regroupés par rôle métier, attribués à des groupes, jamais copiés d\'un collègue.'],
  ['ABAC', 'Une décision qui tient compte d\'attributs : site, montant, contexte.'],
  ['Qui décide des accès ?', "Le propriétaire métier de l'application ; l'informatique applique."],
  ['Une bonne revue des accès', 'Régulière, lisible, centrée sur les changements et les anomalies, suivie d\'effet.'],
  ['Séparation des tâches', 'Interdire les cumuls qui permettent de commettre et de cacher une fraude.'],
  ['Si la séparation est impossible', 'Compenser : double validation, contrôle a posteriori par une autre personne.'],
  ['Compte à privilèges', 'Peut modifier le système : inventaire, compte dédié, FIDO2, coffre, juste-à-temps.'],
  ['Accès juste-à-temps', 'Une élévation demandée pour une durée limitée, avec un motif.'],
  ['Identités non humaines', 'Comptes de service, clés d\'API : un propriétaire, des droits minimaux, un secret changé.'],
]);

const qz = quiz('quiz-i4', 'Quiz du module 4', 8, [
  q('q1', "Une nouvelle comptable arrive. Comment lui attribuer ses droits ?", [
    ['Lui donner le rôle « comptable fournisseurs », défini avec le métier', true], ['Copier les droits de sa collègue', false], ['Lui donner tous les droits, puis retirer ce qui gêne', false], ["Attendre qu'elle demande chaque droit", false],
  ], "Copier les droits d'un collègue recopie aussi ses droits accumulés."),
  q('q2', "« Un responsable d'entrepôt ne voit que les commandes de son site » : de quel modèle relève cette règle ?", [
    ['Du contrôle par attributs (ABAC)', true], ['Du contrôle par rôle seul (RBAC)', false], ['De la séparation des tâches', false], ["De l'authentification unique", false],
  ], "La décision dépend d'un attribut de la personne (son site) et de la ressource (le site de la commande)."),
  q('q3', "Qui doit valider une demande d'accès au logiciel de paie ?", [
    ['La propriétaire métier de la paie', true], ["L'équipe informatique seule", false], ['Le demandeur', false], ['N\'importe quel manager', false],
  ], "C'est le propriétaire qui sait qui a besoin de quoi ; l'informatique applique."),
  vf('q4', "Une revue des accès est réussie quand le propriétaire a validé toutes les lignes.", false, "Elle réussit quand les accès injustifiés sont retirés, et les retraits appliqués. Valider 400 lignes en un clic ne revoit rien."),
  qm('q5', "Quels cumuls la séparation des tâches interdit-elle ? (plusieurs réponses)", [
    ['Modifier les RIB des fournisseurs et valider les paiements', true], ['Saisir une facture et valider son paiement', true], ["Administrer l'application et valider les paiements", true], ['Saisir des factures et consulter les fournisseurs', false],
  ], "Chacun de ces cumuls permet de commettre une fraude et de la cacher."),
  q('q6', "Une petite équipe ne permet pas de séparer saisie et validation. Que faire ?", [
    ['Compenser : double validation au-delà d\'un montant, contrôle a posteriori par une autre personne', true], ['Accepter le risque sans rien faire', false], ['Supprimer le contrôle des paiements', false], ['Partager un compte entre deux personnes', false],
  ], "La compensation remet un second regard là où la séparation est impossible."),
  q('q7', "Qu'est-ce que l'accès juste-à-temps ?", [
    ["Une élévation de droits demandée pour une durée limitée, avec un motif", true], ['Un accès accordé à l\'heure pile', false], ['Un mot de passe valable une minute', false], ['Un accès aux heures ouvrées', false],
  ], "On n'est pas administrateur en permanence : la fenêtre d'exposition se réduit."),
  q('q8', "Le compte de service d'une interface bancaire peut modifier les RIB des fournisseurs alors qu'il n'exporte que les paiements. Quel est le risque ?", [
    ["Si son secret fuite, un attaquant change un RIB sans passer par personne", true], ['Aucun, c\'est un compte technique', false], ["L'interface sera plus lente", false], ['Le compte expirera plus vite', false],
  ], "Les identités non humaines suivent aussi le moindre privilège."),
  q('q9', "Pourquoi un administrateur de l'application ne doit-il pas avoir de rôle métier ?", [
    ['Il pourrait se donner n\'importe quel droit, puis s\'en servir', true], ['Il n\'en a pas le temps', false], ['Les rôles métier sont réservés aux managers', false], ['Ce n\'est pas un problème', false],
  ], "Administrer et utiliser sont des tâches à séparer."),
  q('q10', "Que faut-il faire après une revue des accès ?", [
    ['Vérifier que les retraits décidés ont bien été appliqués', true], ['Archiver le rapport et attendre la prochaine', false], ['Supprimer les journaux', false], ['Rien', false],
  ], "Une décision non appliquée ne protège rien : un nouvel export le vérifie."),
]);

export default {
  id: 'i4-droits-et-privileges',
  titre: 'Droits, séparation des tâches et privilèges',
  resume: "Organiser les droits par rôle (RBAC) et par attributs (ABAC), faire décider les propriétaires métiers, mener des revues d'accès utiles. Interdire les cumuls de droits qui permettent la fraude, ou les compenser. Gérer les comptes à privilèges (inventaire, coffre, juste-à-temps, sessions enregistrées) et les identités non humaines. TP : revoir les droits du module Finances.",
  objectifs: [
    'Organiser des droits par rôles métiers et expliquer l\'apport des attributs',
    "Mener une revue des accès utile avec le propriétaire d'une application",
    'Repérer les conflits de séparation des tâches et proposer une compensation',
    'Décrire la gestion des comptes à privilèges et des identités non humaines',
  ],
  activites: [modeles, separation, demande, tp, revision, qz],
};
