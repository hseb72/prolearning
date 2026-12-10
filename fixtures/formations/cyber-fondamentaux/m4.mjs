import { lecon, texte, encadre, approfondir, refs, q, qm, vf, quiz, fiches, association } from './h.mjs';

const evaluer = lecon('evaluer-un-risque', 'Évaluer un risque : gravité et vraisemblance', 10, [
  texte(`
Au module 1, vous avez vu qu'un risque se mesure par sa **gravité** et sa **vraisemblance**. Ce module montre comment s'en servir pour décider, avec un minimum de méthode et sans tableur géant.

### Des échelles simples

On note chaque grandeur sur une échelle courte, définie **avec les métiers**, pour que tout le monde l'interprète de la même façon. Par exemple, chez Logivia :

| Niveau | Gravité | Vraisemblance |
|---|---|---|
| 1 | **Mineure** : gêne de quelques heures, sans conséquence client | **Peu vraisemblable** : jamais vu dans le secteur |
| 2 | **Significative** : retards de livraison d'une journée, réclamations | **Vraisemblable** : déjà arrivé à d'autres |
| 3 | **Grave** : plusieurs jours d'arrêt, fuite de données personnelles, sanctions possibles | **Très vraisemblable** : arrive régulièrement dans le secteur |
| 4 | **Critique** : survie de l'entreprise en jeu | **Quasi certain** : déjà arrivé chez nous ou tentatives observées |

### La grille des risques

On place chaque risque dans une grille. Plus il est en haut à droite, plus il est prioritaire.

**Schéma : la grille gravité × vraisemblance de Logivia, avec trois risques placés.**

\`\`\`text

 Gravité
  4 │     │     │ R1  │     │
  3 │     │ R3  │     │     │
  2 │     │     │ R2  │     │
  1 │     │     │     │     │
    └─────┴─────┴─────┴─────┘
       1     2     3     4
         Vraisemblance

 R1 rançongiciel par le VPN
 R2 fraude au faux RIB
 R3 fuite des adresses
    du portail
\`\`\`

- **R1, rançongiciel par le VPN sans double facteur** : gravité 4, vraisemblance 3.
- **R2, fraude au faux RIB** : gravité 2 (quelques dizaines de milliers d'euros), vraisemblance 3 (tentatives reçues chaque mois).
- **R3, fuite des adresses des destinataires par une faille du portail** : gravité 3, vraisemblance 2.`),
  encadre('attention', 'Une grille aide à décider, elle ne décide pas', `
Les notes restent des estimations. L'intérêt de la grille est de **comparer** les risques entre eux et d'en **discuter** avec les personnes qui connaissent les métiers. Deux risques notés pareil peuvent mériter des décisions différentes ; c'est à la direction de trancher, en connaissance de cause.`),
  texte(`
### Deux approches complémentaires

- **L'approche par la conformité** : on applique un socle de bonnes pratiques reconnues (le guide d'hygiène de l'ANSSI, les mesures de l'ISO 27001…). Elle couvre l'essentiel rapidement.
- **L'approche par les scénarios** : on imagine, avec les métiers, comment un attaquant précis pourrait atteindre un bien essentiel précis, et on vérifie que les mesures l'en empêchent.

La méthode [[EBIOS RM]] de l'ANSSI combine les deux : elle commence par vérifier le **socle de sécurité**, puis étudie les **scénarios** les plus menaçants.`),
  encadre('a_retenir', 'À retenir', `
- Des échelles courtes (4 niveaux), définies avec les métiers.
- Une grille gravité × vraisemblance pour **comparer** et **prioriser**.
- Un socle de bonnes pratiques d'abord, des scénarios ensuite pour les risques les plus graves.`),
  approfondir('Les cinq ateliers d\'EBIOS Risk Manager', `
EBIOS Risk Manager, publiée par l'ANSSI en 2018, s'organise en cinq ateliers :

1. **Cadrage et socle de sécurité** : le périmètre, les valeurs métier (biens essentiels), les biens supports, les événements redoutés et l'état du socle de bonnes pratiques.
2. **Sources de risque** : qui pourrait attaquer, et avec quels objectifs.
3. **Scénarios stratégiques** : les chemins d'attaque vus de haut, y compris par l'**écosystème** (prestataires, partenaires, clients).
4. **Scénarios opérationnels** : le détail technique des chemins d'attaque les plus menaçants.
5. **Traitement du risque** : les mesures retenues, le risque résiduel et le suivi.

La formation « Gouvernance, risques et conformité » du cursus applique la méthode sur un cas complet.`, ['ebios-rm']),
]);

