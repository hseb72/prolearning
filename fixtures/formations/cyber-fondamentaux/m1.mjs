import { lecon, texte, encadre, approfondir, refs, q, qm, vf, quiz, fiches, association } from './h.mjs';

const presentation = lecon('ce-qu-on-protege', "Ce qu'on protège : biens essentiels et critères de sécurité", 10, [
  encadre('cas', "Logivia, l'entreprise fil rouge du cursus", `
Tout au long du cursus, vous suivez **Logivia**, une entreprise **fictive** inventée pour la formation.

- **Son activité.** Logivia est un transporteur et logisticien régional : 450 salariés, trois entrepôts (dont celui de Mâcon), une flotte de camions et un **portail de suivi des colis** utilisé chaque jour par ses clients.
- **Son informatique.** Une messagerie et une suite bureautique en ligne, un progiciel de gestion (commandes, facturation, paie), un VPN pour le travail à distance, des terminaux portables dans les entrepôts, quelques serveurs dans une petite salle informatique et le reste chez des hébergeurs.
- **Son déclic.** Un transporteur concurrent a été paralysé trois semaines par un rançongiciel. La direction a recruté une responsable de la sécurité et demande à chacun de se former.

Les personnes que vous croiserez :

- **Nadia Benali**, responsable de la sécurité des systèmes d'information (RSSI), arrivée il y a deux mois.
- **Julien Roche**, administrateur systèmes et réseaux, seul à connaître certains serveurs.
- **Sophie Lambert**, directrice administrative et financière : virements, fournisseurs, paie.
- **Karim Haddad**, chef d'équipe à l'entrepôt de Mâcon.
- **Léa Fontaine**, développeuse du portail de suivi des colis.
- **Bertrand Muller**, directeur général.`),
  texte(`
Le premier réflexe de Nadia Benali n'a pas été d'acheter un outil. Elle a posé une question simple au comité de direction : **qu'est-ce qui, chez Logivia, ne doit surtout pas s'arrêter, fuiter ou être falsifié ?**

La sécurité informatique ne protège pas « l'informatique » en général. Elle protège ce qui fait vivre l'entreprise. La méthode française d'analyse de risque, [[EBIOS RM]], distingue deux sortes de biens.

### Les biens essentiels : ce qui a de la valeur

Ce sont les **activités** et les **informations** dont l'entreprise a besoin. Chez Logivia :

- l'activité « préparer et expédier les commandes » ;
- les informations de suivi des colis, consultées par les clients ;
- les données de paie et les coordonnées bancaires des fournisseurs ;
- les données personnelles des destinataires (nom, adresse, téléphone).

### Les biens supports : ce sur quoi ils reposent

Ce sont les **moyens** qui portent les biens essentiels : serveurs, postes de travail, terminaux d'entrepôt, réseau, logiciels, comptes, mais aussi **les personnes** et **les prestataires**. L'attaquant vise presque toujours un bien support (un poste, un compte, un serveur) pour atteindre un bien essentiel.

**Schéma : un bien essentiel repose sur plusieurs biens supports ; il suffit qu'un seul soit atteint.**

\`\`\`text

 Suivi des colis
 (bien essentiel)
     │ repose sur
     ├─▶ portail web
     ├─▶ base de données
     ├─▶ hébergeur
     └─▶ Léa, développeuse
\`\`\``),
  texte(`
### Les quatre critères de sécurité

Pour chaque bien essentiel, on se demande ce qu'il ne faut pas perdre. On utilise quatre critères, résumés par le sigle [[DICT]] :

| Critère | La question | Exemple chez Logivia |
|---|---|---|
| **Disponibilité** | Est-il accessible quand on en a besoin ? | Le portail de suivi est en panne : les clients appellent par centaines. |
| **Intégrité** | Est-il exact et complet, sans modification non autorisée ? | Quelqu'un modifie le RIB d'un fournisseur : les virements partent ailleurs. |
| **Confidentialité** | N'est-il connu que des personnes autorisées ? | Le fichier de paie circule par erreur à toute l'entreprise. |
| **Traçabilité** | Peut-on savoir qui a fait quoi, et quand ? | Impossible de savoir qui a validé un virement frauduleux. |

Tous les biens n'ont pas les mêmes besoins. Le suivi des colis a surtout besoin de **disponibilité** et d'**intégrité** ; la paie, de **confidentialité** et d'**intégrité**. Ces besoins guident ensuite les choix : on n'investit pas de la même façon pour tout.`),
  encadre('a_retenir', 'À retenir', `
- La sécurité protège les **biens essentiels** (activités, informations) en protégeant les **biens supports** (matériels, logiciels, réseaux, personnes, prestataires).
- Quatre critères : **disponibilité, intégrité, confidentialité, traçabilité** (DICT).
- Chaque bien a ses propres besoins : on commence par les identifier, avant de choisir des mesures.`),
  approfondir("D'où viennent ces critères ?", `
La sécurité de l'information s'est longtemps résumée à la « triade » **confidentialité, intégrité, disponibilité** (en anglais *CIA triad*). La norme ISO/IEC 27001, référence internationale des systèmes de management de la sécurité, définit toujours la sécurité de l'information par ces trois propriétés.

En France, on ajoute souvent un quatrième critère : **traçabilité** (on parle aussi de **preuve** ou d'imputabilité, d'où les sigles DICT ou DICP). Il compte dès qu'il faut démontrer une action : une signature, une validation de paiement, un accès à des données de santé.

La méthode EBIOS Risk Manager de l'ANSSI, que vous retrouverez au module 4, emploie les notions de biens essentiels (on parle aussi de « valeurs métier ») et de biens supports présentées ici.`, ['ebios-rm', 'iso-27001']),
]);

