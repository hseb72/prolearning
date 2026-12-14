import { lecon, texte, encadre, approfondir, refs, q, qm, vf, quiz, fiches, ordre } from '../cyber-fondamentaux/h.mjs';

const types = lecon('les-familles-de-detection', 'Les familles de détection', 11, [
  texte(`
Une **règle de détection** décrit ce qui, dans les journaux, doit déclencher une alerte. Il en existe plusieurs familles, qui se complètent.

| Famille | Principe | Exemple | Forces et limites |
|---|---|---|---|
| **Indicateurs** | Rechercher une valeur connue | Une adresse ou un domaine signalés par le CERT-FR | Simple, peu de faux positifs ; périme vite |
| **Événement unique** | Un événement suffit à lui seul | Effacement du journal Sécurité ; ajout d'un compte au groupe des administrateurs du domaine | Fiable si l'événement est rare ; parfois légitime |
| **Comportement** | Une combinaison de champs révèle une technique | Word ou Excel qui lance PowerShell ; PowerShell avec une commande encodée | Dure longtemps ; demande de connaître le normal |
| **Seuil** | Trop d'événements d'un type dans une fenêtre | Plus de dix comptes en échec depuis une adresse en dix minutes | Bon pour la force brute ; le seuil se règle |
| **Corrélation** | Une suite d'événements de sources différentes | Pulvérisation sur le VPN **puis** succès **puis** connexion à un serveur | Très parlant ; plus complexe à écrire et à maintenir |
| **Anomalie** | Un écart à une habitude apprise | Un compte qui se connecte pour la première fois la nuit, depuis un nouveau pays | Trouve l'inconnu ; beaucoup de bruit sans réglage |

### Faux positifs et faux négatifs

- Un **[[faux positif]]** est une alerte sur une activité légitime : le scanner de vulnérabilités qui balaie le réseau, un administrateur qui lance PowerShell.
- Un **faux négatif** est une attaque qui ne déclenche rien.

Les deux coûtent. Trop de faux positifs, et les analystes cessent de lire les alertes : c'est la **fatigue d'alerte**, qui a laissé passer de vraies attaques dans des incidents célèbres. Trop de prudence dans les règles, et l'attaque passe. Le réglage d'une règle est un compromis, qui se revoit avec l'expérience.

On distingue aussi le **vrai positif bénin** : l'alerte décrit bien ce qui s'est passé (un compte ajouté au groupe des administrateurs), mais c'était prévu (un changement validé). La réponse n'est pas de supprimer la règle, mais de relier l'alerte au processus de changement.

### La corrélation

La **[[corrélation]]** relie des événements qui, pris isolément, ne disent pas grand-chose. Un échec de connexion n'est rien ; onze échecs sur onze comptes différents, suivis d'un succès sur un compte sans second facteur, puis d'une connexion à un serveur de fichiers, racontent une intrusion. C'est la force d'un SIEM qui voit toutes les sources.`),
  encadre('a_retenir', 'À retenir', `
- Indicateurs, événement unique, comportement, seuil, corrélation, anomalie : des familles complémentaires.
- Faux positif : alerte sur une activité légitime ; faux négatif : attaque non détectée.
- La fatigue d'alerte fait rater les vraies attaques.
- Un vrai positif bénin se relie au processus de changement, sans supprimer la règle.`),
  refs('mitre-attack', 'anssi-journalisation'),
]);