const traiter = lecon('traiter-un-risque', 'Traiter un risque : quatre options et la défense en profondeur', 10, [
  texte(`
Une fois un risque évalué, la direction choisit entre quatre options. Elles se combinent souvent.

| Option | Principe | Exemple chez Logivia |
|---|---|---|
| **Réduire** | Mettre en place des mesures qui diminuent la vraisemblance ou la gravité | Double authentification sur le VPN, sauvegardes immuables |
| **Transférer** | Faire porter une partie des conséquences par un tiers | Une assurance cyber ; un hébergeur avec des engagements contractuels |
| **Éviter** | Renoncer à l'activité ou à la technologie qui crée le risque | Fermer l'accès à distance à l'ancien serveur de fichiers plutôt que de le sécuriser |
| **Accepter** | Garder le risque tel quel, en le sachant | Un risque mineur dont la mesure coûterait plus cher que l'impact |

Trois précisions importantes :

- **Accepter** un risque est une décision légitime, à condition d'être **prise par la direction**, **écrite** et **revue** régulièrement. Ce qui n'est pas acceptable, c'est d'ignorer un risque sans le savoir.
- **Transférer** ne fait pas disparaître le risque : l'assurance indemnise une partie des pertes, elle ne relance pas les entrepôts. Et ses conditions comptent (voir l'encadré).
- Après le traitement, il reste un **risque résiduel**, que la direction accepte formellement.`),
  encadre('exemple', "L'assurance cyber et le dépôt de plainte", `
En France, depuis 2023, le code des assurances conditionne l'indemnisation des pertes liées à une cyberattaque au **dépôt d'une plainte dans les 72 heures** suivant la connaissance de l'attaque. C'est un détail qui compte le jour de la crise : il figure dans la procédure de gestion d'incident de Logivia (module 5).`),
  texte(`
### La défense en profondeur

Aucune mesure n'est parfaite. La [[défense en profondeur]] consiste à **superposer plusieurs barrières indépendantes**, de sorte que l'échec de l'une ne suffise pas à l'attaquant. On les organise souvent en quatre lignes :

**Schéma : les quatre lignes de la défense en profondeur.**

\`\`\`text

 1 PRÉVENIR
   double facteur, mises à
   jour, moindre privilège
        │ si ça passe
        ▼
 2 DÉTECTER
   alertes, journaux,
   signalements des salariés
        │ si ça passe
        ▼
 3 RÉAGIR
   isoler, couper les accès,
   cellule de crise
        │ si ça passe
        ▼
 4 REPRENDRE
   sauvegardes déconnectées,
   plan de reprise
\`\`\`

Reprenez l'attaque du module 2 : la double authentification aurait dû l'arrêter (prévenir) ; une alerte sur une connexion VPN un samedi depuis l'étranger l'aurait révélée (détecter) ; la coupure du compte l'aurait stoppée (réagir) ; des sauvegardes hors ligne auraient permis de repartir (reprendre).`),
  texte(`
### Quelques principes de conception

- **Moindre privilège** (module 3) : chaque compte n'a que les droits nécessaires.
- **Cloisonnement** : on sépare les réseaux et les systèmes, pour qu'une compromission ne se propage pas. Les terminaux de l'entrepôt n'ont pas besoin de voir le serveur de paie.
- **Sécurité dès la conception** : on pense la sécurité au début d'un projet, pas à la veille de la mise en production. C'est moins cher et plus efficace.
- **Ne jamais faire confiance par défaut** (on parle de *zero trust*) : être sur le réseau interne ne donne pas accès à tout ; chaque accès est vérifié selon l'identité, l'état de l'appareil et le besoin.`),
  encadre('a_retenir', 'À retenir', `
- Quatre options : **réduire, transférer, éviter, accepter**, souvent combinées.
- Accepter un risque : une décision de la direction, écrite et revue.
- **Défense en profondeur** : prévenir, détecter, réagir, reprendre.
- Principes : moindre privilège, cloisonnement, sécurité dès la conception, pas de confiance par défaut.`),
]);