const risque = lecon('menace-vulnerabilite-risque', 'Menace, vulnérabilité, risque : ne pas tout confondre', 9, [
  texte(`
Au comité de direction, Bertrand Muller, le directeur général, demande : « Quel est notre plus gros risque ? Les pirates ? » Nadia répond que les pirates sont une **source de risque**, pas un risque. La nuance paraît scolaire ; elle évite pourtant beaucoup de mauvaises décisions.

### Cinq mots à bien distinguer

- **Source de risque** : qui ou quoi peut nous nuire (un groupe criminel, un employé malveillant, une erreur, une inondation).
- **[[Menace]]** : ce qui peut arriver, l'action possible (un hameçonnage, un vol de portable, une panne).
- **[[Vulnérabilité]]** : la faiblesse qui rend la menace possible ou plus facile (un VPN sans double authentification, un logiciel pas à jour, un mot de passe réutilisé).
- **Impact** : les conséquences pour l'entreprise si cela arrive (livraisons bloquées, amende, perte de clients, atteinte à l'image).
- **[[Risque]]** : la combinaison d'une menace qui exploite une vulnérabilité pour provoquer un impact, avec une certaine probabilité.

**Schéma : la chaîne qui mène d'une menace à un impact.**

\`\`\`text

 MENACE
 (hameçonnage)
    │ exploite
    ▼
 VULNÉRABILITÉ
 (VPN sans double facteur)
    │ sur
    ▼
 BIEN SUPPORT (le VPN)
    │ pour atteindre
    ▼
 BIEN ESSENTIEL
 (préparation des commandes)
    │ et provoquer
    ▼
 IMPACT
 (entrepôts à l'arrêt)
\`\`\`

### Mesurer un risque

On estime un risque avec deux grandeurs :

- **la gravité** : l'ampleur de l'impact s'il se produit ;
- **la vraisemblance** : la probabilité qu'il se produise.

Un risque grave mais très improbable n'appelle pas les mêmes décisions qu'un risque moyen qui se produit chaque mois. Le module 4 montre comment les placer sur une grille pour décider des priorités.`),
  encadre('exemple', 'Un même bien, plusieurs risques', `
Le **portail de suivi des colis** de Logivia est exposé à plusieurs risques, très différents :

- une attaque par saturation (déni de service) le rend **indisponible** une journée ;
- une faille dans le code permet de lire les adresses de **tous les destinataires** (confidentialité) ;
- un compte administrateur volé permet d'**afficher de faux statuts** de livraison (intégrité).

Chacun a sa vraisemblance, sa gravité et ses mesures.`),
  texte(`
### Agir sur le risque

On ne contrôle presque jamais les sources de risque : on ne fera pas disparaître les groupes criminels. On agit sur ce qui dépend de nous :

- **réduire les vulnérabilités** (mettre à jour, activer la double authentification, former) ;
- **limiter l'impact** (sauvegardes, cloisonnement, plan de reprise) ;
- **détecter tôt** pour réagir avant que l'impact ne soit maximal.`),
  encadre('attention', 'Le risque zéro n\'existe pas', `
Aucune mesure ne supprime un risque. L'objectif est de le ramener à un niveau que la direction **accepte en connaissance de cause**. Le risque qui reste après les mesures s'appelle le **risque résiduel**. Une entreprise qui pense « ne rien risquer » n'a généralement pas fait l'inventaire.`),
  approfondir('Pourquoi la vraisemblance est difficile à estimer', `
En sécurité, les statistiques fiables manquent : les attaques ne sont pas toutes connues ni déclarées, et les attaquants s'adaptent aux défenses. C'est pourquoi les méthodes comme EBIOS RM utilisent des **échelles qualitatives** (de « peu vraisemblable » à « quasi certain ») plutôt que des probabilités chiffrées, et raisonnent par **scénarios** construits avec les métiers.

Les retours d'expérience publics aident à calibrer : le panorama annuel de la cybermenace publié par l'ANSSI et les rapports de Cybermalveillance.gouv.fr indiquent quelles attaques sont les plus fréquentes en France.`, ['ebios-rm', 'anssi-cert-fr']),
]);