const ecrire = lecon('ecrire-une-regle', 'Écrire, tester et documenter une règle', 13, [
  texte(`
### Le format Sigma

Chaque SIEM a son langage de requête. Pour écrire une règle une fois et la traduire vers n'importe quel outil, la communauté utilise **[[Sigma]]**, un format ouvert en YAML. Un dépôt public en contient plusieurs milliers, écrites et relues par des praticiens, rangées par source et étiquetées avec les techniques de MITRE ATT&CK.

\`\`\`yaml
title: Tâche planifiée qui lance PowerShell encodé
id: 6f1b2c4e-0a7d-4c5e-9b1a-2d3e4f5a6b7c
status: experimental
description: Création d'une tâche planifiée dont l'action lance PowerShell avec une commande encodée.
references:
  - https://attack.mitre.org/techniques/T1053/005/
tags:
  - attack.persistence
  - attack.t1053.005
logsource:
  product: windows
  service: security
detection:
  selection:
    EventID: 4698
    TaskContent|contains: 'powershell'
  encodage:
    TaskContent|contains:
      - ' -enc'
      - ' -EncodedCommand'
  condition: selection and encodage
falsepositives:
  - Outils d'administration qui encodent leurs scripts (à documenter et exclure nommément)
level: high
\`\`\`

- \`logsource\` dit **où** chercher ; \`detection\` décrit **quoi** ; \`condition\` combine les sélections ; les **modificateurs** (\`|contains\`, \`|startswith\`, \`|endswith\`, \`|re\`) affinent la comparaison.
- \`falsepositives\` et \`level\` aident l'analyste qui recevra l'alerte.
- Des **règles de corrélation** Sigma décrivent les seuils et les suites d'événements (compter les événements, ou les valeurs distinctes d'un champ, dans une fenêtre de temps).
- Un convertisseur (\`sigma-cli\`, pySigma) traduit la règle dans le langage du SIEM.

### Les étapes d'une bonne règle

1. **Partir d'une technique** et de la façon dont elle apparaît dans **vos** journaux.
2. **Écrire** la logique la plus précise possible : les champs, les valeurs, la fenêtre, le seuil.
3. **Mesurer le bruit** : lancer la règle sur les trente derniers jours de journaux. Combien d'alertes ? Lesquelles sont légitimes ?
4. **Exclure nommément** les cas légitimes connus : *ce* serveur, *ce* compte de service, *ce* créneau. Jamais une exclusion large (« tous les administrateurs »), que l'attaquant utilisera.
5. **Tester** que la règle se déclenche vraiment : rejouer la technique dans un environnement de test. Le projet **Atomic Red Team** fournit de petits tests prêts à l'emploi, un par technique d'ATT&CK.
6. **Documenter** la réponse : une **fiche réflexe** qui dit à l'analyste ce que signifie l'alerte, ce qu'il doit vérifier et qui prévenir.
7. **Versionner** les règles dans un dépôt, avec revue, comme du code (« la détection en code ») : on sait qui a changé quoi, et pourquoi une exclusion existe.`),
  encadre('exemple', 'Une exclusion large, et ce qu\'elle coûte', `
La règle « PowerShell lancé par un processus Office » sonne cinquante fois par jour à cause d'une macro de la comptabilité. Exclure « tous les postes de la comptabilité » ferait taire la règle là où l'hameçonnage frappe le plus. La bonne exclusion vise la macro précise (le nom et l'empreinte du fichier, la ligne de commande exacte), et l'on demande au passage à la comptabilité de remplacer cette macro.`),
  encadre('a_retenir', 'À retenir', `
- Sigma : un format ouvert en YAML, traduit vers chaque SIEM ; des milliers de règles publiques.
- Partir d'une technique, écrire précis, mesurer le bruit sur les journaux passés.
- Exclure nommément, jamais largement.
- Tester en rejouant la technique (Atomic Red Team), documenter la réponse, versionner les règles.`),
  refs('sigma', 'atomic-red-team'),
]);

const etapes = ordre('cycle-d-une-regle', "Le cycle de vie d'une règle", 3,
  "Remettez dans l'ordre les étapes de création de la règle « pulvérisation de mots de passe sur le VPN ».", [
    'Choisir la technique T1110.003 et regarder comment elle apparaît dans les journaux du VPN',
    'Écrire la règle : dix comptes différents en échec depuis une adresse en dix minutes',
    'La lancer sur les trente derniers jours et examiner chaque alerte',
    'Exclure nommément l\'adresse du test de charge mensuel du VPN',
    'Rejouer une pulvérisation en environnement de test et vérifier l\'alerte',
    'Écrire la fiche réflexe et versionner la règle dans le dépôt',
  ], "Écrire, mesurer, exclure précisément, prouver que la règle se déclenche, puis documenter et versionner.");

