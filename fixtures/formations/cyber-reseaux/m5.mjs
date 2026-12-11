import { lecon, texte, encadre, approfondir, refs, q, qm, vf, quiz, fiches, association } from '../cyber-fondamentaux/h.mjs';

const sources = lecon('sources-d-observation', "Ce que le réseau permet d'observer", 11, [
  texte(`
Les attaquants passent souvent des jours dans un réseau avant l'impact (formation « Fondamentaux », module 2). Pendant ce temps, ils **communiquent** : avec leur serveur de commande, entre les machines qu'ils explorent, vers l'extérieur quand ils volent des données. Le réseau est l'endroit où ces communications laissent des traces, même chiffrées.

### Les sources d'information

| Source | Ce qu'elle dit | Exemple de question |
|---|---|---|
| **Journaux du pare-feu** | Connexions acceptées et refusées, entre quelles adresses, sur quels ports | « Qui a tenté de joindre la zone de paie cette nuit ? » |
| **Journaux du résolveur DNS** | Quelle machine a cherché quel nom, quand | « Quelles machines ont interrogé \`x7q.example\` ? » |
| **Journaux du proxy web** | Quels sites ont été visités, quel volume a été envoyé | « Qui a envoyé 4 Go vers un site de partage ? » |
| **Résumés de flux** (NetFlow, IPFIX) | Qui a parlé à qui, combien de temps, quel volume, sans le contenu | « Ce serveur échange-t-il avec des machines inhabituelles ? » |
| **VPN et bastion** | Qui s'est connecté, d'où, quand, vers quoi | « Pourquoi ce compte se connecte-t-il un dimanche depuis l'étranger ? » |
| **Sonde de détection** (IDS) | Trafic qui correspond à des signatures d'attaques connues | « Une tentative d'exploitation a-t-elle visé le portail ? » |

Une **capture complète** du trafic (module 2) est rarement conservée : elle est volumineuse et contient des données personnelles. On l'utilise ponctuellement, pour une enquête.

### Trois conditions pour que les journaux servent

1. **L'heure juste.** Toutes les machines synchronisent leur horloge sur la même source (NTP). Sans cela, impossible de reconstituer l'ordre des événements entre deux équipements.
2. **La centralisation.** Les journaux sont envoyés vers un serveur central, hors de portée des administrateurs ordinaires. Un attaquant qui prend la main sur un serveur efface ses traces locales ; il ne doit pas pouvoir effacer la copie centrale.
3. **La conservation.** Assez longtemps pour remonter au début d'une attaque, découverte parfois des semaines plus tard, dans le respect des règles sur les données personnelles.`),
  encadre('a_retenir', 'À retenir', `
- Pare-feu, DNS, proxy, résumés de flux, VPN et bastion : chacun répond à des questions différentes.
- Le contenu chiffré reste opaque, mais **qui parle à qui, quand, combien** reste visible.
- Horloges synchronisées, journaux centralisés hors de portée, conservation suffisante.`),
  approfondir('Journalisation : les recommandations', `
L'ANSSI a publié des recommandations de sécurité pour la mise en œuvre d'un système de journalisation : quels événements collecter, comment horodater, centraliser, protéger et conserver les journaux. La formation « Détection et supervision » du cursus montre comment les exploiter avec un outil de gestion des événements de sécurité (SIEM).`, ['anssi-journalisation']),
]);