const cadre = lecon('cadre-reglementaire', 'Le cadre : RGPD, NIS 2 et ISO 27001 en bref', 7, [
  texte(`
La sécurité n'est pas qu'une bonne pratique : plusieurs textes l'imposent. Ce panorama rapide vous aide à situer les obligations ; la formation « Gouvernance, risques et conformité » les détaille.

### Le RGPD

Le règlement général sur la protection des données (UE 2016/679) s'applique dès qu'on traite des **données personnelles**, comme les adresses des destinataires de Logivia. Deux articles concernent directement la sécurité :

- l'**article 32** impose des mesures de sécurité « appropriées » au risque ;
- l'**article 33** impose de notifier une **violation de données personnelles** à la CNIL **dans les 72 heures** après en avoir pris connaissance, sauf si elle ne présente pas de risque pour les personnes. Si le risque est élevé, les personnes concernées doivent aussi être informées (article 34).

### La directive NIS 2

La directive européenne [[NIS 2]] (UE 2022/2555) étend les obligations de cybersécurité à des milliers d'organisations de secteurs jugés importants (énergie, transports, santé, services numériques, services postaux et d'expédition, fabrication, administrations…), selon leur taille. Elle exige notamment :

- des **mesures de gestion des risques** (dont la sécurité de la chaîne d'approvisionnement, la double authentification, la gestion des incidents, la continuité d'activité) ;
- l'**implication de la direction**, qui approuve les mesures, en supervise la mise en œuvre et doit se former ;
- la **notification des incidents importants** à l'autorité : une alerte précoce dans les 24 heures, une notification dans les 72 heures, un rapport final dans le mois.

Chaque pays la transpose dans sa loi ; en France, l'autorité compétente est l'ANSSI.

### ISO/IEC 27001

C'est la norme internationale des **systèmes de management de la sécurité de l'information** ([[SMSI]]). Elle ne prescrit pas une liste d'outils : elle demande une démarche organisée (analyser les risques, choisir des mesures, les appliquer, les contrôler, s'améliorer), qui peut être **certifiée** par un organisme indépendant. Son annexe A propose 93 mesures de référence.`),
  encadre('cas', 'Chez Logivia', `
Nadia Benali a demandé au service juridique de vérifier si Logivia entre dans le champ de NIS 2, au titre du transport et de l'expédition de colis. En attendant la réponse, elle s'appuie sur les mesures exigées par la directive, qui recoupent le guide d'hygiène de l'ANSSI : elles sont utiles de toute façon. Côté RGPD, la procédure de gestion d'incident prévoit désormais d'alerter la déléguée à la protection des données dès qu'un incident touche des données personnelles.`),
  encadre('a_retenir', 'À retenir', `
- **RGPD** : sécurité appropriée, et notification d'une violation de données personnelles à la CNIL dans les **72 heures**.
- **NIS 2** : gestion des risques, responsabilité de la direction, notification des incidents importants (**24 h, 72 h, un mois**).
- **ISO 27001** : une démarche de management de la sécurité, certifiable.
- Le jour d'un incident, les délais courent : il faut savoir qui prévenir.`),
  approfondir('Les textes officiels', `
Les textes du RGPD et de la directive NIS 2 sont disponibles en français sur EUR-Lex, le site officiel du droit de l'Union européenne. La CNIL explique la procédure de notification d'une violation de données et propose un formulaire en ligne. Le site de l'ANSSI présente l'état de la transposition de NIS 2 en France et un outil pour savoir si une organisation est concernée.

La norme ISO/IEC 27001:2022 est payante ; sa page de présentation sur le site de l'ISO en résume le contenu.`, ['rgpd', 'nis2', 'cnil-violation', 'iso-27001']),
]);