const brouillon = `# regles/brouillon-echecs.yml - regle actuelle, livree avec le SIEM
title: Echec de connexion
status: stable
logsource:
  product: windows
  service: security
detection:
  selection:
    EventID: 4625
  condition: selection
level: high
`;

const evenementsVpn = `[
  {"horodatage": "2026-12-09T00:58:12Z", "source": "vpn", "action": "auth", "resultat": "echec", "utilisateur": "n.benali", "ip_source": "203.0.113.57"},
  {"horodatage": "2026-12-09T00:58:31Z", "source": "vpn", "action": "auth", "resultat": "echec", "utilisateur": "j.roche", "ip_source": "203.0.113.57"},
  {"horodatage": "2026-12-09T00:58:52Z", "source": "vpn", "action": "auth", "resultat": "echec", "utilisateur": "s.lambert", "ip_source": "203.0.113.57"},
  {"horodatage": "2026-12-09T01:01:40Z", "source": "vpn", "action": "auth", "resultat": "echec", "utilisateur": "e.marchand", "ip_source": "203.0.113.57"},
  {"horodatage": "2026-12-09T01:04:31Z", "source": "vpn", "action": "auth", "resultat": "succes", "utilisateur": "prestataire-wms", "ip_source": "203.0.113.57", "mfa": "exempte"},
  {"horodatage": "2026-12-09T07:41:02Z", "source": "vpn", "action": "auth", "resultat": "echec", "utilisateur": "h.perrin", "ip_source": "198.51.100.23"},
  {"horodatage": "2026-12-09T07:41:30Z", "source": "vpn", "action": "auth", "resultat": "echec", "utilisateur": "h.perrin", "ip_source": "198.51.100.23"},
  {"horodatage": "2026-12-09T07:42:05Z", "source": "vpn", "action": "auth", "resultat": "succes", "utilisateur": "h.perrin", "ip_source": "198.51.100.23", "mfa": "ok"}
]
`;

const mesure = `Mesure du bruit sur 30 jours (export du SIEM, donnees fictives)

Regle "Echec de connexion" (EventID 4625, tous comptes, tous postes)
  Alertes : 94 117   (environ 3 100 par jour)
  Principales origines :
    61 %  comptes de service dont le mot de passe a change (srv-impression, svc-scan)
    22 %  utilisateurs qui se trompent de mot de passe
     9 %  postes deconnectes du domaine (cache de mot de passe perime)
     8 %  autres
  Alertes traitees par l'equipe : 0

VPN (champ resultat = echec), regroupe par ip_source sur 10 minutes
  Adresses avec au moins 10 utilisateurs differents en echec : 2
    203.0.113.57    9 decembre, 11 utilisateurs, suivi d'un succes (prestataire-wms)
    192.0.2.10      chaque premier lundi du mois, 50 utilisateurs : test de charge du VPN par le prestataire reseau
  Adresses avec 3 echecs ou plus pour un meme utilisateur : 214 (oublis de mot de passe)

Taches planifiees creees (EventID 4698) dont l'action contient "powershell" : 37
  35 : outil d'inventaire "InvLogivia", action fixe :
       powershell.exe -NoProfile -File C:\\Program Files\\InvLogivia\\collecte.ps1
   1 : script de Julien (ticket CHG-2211)
   1 : srv-fichiers, 9 decembre, action "powershell.exe -NoP -W Hidden -enc SQBFAFgA..."
`;