const signaux = lecon('signaux-suspects', 'Les signaux qui doivent attirer l\'attention', 10, [
  texte(`
On ne surveille pas tout le trafic : on cherche **ce qui s'écarte de l'habitude**. Il faut donc d'abord connaître l'habitude : quelles machines parlent à quelles autres, sur quels ports, à quelles heures, avec quels volumes. Ensuite, certains écarts méritent qu'on s'y arrête.

### Vers l'extérieur

- **Le [[balisage]]** (*beaconing*) : une machine contacte la même destination à intervalle très régulier, jour et nuit (le module 2 en a montré un exemple par le DNS).
- **Des destinations nouvelles ou rares** : un domaine enregistré il y a deux jours, une adresse dans un pays avec lequel l'organisation ne travaille pas, un service de partage de fichiers jamais utilisé.
- **Des volumes anormaux en sortie** : plusieurs gigaoctets envoyés par un serveur qui, d'habitude, reçoit plus qu'il n'envoie. C'est souvent le signe d'une **[[exfiltration]]** avant un rançongiciel.
- **Des protocoles à des endroits inattendus** : du DNS vers un autre résolveur que celui de l'entreprise, du SSH sortant depuis un poste de bureau.

### À l'intérieur

- **Le [[mouvement latéral]]** : un poste de bureau qui ouvre des connexions SMB (445) ou RDP (3389) vers de nombreuses autres machines.
- **Des protocoles d'administration hors de la zone d'administration** : du RDP ou du SSH qui ne vient pas du bastion.
- **Un balayage interne** : une machine qui tente des connexions vers des dizaines d'adresses ou de ports, la plupart refusées par le pare-feu.
- **Des connexions refusées en série** : le refus par défaut (module 3), s'il est journalisé, signale ce qui tente de passer.

### Les connexions d'accès

- Un compte qui se connecte au VPN à des heures ou depuis des pays inhabituels, ou depuis deux endroits éloignés en peu de temps.
- Des échecs d'authentification en rafale sur le VPN ou le bastion.`),
  encadre('cas', "Chez Logivia : 3 heures du matin", `
Un mardi, l'outil de supervision signale que le serveur de fichiers a envoyé **6 Go** entre 2 h et 4 h du matin vers une adresse externe, sur le port 443. D'habitude, ce serveur n'envoie presque rien vers Internet. Julien constate que le pare-feu autorisait encore toutes les sorties pour cette zone (« en attendant la nouvelle matrice des flux »).

Ce n'était pas une attaque : une synchronisation vers un stockage en ligne, configurée sans le dire par un prestataire. Mais c'est précisément le comportement d'une exfiltration, et le serveur n'aurait jamais dû pouvoir le faire. Le flux sortant de la zone des serveurs est fermé le jour même, et le prestataire rappelé à la procédure.`),
  encadre('attention', 'Un signal n\'est pas une preuve', `
Une connexion inhabituelle a souvent une explication banale : une nouvelle application, un prestataire, une mise à jour. On **qualifie** avant de conclure : qui utilise cette machine, qu'est-ce qui a changé, la destination est-elle connue ? Et dans le doute, on **signale** à l'équipe sécurité plutôt que de laisser passer.`),
  encadre('a_retenir', 'À retenir', `
- Connaître l'habitude pour repérer l'écart.
- Vers l'extérieur : balisage, destinations nouvelles, volumes sortants anormaux.
- À l'intérieur : SMB ou RDP depuis des postes, administration hors du bastion, balayages.
- Un signal se qualifie avant de conclure ; dans le doute, on signale.`),
]);

const signauxAssoc = association('signal-et-interpretation', 'Que peut signifier ce signal ?', 4,
  "Associez chaque observation à ce qu'elle peut révéler.", [
    ['Une machine interroge le même domaine inconnu toutes les 60 secondes', 'Un logiciel malveillant qui contacte son serveur de commande'],
    ['Un serveur envoie 6 Go vers Internet en pleine nuit', 'Une exfiltration de données'],
    ['Un poste de bureau ouvre des connexions SMB vers quarante machines', 'Un mouvement latéral'],
    ['Du RDP vers un serveur, qui ne vient pas du bastion', 'Un contournement de l\'accès d\'administration'],
    ['Cinq cents échecs de connexion au VPN en dix minutes', 'Une attaque sur les mots de passe'],
    ['Un compte se connecte depuis Lyon puis, vingt minutes après, depuis un autre continent', 'Des identifiants utilisés par quelqu\'un d\'autre'],
  ], "Chacun de ces signaux a parfois une explication légitime, mais tous méritent d'être qualifiés. Ensemble, ils décrivent les étapes d'une attaque : accès, commande à distance, mouvement latéral, exfiltration.");