const options = association('choisir-une-option', 'Quelle option de traitement ?', 3,
  'Associez chaque décision de Logivia à l\'option de traitement du risque qu\'elle illustre.', [
    ['Activer la double authentification sur le VPN', 'Réduire'],
    ['Souscrire une assurance cyber', 'Transférer'],
    ["Débrancher d'Internet l'ancien serveur de fichiers que plus personne n'utilise", 'Éviter'],
    ["Garder une imprimante ancienne au service courrier, après une décision écrite de la direction", 'Accepter'],
  ], "Réduire agit sur la vraisemblance ou la gravité ; transférer fait porter une partie des conséquences par un tiers ; éviter supprime l'activité à risque ; accepter garde le risque, en connaissance de cause et par écrit.");

const arbitrages = {
  id: 'logivia-arbitrages',
  type: 'scenario',
  titre: 'Logivia : arbitrer avec un budget limité',
  dureeEstimeeMinutes: 6,
  contexte: "Nadia Benali a recensé une dizaine de risques. La direction lui accorde un budget et des jours de travail de Julien Roche pour le semestre, mais pas assez pour tout traiter. Vous l'aidez à préparer les arbitrages qu'elle présentera au comité de direction. Rappel : le VPN n'a pas encore de double authentification pour les prestataires, les sauvegardes partent sur un NAS accessible par le compte administrateur, et les terminaux de l'entrepôt tournent sous un système en fin de vie.",
  debut: 'n1',
  noeuds: {
    n1: {
      texte: "Premier arbitrage. Trois projets se disputent les premières semaines de Julien. Lequel passe en premier ?",
      choix: [
        { texte: "La double authentification sur le VPN pour les comptes des prestataires, qui en sont encore dépourvus", points: 2, retour: "Oui. Le VPN est exposé à Internet, c'est la porte d'entrée de l'attaque du module 2, et la mesure est rapide à mettre en œuvre. Gravité critique, vraisemblance élevée : en haut à droite de la grille.", suivant: 'n2' },
        { texte: "La refonte complète du site vitrine, qui a un design daté", points: 0, retour: "Ce n'est pas un sujet de sécurité. Le site vitrine ne porte pas de bien essentiel critique ; le VPN, si.", suivant: 'n2' },
        { texte: "L'achat d'un outil de surveillance du réseau très complet", points: 1, retour: "La détection est utile, mais sans personne pour lire les alertes, un outil complexe sert peu. Et il ne ferme pas la porte la plus évidente : le VPN sans double facteur.", suivant: 'n2' },
      ],
    },
    n2: {
      texte: "Deuxième arbitrage. Les terminaux de l'entrepôt fonctionnent sous un système qui ne reçoit plus de correctifs. Les remplacer coûte cher et prendra un an. Que proposez-vous d'ici là ?",
      choix: [
        { texte: "Rien : ils fonctionnent, et personne ne s'en servirait pour attaquer", points: 0, retour: "Un système sans correctifs accumule des failles connues. S'il communique avec le reste du réseau, il peut servir de relais à un attaquant. Ignorer le risque n'est pas l'accepter.", suivant: 'n3' },
        { texte: "Les isoler dans un réseau séparé, limité aux seuls échanges avec le logiciel de gestion d'entrepôt, en attendant leur remplacement", points: 2, retour: "C'est une réduction du risque par **cloisonnement**, en attendant la solution définitive. Le risque résiduel est documenté et accepté par la direction jusqu'au remplacement.", suivant: 'n3' },
        { texte: "Les débrancher tous dès demain", points: 0, retour: "Éviter le risque en arrêtant l'activité de l'entrepôt aurait un impact bien plus grave que le risque lui-même. Une mesure doit rester proportionnée.", suivant: 'n3' },
      ],
    },
    n3: {
      texte: "Troisième arbitrage. Il reste un risque : une imprimante réseau ancienne au service courrier, sans données sensibles, dont la mise en conformité coûterait plus cher qu'elle. Bertrand Muller propose de « ne rien faire ». Comment le formaliser ?",
      choix: [
        { texte: "Ne rien écrire : c'est un détail", points: 0, retour: "Même un petit risque accepté doit être tracé, avec sa justification et une date de revue. Sinon, personne ne saura qu'il a été accepté, ni pourquoi.", suivant: 'fin' },
        { texte: "Inscrire au registre des risques une acceptation signée par la direction, avec sa justification et une date de revue", points: 2, retour: "C'est une acceptation en bonne et due forme : décidée par la direction, écrite, revue. Le registre montrera aussi, en cas d'audit, que le risque était connu.", suivant: 'fin' },
        { texte: "Transférer le risque au fabricant de l'imprimante", points: 0, retour: "Le fabricant ne s'est engagé à rien : on ne transfère un risque qu'à un tiers qui l'accepte (assureur, prestataire sous contrat).", suivant: 'fin' },
      ],
    },
  },
  paliers: [
    { minPoints: 6, etoiles: 3, message: "Excellent : vos arbitrages sont proportionnés, priorisés et documentés." },
    { minPoints: 3, etoiles: 2, message: "Bonne base. Relisez les quatre options de traitement et la notion de cloisonnement." },
    { minPoints: 0, etoiles: 1, message: "Relisez les leçons « Évaluer un risque » et « Traiter un risque », puis rejouez." },
  ],
};