const tp = {
  id: 'tp-ecrire-des-regles-sigma',
  type: 'pratique',
  titre: 'TP : remplacer une règle bruyante par deux règles Sigma',
  dureeEstimeeMinutes: 22,
  objectif: "À la fin de ce TP, vous saurez **analyser le bruit** d'une règle, écrire des règles **Sigma** précises (dont une règle de corrélation à seuil), choisir des **exclusions nommées**, et prévoir le **test** et la **fiche réflexe** qui les accompagnent.",
  environnement: "- Un éditeur de texte. Facultatif : `sigma-cli` (`pip install sigma-cli`) pour vérifier la syntaxe de vos règles (`sigma check`).\n- `regles/brouillon-echecs.yml` : la règle livrée avec le SIEM, qui alerte sur chaque échec de connexion Windows.\n- `exemples/evenements-vpn.json` : quelques événements du VPN, normalisés par le SIEM (champs `action`, `resultat`, `utilisateur`, `ip_source`).\n- `mesure-du-bruit.txt` : ce qu'ont donné, sur 30 jours, la règle actuelle et deux recherches préparées par Hugo.\n- Dans le SIEM de Logivia, les journaux du VPN sont déclarés avec `product: logivia_vpn` et `category: authentication`. Les données sont fictives.",
  fichiers: [
    { nom: 'regles/brouillon-echecs.yml', langage: 'yaml', description: 'La règle actuelle.', contenu: brouillon },
    { nom: 'exemples/evenements-vpn.json', langage: 'json', description: 'Des événements du VPN, normalisés.', contenu: evenementsVpn },
    { nom: 'mesure-du-bruit.txt', langage: 'texte', description: 'Le bruit mesuré sur 30 jours.', contenu: mesure },
  ],
  etapes: [
    {
      titre: 'Comprendre pourquoi la règle actuelle ne sert à rien',
      markdown: "Lisez la règle et la mesure du bruit. Qu'est-ce qu'elle détecte vraiment ? Qu'est-ce qu'elle a raté ?",
      resultat: "Elle alerte sur chaque échec de connexion Windows : 3 100 alertes par jour, aucune traitée. Elle ne regarde pas le VPN, donc elle a raté la pulvérisation du 9 décembre, noyée de toute façon dans le bruit. Son niveau `high` est trompeur.",
    },
    {
      titre: 'Écrire la règle de pulvérisation sur le VPN',
      markdown: "Écrivez une règle de base qui sélectionne les échecs d'authentification du VPN, puis une règle de **corrélation** Sigma de type `value_count` : au moins dix utilisateurs différents en échec depuis une même `ip_source` en dix minutes. Prévoyez l'exclusion du test de charge.",
      resultat: "Deux documents YAML : une règle de base nommée, et une corrélation qui compte les valeurs distinctes de `utilisateur` par `ip_source` sur 10 minutes. L'adresse du test de charge est exclue nommément dans la règle de base.",
    },
    {
      titre: 'Écrire la règle de tâche planifiée',
      markdown: "Écrivez une règle sur l'événement 4698 qui détecte une action PowerShell **encodée**, puis vérifiez sur la mesure du bruit combien d'alertes elle aurait données sur 30 jours.",
      resultat: "Une seule alerte sur 30 jours : la tâche de `srv-fichiers` du 9 décembre. L'outil d'inventaire lance un fichier, sans `-enc` ; le script de Julien ne l'utilise pas non plus.",
    },
    {
      titre: 'Prévoir le test et la fiche réflexe',
      markdown: "Pour chaque règle, notez comment vous vérifierez qu'elle se déclenche, et ce que l'analyste doit faire quand elle sonne.",
      resultat: "Un test rejoué en environnement de test (une pulvérisation contre un VPN de test, un test Atomic Red Team de T1053.005), et une fiche de quelques lignes par règle.",
    },
  ],
  verification: [
    { id: 'v1', texte: "J'ai expliqué pourquoi la règle actuelle ne sert à rien (bruit, aucune alerte traitée, VPN absent)" },
    { id: 'v2', texte: 'Ma règle de pulvérisation compte les utilisateurs distincts par adresse source sur dix minutes' },
    { id: 'v3', texte: "J'ai exclu nommément l'adresse du test de charge, pas une plage large" },
    { id: 'v4', texte: 'Ma règle de tâche planifiée vise la commande encodée et ne sonne pas sur l\'outil d\'inventaire' },
    { id: 'v5', texte: "J'ai prévu un test et une fiche réflexe pour chaque règle" },
  ],
  solution: {
    titre: 'Les règles proposées',
    markdown: "**Pulvérisation de mots de passe sur le VPN** :\n\n```yaml\ntitle: Échec d'authentification VPN\nname: logivia_vpn_echec_auth\nstatus: test\nlogsource:\n  product: logivia_vpn\n  category: authentication\ndetection:\n  selection:\n    action: auth\n    resultat: echec\n  test_de_charge:\n    ip_source: 192.0.2.10   # test de charge mensuel du prestataire réseau\n  condition: selection and not test_de_charge\nlevel: informational\n---\ntitle: Pulvérisation de mots de passe sur le VPN\nstatus: test\ncorrelation:\n  type: value_count\n  rules:\n    - logivia_vpn_echec_auth\n  group-by:\n    - ip_source\n  timespan: 10m\n  condition:\n    gte: 10\n    field: utilisateur\ntags:\n  - attack.credential-access\n  - attack.t1110.003\nfalsepositives:\n  - Test de charge du VPN non déclaré\nlevel: high\n```\n\n**Tâche planifiée qui lance PowerShell encodé** : la règle de la leçon « Écrire, tester et documenter une règle » convient telle quelle. Sur 30 jours, elle n'aurait sonné qu'une fois : le 9 décembre, sur `srv-fichiers`.\n\n**La règle actuelle** : la désactiver. Les échecs Windows restent utiles, mais autrement : une alerte pour un **compte d'administration** en échec répété, un tableau de bord des comptes de service en échec (à corriger par l'exploitation, pas par le SOC).\n\n**Pour aller plus loin** : une corrélation qui relie la pulvérisation à un **succès** depuis la même adresse dans l'heure (de type `temporal`) mérite le niveau `critical`. Sigma la permet ; tous les SIEM ne la traduisent pas encore.\n\n**Tests** :\n\n- pulvérisation : dix comptes de test en échec contre la passerelle VPN de préproduction, depuis une adresse de test ; l'alerte doit sortir en moins de dix minutes ;\n- tâche planifiée : le test Atomic Red Team de T1053.005 sur un poste de test, avec une commande encodée inoffensive.\n\n**Fiches réflexes** :\n\n- *Pulvérisation* : regarder si un succès suit depuis la même adresse ; si oui, couper la session, désactiver le compte, prévenir l'astreinte ; bloquer l'adresse ; vérifier que les comptes visés ont un second facteur.\n- *Tâche planifiée encodée* : décoder la commande (elle est en Base64, encodée en UTF-16), regarder qui a créé la tâche et depuis où ; si ce n'est pas un changement connu, isoler la machine par l'EDR et escalader.",
  },
  nettoyage: "Rien à remettre en état : les règles et les journaux sont fictifs. Ne lancez les tests Atomic Red Team que sur une machine de test, avec l'accord de son responsable.",
  references: ['sigma', 'atomic-red-team'],
};