const alerte = {
  id: 'logivia-alerte-reseau',
  type: 'scenario',
  titre: 'Logivia : une alerte un jeudi soir',
  dureeEstimeeMinutes: 7,
  contexte: "Jeudi, 18 h 30. Hugo Perrin, l'alternant, est d'astreinte avec Julien Roche, qui est en déplacement. L'outil de supervision affiche : « Poste 10.50.0.23 (bureaux) : connexions vers 10.10.0.0/24 sur le port 445, 38 destinations en 4 minutes. » Le poste est celui d'une assistante commerciale, partie à 17 h 30. Vous conseillez Hugo.",
  debut: 'n1',
  noeuds: {
    n1: {
      texte: "Hugo : « C'est peut-être un logiciel de sauvegarde qui parcourt les partages ? » Que lui conseillez-vous en premier ?",
      choix: [
        { texte: "Vérifier vite si ce comportement est habituel pour ce poste ou cette catégorie de postes, dans les journaux des dernières semaines", points: 2, retour: "C'est la qualification : connaître l'habitude pour juger l'écart. Les journaux montrent que ce poste n'a jamais contacté plus de deux serveurs de fichiers.", suivant: 'n2' },
        { texte: "Attendre demain matin pour demander à l'assistante", points: 0, retour: "Un mouvement latéral qui se déroule un soir, poste inoccupé, ne peut pas attendre douze heures : c'est souvent la phase qui précède le chiffrement.", suivant: 'n2' },
        { texte: "Éteindre tous les serveurs de fichiers par précaution", points: 0, retour: "Disproportionné à ce stade, et l'extinction efface des traces utiles. On qualifie d'abord, puis on isole ce qui doit l'être.", suivant: 'n2' },
      ],
    },
    n2: {
      texte: "Le comportement est inhabituel. En regardant les journaux DNS, Hugo voit aussi que ce poste interroge toutes les minutes un domaine inconnu depuis 14 h. Que faire ?",
      choix: [
        { texte: "Isoler le poste du réseau sans l'éteindre, et appeler Julien et la responsable sécurité selon la procédure d'astreinte", points: 2, retour: "Balisage et mouvement latéral sur un poste inoccupé : il est très probablement compromis. On coupe sa capacité à nuire, on préserve les traces, et on déclenche la procédure.", suivant: 'n3' },
        { texte: "Bloquer le domaine au résolveur DNS et s'arrêter là", points: 1, retour: "Utile, mais insuffisant : le poste continue d'explorer le réseau, et le logiciel malveillant peut avoir d'autres moyens de communiquer. Il faut isoler le poste.", suivant: 'n3' },
        { texte: "Se connecter au poste à distance pour regarder ce qui tourne", points: 0, retour: "Se connecter avec un compte d'administration sur un poste compromis, c'est risquer d'y laisser des identifiants que l'attaquant récupérera. On isole, et l'analyse se fait selon la procédure.", suivant: 'n3' },
      ],
    },
    n3: {
      texte: "Le poste est isolé. Nadia Benali demande : « Le domaine inconnu, d'autres machines l'ont-elles contacté ? » Où chercher ?",
      choix: [
        { texte: "Dans les journaux du résolveur DNS et du pare-feu, pour toutes les machines, depuis plusieurs jours", points: 2, retour: "Oui. Les journaux centralisés permettent de chercher le domaine et ses adresses sur tout le parc. Deux autres postes l'ont contacté : ils sont isolés à leur tour.", suivant: 'n4' },
        { texte: "Sur le poste isolé uniquement", points: 0, retour: "Le poste dira comment il a été infecté, mais pas qui d'autre l'est. Les journaux réseau donnent une vue sur tout le parc.", suivant: 'n4' },
      ],
    },
    n4: {
      texte: "Le lendemain, au retour d'expérience, quelle mesure réseau aurait le plus limité l'incident ?",
      choix: [
        { texte: "Empêcher les postes de bureau de joindre les serveurs en SMB, sauf les serveurs de fichiers qui leur sont attribués, et bloquer le DNS vers l'extérieur hors résolveur de l'entreprise", points: 2, retour: "Le cloisonnement au plus juste limite le mouvement latéral, et un DNS maîtrisé rend le balisage visible et bloquable. C'est l'application directe des modules 3 et 2.", suivant: 'fin' },
        { texte: "Acheter une liaison Internet plus rapide", points: 0, retour: "Sans rapport avec l'incident.", suivant: 'fin' },
        { texte: "Interdire les ordinateurs portables", points: 0, retour: "Disproportionné et sans effet sur le mouvement latéral, qui partait ici d'un poste fixe.", suivant: 'fin' },
      ],
    },
  },
  paliers: [
    { minPoints: 7, etoiles: 3, message: "Excellent : vous avez qualifié, isolé, étendu la recherche et tiré la bonne leçon." },
    { minPoints: 4, etoiles: 2, message: "Bonne réaction. Relisez les retours sur les étapes manquées." },
    { minPoints: 0, etoiles: 1, message: "Relisez les leçons du module, puis rejouez." },
  ],
};