const revision = fiches('fiches-c4', [
  ['Une bonne échelle de risque', 'Courte (4 niveaux), définie **avec les métiers**, pour la gravité comme pour la vraisemblance.'],
  ['À quoi sert la grille des risques ?', 'À **comparer** et **prioriser**. Elle aide à décider ; la direction décide.'],
  ['Les quatre options de traitement', '**Réduire, transférer, éviter, accepter.**'],
  ['Accepter un risque, correctement', 'Décision de la **direction**, **écrite**, avec une date de **revue**.'],
  ['Les quatre lignes de la défense en profondeur', '**Prévenir, détecter, réagir, reprendre.**'],
  ['Cloisonnement', 'Séparer réseaux et systèmes pour qu\'une compromission ne se propage pas.'],
  ['Violation de données personnelles', 'Notification à la **CNIL** dans les **72 heures** (RGPD, article 33), sauf absence de risque.'],
  ['NIS 2 : délais de notification', 'Alerte précoce **24 h**, notification **72 h**, rapport final **un mois**.'],
  ['Assurance cyber en France', "Indemnisation conditionnée à un **dépôt de plainte dans les 72 heures**."],
]);

const qz = quiz('quiz-c4', 'Quiz du module 4', 8, [
  q('q1', "Dans la grille de Logivia, quel risque est le plus prioritaire ?", [
    ['Le rançongiciel par le VPN (gravité 4, vraisemblance 3)', true], ['La fraude au faux RIB (gravité 2, vraisemblance 3)', false], ['La fuite des adresses du portail (gravité 3, vraisemblance 2)', false], ["Ils sont équivalents", false],
  ], "C'est le plus haut à droite de la grille : le plus grave et l'un des plus vraisemblables."),
  q('q2', "Qui doit définir les échelles de gravité ?", [
    ["Les responsables sécurité, avec les métiers qui connaissent les conséquences réelles", true], ['Le fournisseur de l\'outil de sécurité', false], ["L'administrateur réseau seul", false], ['Un auditeur externe, une fois pour toutes', false],
  ], "La gravité dépend des conséquences pour l'activité : seuls les métiers peuvent dire ce que coûte un jour d'arrêt ou une fuite."),
  q('q3', "Logivia souscrit une assurance cyber. Quelle option de traitement est-ce ?", [
    ['Transférer', true], ['Réduire', false], ['Éviter', false], ['Accepter', false],
  ], "Une partie des conséquences financières est portée par l'assureur. L'activité, elle, reste à l'arrêt pendant la crise : le transfert ne remplace pas la réduction."),
  vf('q4', "Accepter un risque sans le traiter est toujours une faute.", false, "C'est une décision légitime si elle est prise par la direction, en connaissance de cause, écrite et revue. Ce qui est une faute, c'est d'ignorer un risque."),
  qm('q5', "Quelles sont les lignes de la défense en profondeur ? (plusieurs réponses)", [
    ['Prévenir', true], ['Détecter', true], ['Réagir', true], ['Reprendre', true], ['Externaliser', false],
  ], "Prévenir, détecter, réagir, reprendre : quatre lignes indépendantes, pour qu'une seule défaillance ne suffise pas à l'attaquant."),
  q('q6', "Les terminaux de l'entrepôt tournent sous un système en fin de vie qu'on ne peut pas remplacer avant un an. Quelle mesure transitoire est la plus adaptée ?", [
    ["Les isoler dans un réseau séparé, limité aux échanges nécessaires", true], ['Ne rien faire tant qu\'ils fonctionnent', false], ['Les arrêter immédiatement', false], ['Changer leur fond d\'écran pour rappeler les consignes', false],
  ], "Le cloisonnement limite ce qu'un attaquant pourrait faire depuis ces terminaux, sans arrêter l'activité."),
  q('q7', "Selon le RGPD, dans quel délai une violation de données personnelles présentant un risque doit-elle être notifiée à la CNIL ?", [
    ['72 heures après en avoir pris connaissance', true], ['24 heures après l\'attaque', false], ['Un mois', false], ["Aucun délai n'est fixé", false],
  ], "L'article 33 du RGPD fixe 72 heures, à compter du moment où l'organisation a connaissance de la violation.", ['rgpd']),
  q('q8', "Que prévoit NIS 2 pour un incident important ?", [
    ['Une alerte précoce sous 24 h, une notification sous 72 h, un rapport final sous un mois', true], ['Une notification unique, sous 72 h', false], ["Une déclaration annuelle de tous les incidents", false], ['Rien, la notification est facultative', false],
  ], "Les trois étapes permettent à l'autorité d'agir vite, puis d'avoir une analyse complète.", ['nis2']),
  q('q9', "Que signifie le principe « ne jamais faire confiance par défaut » (*zero trust*) ?", [
    ["Être sur le réseau interne ne donne pas accès à tout : chaque accès est vérifié", true], ['Ne faire confiance à aucun collègue', false], ['Interdire tout accès à distance', false], ['Chiffrer tous les fichiers', false],
  ], "On vérifie l'identité, l'état de l'appareil et le besoin pour chaque accès, au lieu de considérer le réseau interne comme sûr."),
  q('q10', "En France, depuis 2023, quelle condition pèse sur l'indemnisation d'une cyberattaque par une assurance ?", [
    ['Un dépôt de plainte dans les 72 heures suivant la connaissance de l\'attaque', true], ['Le paiement préalable de la rançon', false], ["Une certification ISO 27001", false], ['Aucune condition particulière', false],
  ], "Le code des assurances exige ce dépôt de plainte. Il doit figurer dans la procédure de gestion d'incident."),
]);

export default {
  id: 'c4-risques',
  titre: 'Analyser et traiter les risques',
  resume: "Comment passer d'une liste d'inquiétudes à des décisions : évaluer gravité et vraisemblance sur des échelles simples, prioriser dans une grille, choisir entre réduire, transférer, éviter ou accepter, superposer les défenses. Un panorama rapide du RGPD, de NIS 2 et d'ISO 27001 complète le module.",
  objectifs: [
    'Évaluer un risque sur des échelles de gravité et de vraisemblance, et le placer dans une grille',
    'Choisir entre réduire, transférer, éviter et accepter un risque',
    'Expliquer la défense en profondeur et ses quatre lignes',
    'Appliquer les principes de cloisonnement et de sécurité dès la conception',
    'Situer les obligations du RGPD, de NIS 2 et d\'ISO 27001, et leurs délais de notification',
  ],
  activites: [evaluer, traiter, cadre, options, arbitrages, revision, qz],
};