const revision = fiches('fiches-d3', [
  ['Familles de détection', 'Indicateurs, événement unique, comportement, seuil, corrélation, anomalie.'],
  ['Faux positif', 'Une alerte sur une activité légitime.'],
  ['Faux négatif', 'Une attaque qui ne déclenche rien.'],
  ['Vrai positif bénin', "L'alerte est juste, mais l'action était prévue : relier au processus de changement."],
  ['Fatigue d\'alerte', 'Trop de bruit : les analystes cessent de lire, les vraies alertes passent.'],
  ['Sigma', 'Format ouvert en YAML, traduit vers chaque SIEM.'],
  ['Exclusion', 'Nommée et précise ; jamais « tous les administrateurs ».'],
  ['Atomic Red Team', 'Petits tests, un par technique, pour prouver qu\'une règle se déclenche.'],
]);

const qz = quiz('quiz-d3', 'Quiz du module 3', 8, [
  q('q1', 'Quelle famille de détection convient le mieux à la pulvérisation de mots de passe ?', [
    ['Un seuil : beaucoup de comptes différents en échec depuis une même adresse en peu de temps', true], ['Un indicateur : une adresse IP connue', false], ['Une anomalie de connexion la nuit', false], ['Aucune, c\'est indétectable', false],
  ], "L'attaquant essaie un mot de passe par compte pour éviter les verrouillages : on compte les comptes, pas les échecs."),
  q('q2', "Qu'est-ce qu'un faux positif ?", [
    ['Une alerte déclenchée par une activité légitime', true], ['Une attaque non détectée', false], ['Une alerte vraie mais bénigne', false], ['Une règle mal écrite qui ne se charge pas', false],
  ], 'Le faux négatif est l\'attaque non détectée.'),
  q('q3', "Une règle sonne 3 000 fois par jour et personne ne traite ses alertes. Quel est le risque ?", [
    ['Les vraies attaques se perdent dans le bruit : la fatigue d\'alerte', true], ['Aucun, il vaut mieux trop d\'alertes que pas assez', false], ['Le SIEM va tomber en panne', false], ['Les journaux seront effacés', false],
  ], "Une règle dont personne ne lit les alertes n'existe pas."),
  q('q4', 'À quoi sert le format Sigma ?', [
    ['À écrire une règle une fois et la traduire vers le langage de n\'importe quel SIEM', true], ['À chiffrer les journaux', false], ['À collecter les journaux', false], ['À remplacer MITRE ATT&CK', false],
  ], 'Un format ouvert en YAML, avec des milliers de règles publiques.', ['sigma']),
  q('q5', 'Une règle sonne sur une macro de la comptabilité. Quelle exclusion choisir ?', [
    ['La macro précise : nom, empreinte, ligne de commande exacte', true], ['Tous les postes de la comptabilité', false], ['Tous les fichiers Office', false], ['Désactiver la règle', false],
  ], "Une exclusion large crée un angle mort que l'attaquant utilisera."),
  vf('q6', "Une règle qui n'a jamais sonné en production fonctionne forcément.", false, "Il faut prouver qu'elle se déclenche en rejouant la technique en environnement de test.", ['atomic-red-team']),
  qm('q7', 'Que doit accompagner une règle de détection ? (plusieurs réponses)', [
    ['Une fiche réflexe pour l\'analyste', true], ['Un test qui prouve qu\'elle se déclenche', true], ['Une version dans un dépôt, avec revue', true], ['Une exclusion de tous les administrateurs', false],
  ], 'La détection se gère comme du code.'),
  q('q8', "Qu'apporte la corrélation par rapport à une règle sur un événement isolé ?", [
    ['Elle relie des événements de sources différentes qui, ensemble, racontent une attaque', true], ['Elle réduit le volume des journaux', false], ['Elle chiffre les alertes', false], ['Elle remplace l\'EDR', false],
  ], "Échecs, puis succès, puis connexion à un serveur : chacun seul n'est rien."),
  vf('q9', "Un compte ajouté au groupe des administrateurs lors d'un changement validé est un vrai positif bénin.", true, "L'alerte est juste ; on la relie au processus de changement sans supprimer la règle."),
  q('q10', 'Pourquoi lancer une nouvelle règle sur les trente derniers jours de journaux avant de l\'activer ?', [
    ['Pour mesurer son bruit et repérer les cas légitimes à exclure', true], ['Pour remplir le SIEM', false], ['Pour la traduire en Sigma', false], ['Ce n\'est pas utile', false],
  ], 'On sait ainsi combien d\'alertes elle produira, et pourquoi.'),
]);

export default {
  id: 'd3-ecrire-des-regles',
  titre: 'Écrire des règles de détection',
  resume: "Les familles de détection (indicateurs, événement unique, comportement, seuil, corrélation, anomalie), les faux positifs, les faux négatifs et la fatigue d'alerte. Écrire une règle en Sigma, mesurer son bruit, exclure nommément, la tester avec Atomic Red Team, la documenter et la versionner. TP : remplacer une règle bruyante par deux règles Sigma.",
  objectifs: [
    'Choisir la famille de détection adaptée à une technique',
    'Écrire une règle Sigma, y compris une corrélation à seuil',
    'Mesurer le bruit d\'une règle et choisir des exclusions précises',
    'Tester une règle et documenter la réponse attendue',
  ],
  activites: [types, ecrire, etapes, tp, revision, qz],
};