const panorama = lecon('qui-attaque', 'Qui attaque, et pourquoi', 10, [
  texte(`
« On est trop petits pour intéresser des pirates. » C'est la phrase que Nadia entend le plus souvent. Elle repose sur une image fausse : celle d'un attaquant qui choisirait ses cibles une à une.

### Deux façons d'attaquer

- **Les attaques opportunistes** visent tout le monde à la fois : des millions d'e-mails piégés, des robots qui balaient Internet à la recherche d'équipements non mis à jour. La victime n'est pas choisie : elle est **trouvée**, parce qu'elle était vulnérable ce jour-là.
- **Les attaques ciblées** visent une organisation précise, préparée à l'avance : un fournisseur stratégique, une collectivité, un laboratoire.

Une PME est rarement visée pour elle-même, mais elle est très souvent atteinte par une attaque opportuniste. Elle peut aussi servir de **porte d'entrée** vers un client plus gros : c'est l'attaque par la chaîne d'approvisionnement.

### Les grandes familles d'attaquants

| Source | Ce qu'elle cherche | Ce qu'elle fait souvent |
|---|---|---|
| **Cybercriminels** | De l'argent | [[Rançongiciel]], fraude au virement, vol et revente de données ou d'accès |
| **Acteurs étatiques** | Renseignement, avantage stratégique, sabotage | Espionnage discret et durable, attaques de prestataires |
| **Hacktivistes** | Visibilité pour une cause | Saturation de sites, défiguration, fuite de documents |
| **Personnes internes** | Vengeance, argent, ou rien du tout | Vol de données au départ, sabotage, mais surtout **erreurs** |

Les erreurs ne sont pas des attaques, mais elles causent une part importante des incidents : un fichier envoyé au mauvais destinataire, un serveur ouvert sur Internet par mégarde, une sauvegarde jamais vérifiée.`),
  encadre('definition', 'Le rançongiciel', `
Un [[rançongiciel]] (en anglais *ransomware*) est un logiciel malveillant qui **chiffre** les fichiers et les serveurs d'une organisation, puis exige une rançon contre la clé de déchiffrement. Les groupes actuels **volent aussi les données** avant de chiffrer, et menacent de les publier : c'est la « double extorsion ». Les rapports de l'ANSSI le classent parmi les menaces les plus graves pour les entreprises et les collectivités françaises.`),
  texte(`
### Une économie organisée

La cybercriminalité fonctionne comme un secteur d'activité, avec ses spécialistes :

- des **courtiers en accès** qui revendent des identifiants VPN ou de messagerie volés ;
- des développeurs qui louent leur rançongiciel « clés en main » à des **affiliés**, contre une part de la rançon ;
- des services de blanchiment, de négociation, voire d'assistance aux victimes pour payer.

Conséquence : un attaquant n'a pas besoin d'être brillant. Il achète un accès et un outil. Ce qui le freine, ce sont les **défenses de base** : double authentification, mises à jour, sauvegardes hors ligne. C'est l'objet du module 3.`),
  encadre('a_retenir', 'À retenir', `
- Toute organisation est une cible, au moins des attaques **opportunistes**.
- Les cybercriminels cherchent l'argent : rançongiciel et fraude au virement en tête.
- Une petite entreprise peut aussi servir de porte d'entrée vers ses clients.
- Les erreurs internes, sans malveillance, sont une source d'incidents à part entière.`),
  approfondir("Comment se renseigner sur l'état de la menace", `
Plusieurs sources publiques et gratuites décrivent la menace en France :

- le **CERT-FR**, rattaché à l'ANSSI, publie des alertes, des avis de sécurité et des rapports sur l'état de la menace ;
- **Cybermalveillance.gouv.fr** publie chaque année un rapport d'activité sur les demandes d'assistance des particuliers, entreprises et collectivités ; l'hameçonnage y figure parmi les premières causes.

Ces documents changent chaque année : citez toujours l'édition et sa date.`, ['anssi-cert-fr', 'cybermalveillance']),
  refs('anssi-cert-fr', 'cybermalveillance'),
]);