const suite = lecon('et-maintenant', 'Et maintenant : la suite du cursus', 3, [
  texte(`
Vous savez désormais ce qui circule sur un réseau, comment on l'attaque, comment le cloisonner, comment y accéder à distance sans l'exposer, et ce qu'on peut y observer.

Trois formations du cursus Cybersécurité s'appuient directement sur celle-ci :

- **Cryptographie appliquée** : TLS, certificats et gestion des secrets, pour comprendre ce que le chiffrement garantit vraiment ;
- **Sécurité des applications web** : ce qui se passe une fois la connexion HTTPS établie, et les failles les plus courantes ;
- **Détection et supervision** : exploiter les journaux réseau et systèmes pour voir une attaque à temps.

Logivia continue : Julien et Hugo ont encore une matrice des flux à terminer.`),
  encadre('a_retenir', 'Trois vérifications à faire cette semaine', `
1. Lister les services à l'écoute sur votre poste (module 1) et demander l'explication de ceux que vous ne connaissez pas.
2. Vérifier que votre organisation n'expose sur Internet aucun accès d'administration (posez la question à votre équipe réseau).
3. Savoir qui prévenir si vous observez un comportement réseau suspect.`),
], { obligatoire: false });

const revision = fiches('fiches-r5', [
  ['Ce qui reste visible quand tout est chiffré', '**Qui** parle à **qui**, **quand**, **combien** : adresses, ports, noms, horaires, volumes.'],
  ['Les sources réseau', 'Pare-feu, résolveur DNS, proxy, résumés de flux, VPN et bastion, sondes de détection.'],
  ['Trois conditions pour des journaux utiles', 'Horloges synchronisées (NTP), centralisation hors de portée, conservation suffisante.'],
  ['Balisage', 'Contacts réguliers, à intervalle fixe, vers une même destination : un logiciel malveillant qui appelle son serveur.'],
  ['Signe d\'exfiltration', 'Gros volume sortant, inhabituel, souvent la nuit, vers une destination nouvelle.'],
  ['Signe de mouvement latéral', 'Un poste qui ouvre des connexions SMB ou RDP vers de nombreuses machines.'],
  ['Un signal, et ensuite ?', 'On le **qualifie** (habitude, contexte) ; dans le doute, on **signale**.'],
  ['Poste compromis : se connecter dessus pour voir ?', 'Non : on l\'**isole** sans l\'éteindre et on suit la procédure.'],
]);

const qz = quiz('quiz-r5', 'Quiz du module 5', 8, [
  q('q1', "Quelle source permet de savoir quelles machines ont cherché à joindre un domaine suspect ?", [
    ['Les journaux du résolveur DNS', true], ['Les journaux de la paie', false], ['Le certificat du site', false], ['La liste des adresses MAC', false],
  ], "Le résolveur enregistre quelle machine a demandé quel nom, et quand : c'est la première source à interroger pour un domaine suspect."),
  vf('q2', "Quand le trafic est chiffré, le réseau ne fournit plus aucune information utile à la détection.", false, "Adresses, noms, horaires et volumes restent visibles. Ils suffisent à repérer un balisage, une exfiltration ou un mouvement latéral."),
  q('q3', "Pourquoi synchroniser l'horloge de tous les équipements ?", [
    ["Pour reconstituer l'ordre des événements entre plusieurs journaux", true], ['Pour accélérer le réseau', false], ['Pour que les certificats soient moins chers', false], ['Ce n\'est pas nécessaire', false],
  ], "Sans heure commune, impossible de dire si la connexion au VPN a précédé ou suivi le mouvement latéral."),
  q('q4', "Pourquoi centraliser les journaux sur un serveur hors de portée des administrateurs ordinaires ?", [
    ["Un attaquant qui prend la main sur un serveur peut effacer ses traces locales, pas la copie centrale", true], ['Pour libérer de la place sur les serveurs', false], ['Parce que la loi l\'interdit sur les serveurs', false], ['Pour les rendre publics', false],
  ], "La copie centrale protégée garantit que les traces survivent à la compromission d'une machine."),
  q('q5', "Un serveur qui envoie d'habitude très peu vers Internet transmet 6 Go en pleine nuit. Que peut-ce être ?", [
    ['Une exfiltration de données, à qualifier rapidement', true], ['Une mise à jour normale', false], ['Un balayage de ports', false], ['Une usurpation ARP', false],
  ], "Volume sortant inhabituel, horaire nocturne : c'est le profil d'une exfiltration, souvent préalable à un rançongiciel. Il peut y avoir une explication légitime, d'où la qualification."),
  qm('q6', "Lesquels de ces signaux suggèrent un mouvement latéral ? (plusieurs réponses)", [
    ['Un poste de bureau ouvre des connexions SMB vers de nombreuses machines', true], ['Du RDP vers un serveur, qui ne vient pas du bastion', true], ['Un poste consulte le site intranet', false], ['Une machine tente des connexions vers des dizaines d\'adresses internes, la plupart refusées', true],
  ], "Connexions SMB en série, administration hors du bastion, balayage interne : l'attaquant explore et se déplace."),
  q('q7', "Un poste inoccupé présente un balisage DNS et un mouvement latéral. Que faire en premier ?", [
    ["L'isoler du réseau sans l'éteindre et déclencher la procédure", true], ['S\'y connecter avec un compte administrateur pour regarder', false], ['Attendre le retour de son utilisateur', false], ['Bloquer seulement le domaine', false],
  ], "On coupe sa capacité à nuire en préservant les traces. Se connecter dessus avec des droits élevés risque d'offrir ces droits à l'attaquant."),
  q('q8', "Qu'est-ce qu'un résumé de flux (NetFlow, IPFIX) ?", [
    ['Un enregistrement de qui a échangé avec qui, combien de temps et quel volume, sans le contenu', true], ['Une capture complète du trafic', false], ['Un journal des mots de passe', false], ['Une liste de règles de pare-feu', false],
  ], "Les résumés de flux sont légers et conservables longtemps ; ils suffisent à repérer la plupart des comportements anormaux."),
  vf('q9', "Toute connexion inhabituelle est forcément malveillante.", false, "Une nouvelle application, un prestataire, une mise à jour expliquent souvent l'écart. On qualifie avant de conclure, et dans le doute on signale."),
  q('q10', "Pourquoi journaliser les connexions refusées par la règle de refus par défaut ?", [
    ['Pour voir ce qui tente de passer : balayages, logiciels malveillants, flux oubliés', true], ['Pour remplir les disques', false], ['Pour accélérer le pare-feu', false], ['Ce n\'est pas utile, elles sont bloquées', false],
  ], "Une connexion refusée n'a pas abouti, mais elle révèle une intention ou un besoin mal décrit dans la matrice des flux."),
]);

export default {
  id: 'r5-observer',
  titre: 'Observer le réseau',
  resume: "Ce que le réseau permet de voir, même quand tout est chiffré : les sources (pare-feu, DNS, proxy, flux, VPN, bastion), les conditions pour qu'elles servent, et les signaux à repérer : balisage, exfiltration, mouvement latéral, accès inhabituels. Mise en situation : une alerte un jeudi soir chez Logivia.",
  objectifs: [
    'Citer les sources d\'observation du réseau et les questions auxquelles chacune répond',
    'Expliquer pourquoi synchroniser, centraliser et conserver les journaux',
    'Reconnaître les signaux de balisage, d\'exfiltration et de mouvement latéral',
    'Qualifier un signal avant de conclure, et réagir à un poste suspect',
  ],
  activites: [sources, signaux, signauxAssoc, alerte, suite, revision, qz],
};