const vocabulaire = association('vocabulaire-risque', 'Le vocabulaire du risque', 3, 'Associez chaque terme à sa définition.', [
  ['Bien essentiel', 'Activité ou information qui a de la valeur pour l\'entreprise'],
  ['Bien support', 'Moyen sur lequel repose un bien essentiel : serveur, logiciel, personne, prestataire'],
  ['Source de risque', 'Qui ou quoi peut nuire : groupe criminel, employé, phénomène naturel'],
  ['Menace', 'Action ou événement possible qui peut nuire'],
  ['Vulnérabilité', 'Faiblesse qui rend une menace possible ou plus facile'],
  ['Impact', 'Conséquence pour l\'entreprise si l\'événement se produit'],
  ['Risque résiduel', 'Ce qui reste du risque une fois les mesures appliquées'],
], "Une source de risque met en œuvre une menace qui exploite une vulnérabilité d'un bien support ; elle atteint un bien essentiel et provoque un impact. Le risque combine gravité et vraisemblance ; après les mesures, il reste un risque résiduel, que la direction accepte en connaissance de cause.");

const comite = {
  id: 'logivia-premier-comite',
  type: 'scenario',
  titre: 'Logivia : le premier comité sécurité',
  dureeEstimeeMinutes: 5,
  contexte: "Nadia Benali, la nouvelle RSSI, présente son premier point au comité de direction de Logivia. Vous l'accompagnez. Bertrand Muller, le directeur général, est bienveillant mais sceptique ; Sophie Lambert, directrice administrative et financière, s'inquiète du budget. À chaque question, choisissez la réponse que vous feriez.",
  debut: 'n1',
  noeuds: {
    n1: {
      texte: "Bertrand Muller : « Franchement, qui irait attaquer un transporteur régional ? On n'a pas de secrets industriels. »",
      choix: [
        { texte: "Il a raison : les attaquants visent surtout les grandes entreprises et les secteurs sensibles", points: 0, retour: "C'est l'idée reçue la plus répandue. La plupart des attaques sont **opportunistes** : elles touchent qui est vulnérable, sans choisir. Et un rançongiciel n'a pas besoin de secrets : il lui suffit que Logivia ne puisse plus livrer.", suivant: 'n2' },
        { texte: "Nous n'avons pas besoin d'être choisis : les attaques les plus fréquentes touchent tous ceux qui sont vulnérables, et notre activité vaut une rançon", points: 2, retour: "Exactement. Ce qui a de la valeur pour un criminel, c'est la **disponibilité** des entrepôts et du portail : chaque jour d'arrêt coûte cher, donc une rançon peut sembler « rentable » à payer.", suivant: 'n2' },
        { texte: "Nous sommes surtout exposés aux espions étrangers, à cause de nos clients", points: 1, retour: "Ce n'est pas impossible : un sous-traitant peut servir de porte d'entrée vers un client sensible. Mais ce n'est pas la menace la plus probable pour Logivia. Commencez par les attaques opportunistes et le rançongiciel.", suivant: 'n2' },
      ],
    },
    n2: {
      texte: "Sophie Lambert : « Julien a installé un antivirus sur tous les postes l'an dernier. On est protégés, non ? »",
      choix: [
        { texte: "Oui, avec un antivirus à jour le risque est maîtrisé", points: 0, retour: "Un antivirus est utile, mais il ne protège ni contre un mot de passe volé utilisé sur le VPN, ni contre une fraude au virement par téléphone, ni contre une faille sur un serveur exposé. La sécurité repose sur plusieurs couches.", suivant: 'n3' },
        { texte: "C'est une couche utile, mais plusieurs risques passent à côté : identifiants volés, fraude, failles des équipements exposés. Il faut d'autres mesures", points: 2, retour: "Oui. Les attaquants utilisent souvent des **identifiants légitimes** volés : aucun virus à détecter. C'est le principe de la défense en profondeur, détaillé au module 4.", suivant: 'n3' },
        { texte: "Non, un antivirus ne sert plus à rien aujourd'hui", points: 0, retour: "Excessif : l'antivirus (ou son successeur, l'EDR, qui surveille le comportement des postes) bloque encore beaucoup de logiciels malveillants courants. Il ne suffit simplement pas seul.", suivant: 'n3' },
      ],
    },
    n3: {
      texte: "Bertrand Muller : « Bon. Par quoi commence-t-on ? On ne peut pas tout faire cette année. »",
      choix: [
        { texte: "Acheter la solution de sécurité la plus complète du marché", points: 0, retour: "Acheter avant de savoir ce qu'on protège mène souvent à des outils mal utilisés. On commence par identifier les biens essentiels et leurs besoins.", suivant: 'fin' },
        { texte: "Identifier ensemble ce qui ne doit pas s'arrêter, fuiter ou être falsifié, puis traiter d'abord les risques les plus graves et les plus probables", points: 2, retour: "C'est la démarche par les risques : biens essentiels, critères DICT, puis priorités. Nadia propose un atelier d'une demi-journée avec chaque direction.", suivant: 'fin' },
        { texte: "Laisser l'informatique s'en occuper, c'est son métier", points: 1, retour: "L'informatique met en œuvre beaucoup de mesures, mais elle ne peut pas décider seule de ce qui compte pour l'entreprise, ni du risque acceptable. Ces décisions appartiennent à la direction.", suivant: 'fin' },
      ],
    },
  },
  paliers: [
    { minPoints: 6, etoiles: 3, message: "Excellent : vous avez remis les idées reçues à leur place et proposé une démarche claire." },
    { minPoints: 3, etoiles: 2, message: "Bonne base. Relisez les retours sur les questions manquées." },
    { minPoints: 0, etoiles: 1, message: "Relisez les leçons du module, en particulier « Qui attaque, et pourquoi », puis rejouez." },
  ],
};

const revision = fiches('fiches-c1', [
  ['Bien essentiel et bien support', 'Le **bien essentiel** a de la valeur (activité, information). Le **bien support** le porte (serveur, logiciel, personne, prestataire).'],
  ['Les quatre critères DICT', '**D**isponibilité, **I**ntégrité, **C**onfidentialité, **T**raçabilité.'],
  ['Menace et vulnérabilité', 'La **menace** est ce qui peut arriver ; la **vulnérabilité** est la faiblesse qui le permet.'],
  ['Comment estime-t-on un risque ?', 'Par sa **gravité** (ampleur de l\'impact) et sa **vraisemblance** (probabilité).'],
  ['Risque résiduel', 'Ce qui reste après les mesures. La direction l\'**accepte** en connaissance de cause.'],
  ['Attaque opportuniste', 'Elle touche tous ceux qui sont vulnérables, sans choisir sa cible. La plus fréquente pour une PME.'],
  ['Double extorsion', 'Le rançongiciel **vole** les données puis les **chiffre** : on paie pour déchiffrer et pour éviter la publication.'],
  ['Le premier geste d\'une démarche sécurité', 'Identifier ce qui ne doit pas s\'arrêter, fuiter ou être falsifié. Pas acheter un outil.'],
]);

const qz = quiz('quiz-c1', 'Quiz du module 1', 8, [
  q('q1', "Chez Logivia, lequel de ces éléments est un **bien essentiel** ?", [
    ["Les informations de suivi des colis consultées par les clients", true],
    ['Le serveur qui héberge la base de données du portail', false],
    ['Le pare-feu de la salle informatique', false],
    ["Le contrat avec l'hébergeur", false],
  ], "Le suivi des colis est une information qui a de la valeur pour l'activité : c'est un bien essentiel. Le serveur, le pare-feu et l'hébergeur sont des biens supports qui le portent."),
  q('q2', "Un fraudeur modifie le RIB d'un fournisseur dans le logiciel de comptabilité. Quel critère de sécurité est d'abord atteint ?", [
    ['La disponibilité', false], ["L'intégrité", true], ['La confidentialité', false], ['Aucun, tant que personne ne paie', false],
  ], "Une information a été modifiée sans autorisation : c'est une atteinte à l'intégrité, même avant le premier virement détourné."),
  q('q3', 'Que désigne le « T » de DICT ?', [
    ['La traçabilité : pouvoir dire qui a fait quoi, et quand', true], ['La transparence envers les clients', false], ['Le temps de reprise après un incident', false], ['Le chiffrement des transmissions', false],
  ], "Le quatrième critère est la traçabilité (ou preuve) : savoir qui a réalisé une action, et pouvoir le démontrer."),
  q('q4', "Un VPN accessible sans double authentification est…", [
    ['une menace', false], ['une vulnérabilité', true], ['un impact', false], ['une source de risque', false],
  ], "C'est une faiblesse qui rend possible une menace (la connexion avec un mot de passe volé) : une vulnérabilité."),
  vf('q5', "Les attaques les plus fréquentes choisissent soigneusement leur victime à l'avance.", false, "La plupart des attaques sont opportunistes : elles touchent tous ceux qui présentent une faiblesse, sans choix préalable. Les attaques ciblées existent, mais sont moins nombreuses."),
  q('q6', "Quelles sont les deux grandeurs qui servent à estimer un risque ?", [
    ['La gravité et la vraisemblance', true], ['Le coût et le délai', false], ['Le nombre de serveurs et de postes', false], ["L'âge du système et sa taille", false],
  ], "Un risque s'estime par la gravité de son impact et par la vraisemblance qu'il se produise."),
  qm('q7', "Qu'est-ce qui caractérise les groupes de rançongiciel actuels ? (plusieurs réponses)", [
    ['Ils volent souvent les données avant de les chiffrer', true],
    ["Ils achètent parfois des accès déjà volés à d'autres criminels", true],
    ['Ils ne visent que les très grandes entreprises', false],
    ["Ils louent leur logiciel à des affiliés contre une part de la rançon", true],
  ], "Double extorsion, courtiers en accès et modèle d'affiliation : la cybercriminalité est organisée comme un secteur d'activité. Elle touche toutes les tailles d'organisation."),
  vf('q8', "Avec de bonnes mesures de sécurité, on peut ramener un risque à zéro.", false, "Le risque zéro n'existe pas. Il reste toujours un risque résiduel, que la direction accepte en connaissance de cause."),
  q('q9', "Un salarié envoie par erreur le fichier de paie à toute l'entreprise. Comment qualifier cet événement ?", [
    ["Un incident de sécurité, sans malveillance, qui porte atteinte à la confidentialité", true],
    ["Ce n'est pas un sujet de sécurité, puisque personne n'a attaqué", false],
    ['Une atteinte à la disponibilité', false],
    ['Une attaque ciblée', false],
  ], "Les erreurs sont une source d'incidents à part entière. Ici, des données personnelles sont connues de personnes non autorisées : la confidentialité est atteinte."),
  q('q10', "Par quoi Nadia a-t-elle raison de commencer ?", [
    ["Identifier les biens essentiels et leurs besoins de sécurité avec les directions", true],
    ['Choisir un nouvel antivirus', false],
    ['Interdire le télétravail', false],
    ['Recruter une équipe de surveillance vingt-quatre heures sur vingt-quatre', false],
  ], "On ne protège bien que ce qu'on connaît. L'inventaire des biens essentiels et de leurs besoins guide ensuite les priorités et les budgets."),
]);

export default {
  id: 'c1-enjeux',
  titre: "Les enjeux : ce qu'on protège, et contre qui",
  resume: "Le vocabulaire commun à tout le cursus. Vous verrez ce que la sécurité protège vraiment (les biens essentiels et leurs supports), les quatre critères de sécurité, la différence entre menace, vulnérabilité et risque, et qui sont les attaquants d'aujourd'hui. Fil rouge : Logivia, un transporteur fictif qui prend le sujet au sérieux.",
  objectifs: [
    'Distinguer biens essentiels et biens supports, et donner des exemples dans votre activité',
    'Expliquer les critères de sécurité : disponibilité, intégrité, confidentialité, traçabilité',
    'Distinguer source de risque, menace, vulnérabilité, impact et risque',
    'Décrire les grandes familles d\'attaquants et leurs motivations',
    'Expliquer pourquoi une petite organisation est, elle aussi, une cible',
  ],
  activites: [presentation, risque, panorama, vocabulaire, comite, revision, qz],
};
