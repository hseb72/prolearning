import { lecon, texte, encadre, approfondir, refs, q, qm, vf, quiz, fiches } from '../cyber-fondamentaux/h.mjs';

const sources = lecon('choisir-les-sources', 'Choisir les sources', 11, [
  texte(`
Les formations précédentes ont appris à **produire** des journaux : événements Windows et Linux (« Durcir les systèmes »), pare-feu, DNS et VPN (« Réseaux et protocoles »), connexions et fournisseur d'identité (« Identités et accès »), journaux applicatifs (« Sécurité des applications web »), audit du cloud et de Kubernetes (« Sécurité du cloud et des conteneurs »). Il s'agit maintenant de les **rassembler** pour les exploiter.

### Toutes les sources ne se valent pas

| Source | Ce qu'elle montre | Valeur pour la détection | Volume |
|---|---|---|---|
| **Annuaire et fournisseur d'identité** | Connexions, échecs, changements de comptes et de groupes | Très forte : presque toute attaque passe par un compte | Moyen |
| **Outil de protection des postes (EDR)** | Processus, commandes, fichiers, connexions des machines | Très forte : l'exécution, la persistance, le vol d'identifiants | Élevé, mais déjà filtré par l'outil |
| **VPN et accès distants** | Qui se connecte, d'où, quand | Forte : l'accès initial | Faible |
| **Audit du cloud et de Kubernetes** | Qui a changé quoi dans les comptes et le cluster | Forte | Moyen |
| **Messagerie** | Pièces jointes, liens, règles de transfert créées | Forte : l'hameçonnage, première porte d'entrée | Moyen |
| **DNS et mandataire web** | Les domaines contactés | Forte : commande et contrôle, exfiltration | Élevé |
| **Pare-feu** | Les flux autorisés et refusés | Moyenne : utile pour enquêter, bruyant pour alerter | Très élevé |
| **Applications métier** | Actions sensibles (changement d'adresse, export) | Ciblée : fraude et vol de données | Variable |

On raccorde d'abord les sources à **forte valeur et volume raisonnable**, celles qu'exigent les premiers cas d'usage. Le coût d'un SIEM dépend souvent du volume ingéré : mieux vaut filtrer à la source les événements inutiles (les connexions réussies des comptes machines toutes les cinq minutes) que tout envoyer.

### Ce que l'ANSSI recommande

Les recommandations de l'ANSSI sur la journalisation insistent sur des sources et des événements précis : authentifications et usages de privilèges, changements de comptes et de droits, démarrage et arrêt des services, création de tâches planifiées et de services, modifications de la politique de sécurité, accès aux ressources sensibles. Elles demandent aussi de **journaliser la journalisation** : l'arrêt d'un agent de collecte, l'effacement d'un journal (événement Windows 1102) sont des alertes en soi.`),
  encadre('a_retenir', 'À retenir', `
- Les sources à raccorder en premier : identités, EDR, VPN, audit du cloud, messagerie, DNS.
- Le pare-feu sert surtout à enquêter ; ses journaux sont très volumineux.
- Filtrer à la source ce qui est inutile ; le coût suit souvent le volume.
- L'arrêt d'une collecte ou l'effacement d'un journal est une alerte en soi.`),
  refs('anssi-journalisation', 'ms-evenements'),
]);

const centraliser = lecon('centraliser-et-normaliser', 'Centraliser, horodater, normaliser, conserver', 12, [
  texte(`
### Collecter

Les journaux arrivent par plusieurs chemins : un **agent** installé sur la machine qui lit les journaux locaux, le protocole **syslog** (de préférence sur TLS, puisqu'il est en clair par défaut), ou l'**API** d'un service en ligne. Chaque chemin peut tomber en panne sans bruit : on surveille qu'une source qui envoyait mille événements par heure n'en envoie pas soudain zéro.

### Horodater

Une enquête consiste souvent à **reconstituer une chronologie** à partir de sources différentes. Elle échoue si les horloges divergent ou si les fuseaux sont mélangés :

- toutes les machines se synchronisent sur une même source de temps (**NTP**) ;
- chaque événement porte son **fuseau** explicite, ou mieux, tout est stocké en **UTC** et affiché à l'heure locale ;
- on se méfie des formats ambigus : \`09/12/2026\` est le 9 décembre en France et le 12 septembre aux États-Unis ; les journaux syslog traditionnels n'ont ni année ni fuseau.

### Normaliser

Chaque source nomme les choses à sa façon : \`src\`, \`SourceAddress\`, \`client.ip\`, \`IpAddress\`. La **[[normalisation]]** range chaque événement dans un **schéma commun** (OCSF, Elastic Common Schema, ou le modèle du SIEM) : une adresse source s'appelle partout de la même façon, un compte aussi. Une règle écrite une fois s'applique alors à toutes les sources du même type, et une recherche « tout ce qu'a fait ce compte » parcourt d'un coup l'annuaire, le VPN et le cloud.

On **enrichit** aussi à l'arrivée : le pays d'une adresse IP, le propriétaire et la criticité d'une machine, le service d'un utilisateur.

### Conserver et protéger

- **La durée** : assez longue pour enquêter sur une intrusion découverte tard. L'ANSSI recommande de conserver les journaux de sécurité **au moins six mois**, idéalement un an ; on garde souvent quelques semaines « chaudes » (interrogeables vite) et le reste « froid » (archivé, moins cher).
- **Les données personnelles** : les journaux en contiennent (comptes, adresses, parfois contenus). Le RGPD s'applique : finalité de sécurité déclarée, durée limitée, accès restreint, information des salariés (module 5). La CNIL a publié une recommandation sur les mesures de journalisation, qui retient une durée de six mois à un an dans le cas général.
- **L'intégrité** : un attaquant qui obtient les droits d'administration cherche à effacer ses traces. Les journaux partent **vite** vers le SIEM, qui est administré par d'autres comptes que le reste du système, et leur stockage est protégé contre la modification.

**Schéma : le trajet d'un événement.**

\`\`\`text

 SOURCE (serveur, VPN, cloud)
 horloge synchronisée (NTP)
      │ agent, syslog TLS, API
      ▼
 COLLECTE
 surveillée : une source
 muette est une alerte
      │
      ▼
 SIEM
 normalisation, enrichis-
 sement, règles, recherche
      │
      ▼
 STOCKAGE PROTÉGÉ
 chaud quelques semaines,
 froid jusqu'à un an
\`\`\``),
  encadre('a_retenir', 'À retenir', `
- Collecte par agent, syslog sur TLS ou API ; surveiller les sources qui se taisent.
- Horloges synchronisées, fuseaux explicites, stockage en UTC.
- Normaliser dans un schéma commun et enrichir à l'arrivée.
- Conserver six mois à un an, protéger contre l'effacement, respecter le RGPD.`),
  refs('anssi-journalisation', 'ocsf', 'nist-800-92', 'cnil-journalisation'),
]);

const vpn = `# vpn.log - passerelle VPN de Logivia (heure UTC, format ISO 8601)
2026-12-09T00:58:12Z auth=fail user=n.benali src=203.0.113.57
2026-12-09T00:58:31Z auth=fail user=j.roche src=203.0.113.57
2026-12-09T00:58:52Z auth=fail user=s.lambert src=203.0.113.57
2026-12-09T00:59:10Z auth=fail user=l.fontaine src=203.0.113.57
2026-12-09T00:59:33Z auth=fail user=k.haddad src=203.0.113.57
2026-12-09T00:59:51Z auth=fail user=c.dubois src=203.0.113.57
2026-12-09T01:00:14Z auth=fail user=h.perrin src=203.0.113.57
2026-12-09T01:00:35Z auth=fail user=p.mercier src=203.0.113.57
2026-12-09T01:00:58Z auth=fail user=t.weber src=203.0.113.57
2026-12-09T01:01:19Z auth=fail user=b.muller src=203.0.113.57
2026-12-09T01:01:40Z auth=fail user=e.marchand src=203.0.113.57
2026-12-09T01:04:31Z auth=ok user=prestataire-wms src=203.0.113.57 mfa=exempte ip_attribuee=10.8.0.23
2026-12-09T03:12:40Z session=fin user=prestataire-wms ip_attribuee=10.8.0.23 duree=7689s
2026-12-09T06:52:03Z auth=ok user=j.roche src=198.51.100.14 mfa=ok ip_attribuee=10.8.0.31
`;

const windows = `# srv-fichiers - extrait du journal Securite (export, heure locale de Paris, jj/mm/aaaa)
09/12/2026 02:06:05  4624  Ouverture de session reussie   Compte=LOGIVIA\\prestataire-wms  Type=3  Source=10.8.0.23
09/12/2026 02:12:48  5140  Acces a un partage reseau     Compte=LOGIVIA\\prestataire-wms  Partage=\\\\*\\Compta  Source=10.8.0.23
09/12/2026 02:13:02  5140  Acces a un partage reseau     Compte=LOGIVIA\\prestataire-wms  Partage=\\\\*\\RH     Source=10.8.0.23
09/12/2026 02:31:44  4698  Tache planifiee creee         Compte=LOGIVIA\\prestataire-wms  Tache=\\MiseAJourWMS  Action=powershell.exe -NoP -W Hidden -enc SQBFAFgA...
09/12/2026 03:00:00  4624  Ouverture de session reussie   Compte=LOGIVIA\\svc-sauvegarde  Type=5  Source=-
09/12/2026 04:09:57  4634  Fermeture de session           Compte=LOGIVIA\\prestataire-wms  Type=3
`;

const parefeu = `# fw01 - pare-feu de sortie (syslog : heure UTC, sans annee)
Dec  9 01:32:10 fw01 action=allow src=10.0.20.15 dst=203.0.113.80 dport=443 proto=tcp sent=1840 rcvd=5213 duree=2
Dec  9 01:41:03 fw01 action=allow src=10.0.20.15 dst=203.0.113.80 dport=443 proto=tcp sent=2412339201 rcvd=88210 duree=1835
Dec  9 02:00:05 fw01 action=allow src=10.0.20.15 dst=10.0.30.5 dport=443 proto=tcp sent=10522331904 rcvd=1203 duree=3410
Dec  9 02:15:44 fw01 action=deny src=10.0.20.15 dst=203.0.113.81 dport=4444 proto=tcp sent=0 rcvd=0 duree=0
`;

const tp = {
  id: 'tp-reconstituer-une-chronologie',
  type: 'pratique',
  titre: 'TP : reconstituer une chronologie à partir de trois sources',
  dureeEstimeeMinutes: 22,
  objectif: "À la fin de ce TP, vous saurez **ramener des journaux de sources différentes à une même heure**, les **relier** par les comptes et les adresses, et **reconstituer la chronologie** d'une intrusion, étape par étape, avec les tactiques de MITRE ATT&CK.",
  environnement: "- Un éditeur de texte ou un tableur.\n- Trois extraits de journaux de la nuit du 8 au 9 décembre 2026 : la passerelle VPN, le journal Sécurité du serveur de fichiers `srv-fichiers` (adresse 10.0.20.15), le pare-feu de sortie.\n- Contexte : les adresses 10.8.0.x sont attribuées par le VPN ; 10.0.30.5 est le serveur de sauvegarde, et la sauvegarde de `srv-fichiers` démarre chaque nuit à 3 h, heure de Paris ; le compte `prestataire-wms` sert au prestataire qui maintient le logiciel d'entrepôt, et il a été exempté du second facteur « temporairement » il y a huit mois. En décembre, Paris est à UTC+1.\n- Les journaux sont fictifs, et simplifiés pour tenir dans l'exercice.",
  fichiers: [
    { nom: 'journaux/vpn.log', langage: 'texte', description: 'La passerelle VPN, en UTC.', contenu: vpn },
    { nom: 'journaux/srv-fichiers-securite.txt', langage: 'texte', description: 'Le journal Sécurité du serveur de fichiers, en heure de Paris.', contenu: windows },
    { nom: 'journaux/fw01.log', langage: 'texte', description: 'Le pare-feu de sortie, en UTC, sans année.', contenu: parefeu },
  ],
  etapes: [
    {
      titre: 'Ramener tout à la même heure',
      markdown: "Pour chaque fichier, notez son fuseau et son format de date. Choisissez une heure de référence (UTC est le choix habituel) et convertissez les heures du journal Windows.",
      resultat: "Le VPN et le pare-feu sont en UTC ; le journal Windows est en heure de Paris (UTC+1) et au format jour/mois. Il faut donc retirer une heure aux événements Windows : l'ouverture de session de 02:06:05 a eu lieu à 01:06:05 UTC, la tâche planifiée de 02:31:44 à 01:31:44 UTC.",
    },
    {
      titre: 'Relier les sources',
      markdown: "Trouvez ce qui relie les trois journaux : un compte, une adresse attribuée par le VPN, l'adresse du serveur.",
      resultat: "Le compte `prestataire-wms` se connecte au VPN depuis 203.0.113.57 et reçoit 10.8.0.23 ; cette même adresse ouvre une session sur `srv-fichiers` ; `srv-fichiers` (10.0.20.15) contacte ensuite 203.0.113.80 sur Internet.",
    },
    {
      titre: 'Écrire la chronologie',
      markdown: "Dressez la liste des événements en UTC, du premier au dernier. Pour chacun, indiquez la tactique de MITRE ATT&CK. Écartez ce qui est normal.",
      resultat: "Une chronologie d'une dizaine de lignes, de la rafale d'échecs sur le VPN jusqu'à la tentative de connexion refusée sur le port 4444, sans la sauvegarde de 02:00 UTC ni la connexion de Julien à 06:52.",
    },
    {
      titre: 'Conclure et proposer',
      markdown: "Qu'est-ce qui a permis l'intrusion ? Quelles données sont probablement sorties ? Quelles règles de détection auraient donné l'alerte, et à quel moment ?",
      resultat: "Un compte exempté de second facteur, deviné par pulvérisation ; environ 2,4 Go probablement sortis après l'accès aux partages Compta et RH. Trois règles auraient donné l'alerte : la pulvérisation sur le VPN (dès 01:01), une tâche planifiée qui lance PowerShell encodé (01:31), un envoi massif vers une adresse inconnue (01:41).",
    },
  ],
  verification: [
    { id: 'v1', texte: "J'ai converti les heures du journal Windows en UTC en retirant une heure" },
    { id: 'v2', texte: "J'ai relié le VPN et le serveur de fichiers par l'adresse 10.8.0.23" },
    { id: 'v3', texte: 'Ma chronologie place la tâche planifiée avant le gros envoi vers 203.0.113.80' },
    { id: 'v4', texte: "J'ai écarté la sauvegarde vers 10.0.30.5 et la connexion de Julien comme normales" },
    { id: 'v5', texte: "J'ai identifié l'exemption de second facteur comme cause de l'intrusion" },
  ],
  solution: {
    titre: 'La chronologie, en UTC',
    markdown: "| Heure (UTC) | Source | Événement | Tactique |\n|---|---|---|---|\n| 00:58:12 → 01:01:40 | VPN | 11 échecs, 11 comptes différents, une tentative chacun, depuis 203.0.113.57 | Accès aux identifiants (pulvérisation, T1110.003) |\n| 01:04:31 | VPN | Connexion réussie de `prestataire-wms`, **sans second facteur**, adresse 10.8.0.23 | Accès initial (comptes valides, T1078) |\n| 01:06:05 | srv-fichiers | Session réseau ouverte par `prestataire-wms` depuis 10.8.0.23 | Mouvement latéral |\n| 01:12:48 → 01:13:02 | srv-fichiers | Accès aux partages `Compta` et `RH` | Collecte |\n| 01:31:44 | srv-fichiers | Tâche planifiée `\\MiseAJourWMS` qui lance PowerShell caché et encodé | Persistance, exécution (T1053) |\n| 01:32:10 | Pare-feu | Premier contact court de srv-fichiers avec 203.0.113.80:443 | Commande et contrôle |\n| 01:41:03 | Pare-feu | Envoi de 2,4 Go vers 203.0.113.80:443 pendant 30 minutes | Exfiltration |\n| 02:15:44 | Pare-feu | Tentative vers 203.0.113.81:4444, **refusée** | Commande et contrôle |\n| 03:09:57 | srv-fichiers | Fin de la session du compte | |\n| 03:12:40 | VPN | Fin de la session VPN | |\n\n**Écartés** : à 02:00:05 UTC (3 h à Paris), les 10,5 Go vers 10.0.30.5 sont la sauvegarde habituelle, comme la session `svc-sauvegarde` de type 5 (service) ; à 06:52, Julien se connecte normalement, avec second facteur.\n\n**Le piège de l'heure** : lu sans conversion, le journal Windows place la tâche planifiée à 02:31, *après* l'envoi de 01:41, et l'on croirait que la tâche n'a rien à voir. Une fois tout en UTC, la tâche précède de dix minutes le premier contact avec 203.0.113.80 : c'est probablement elle qui envoie les données.\n\n**La cause** : un compte de prestataire exempté du second facteur « temporairement » depuis huit mois, avec un mot de passe assez faible pour être deviné en onze essais sur onze comptes. Il avait en plus des droits de lecture sur les partages Compta et RH, sans rapport avec la maintenance du logiciel d'entrepôt.\n\n**Les données** : environ 2,4 Go, probablement extraits des partages Compta et RH, dont des données personnelles de salariés. C'est un incident à notifier peut-être à la CNIL sous 72 heures (formation « Gouvernance, risques et conformité ») ; la formation « Réponse aux incidents » en reprend la conduite.\n\n**Les règles qui auraient alerté** :\n\n1. dix comptes différents en échec depuis une même adresse en dix minutes sur le VPN (01:01), alerte haute si un succès suit (01:04) ;\n2. création d'une tâche planifiée qui lance PowerShell avec une commande encodée (01:31) ;\n3. plus de 500 Mo envoyés vers une adresse jamais vue en une session (01:41).\n\nEt une mesure, plus forte que les trois : supprimer l'exemption de second facteur.",
  },
  nettoyage: "Rien à remettre en état : les journaux sont fictifs.",
  references: ['mitre-attack', 'anssi-journalisation'],
};

const revision = fiches('fiches-d2', [
  ['Sources prioritaires', 'Identités, EDR, VPN, audit du cloud, messagerie, DNS.'],
  ['Pare-feu', 'Très volumineux : surtout utile pour enquêter.'],
  ['Journaliser la journalisation', "L'arrêt d'une collecte ou l'effacement d'un journal (1102) est une alerte."],
  ['Horodatage', 'NTP partout, fuseau explicite, stockage en UTC.'],
  ['Formats piégeux', '09/12 : 9 décembre en France, 12 septembre aux États-Unis ; syslog sans année ni fuseau.'],
  ['Normalisation', 'Un schéma commun : une règle écrite une fois vaut pour toutes les sources.'],
  ['Conservation', 'Six mois à un an ; chaud quelques semaines, froid ensuite.'],
  ['Intégrité', 'Envoyer vite les journaux vers un SIEM administré par d\'autres comptes.'],
]);

const qz = quiz('quiz-d2', 'Quiz du module 2', 8, [
  q('q1', 'Quelle source raccorder en priorité au SIEM ?', [
    ["Les journaux de l'annuaire et du fournisseur d'identité", true], ['Tous les flux autorisés du pare-feu', false], ['Les journaux de l\'imprimante', false], ['Les journaux de débogage des applications', false],
  ], 'Presque toute attaque passe par un compte.'),
  vf('q2', "L'effacement d'un journal Windows (événement 1102) doit déclencher une alerte.", true, "Un attaquant efface ses traces : c'est un signal fort.", ['ms-evenements']),
  q('q3', 'Pourquoi stocker tous les événements en UTC ?', [
    ['Pour pouvoir comparer des sources de fuseaux différents sans erreur', true], ['Parce que la loi l\'impose', false], ['Pour économiser de la place', false], ['Parce que les serveurs sont en Angleterre', false],
  ], "Une heure d'écart suffit à inverser l'ordre de deux événements."),
  q('q4', 'Que permet la normalisation des journaux ?', [
    ['Écrire une règle ou une recherche une seule fois pour toutes les sources du même type', true], ['Chiffrer les journaux', false], ['Réduire le nombre de sources', false], ['Supprimer les données personnelles', false],
  ], 'Une adresse source porte le même nom partout.', ['ocsf']),
  q('q5', 'Combien de temps conserver les journaux de sécurité ?', [
    ['Six mois au moins, idéalement un an', true], ['Une semaine', false], ['Dix ans', false], ['Le moins possible', false],
  ], "Une intrusion est souvent découverte tard ; la durée reste limitée au regard du RGPD.", ['cnil-journalisation']),
  qm('q6', 'Lesquels sont des pièges d\'horodatage ? (plusieurs réponses)', [
    ['Une date au format 09/12/2026 lue par un outil américain', true], ['Un journal syslog sans année ni fuseau', true], ['Des machines non synchronisées par NTP', true], ['Un horodatage ISO 8601 avec le suffixe Z', false],
  ], 'Le format ISO 8601 avec fuseau est sans ambiguïté.'),
  q('q7', 'Une source qui envoyait mille événements par heure n\'en envoie plus aucun. Que faire ?', [
    ['La traiter comme une alerte : panne de collecte ou attaquant qui coupe la journalisation', true], ['Rien, c\'est une nuit calme', false], ['Supprimer la source du SIEM', false], ['Attendre la fin du mois', false],
  ], 'Une source muette est un angle mort.'),
  q('q8', 'Pourquoi le SIEM doit-il être administré par d\'autres comptes que le reste du système ?', [
    ['Pour qu\'un attaquant administrateur du système ne puisse pas effacer ses traces', true], ['Pour des raisons de licence', false], ['Pour aller plus vite', false], ['Ce n\'est pas nécessaire', false],
  ], "L'intégrité des journaux en dépend."),
  vf('q9', "Les journaux de sécurité ne contiennent pas de données personnelles.", false, "Comptes, adresses, parfois contenus : le RGPD s'applique."),
  q('q10', "Comment syslog doit-il transporter les journaux sur le réseau ?", [
    ['Sur TLS, puisqu\'il est en clair par défaut', true], ['En clair, ce n\'est que du texte', false], ['Par courriel', false], ['Sur clé USB', false],
  ], 'Les journaux révèlent beaucoup sur le système.'),
]);

export default {
  id: 'd2-collecter-et-centraliser',
  titre: 'Collecter et centraliser les journaux',
  resume: "Choisir les sources selon leur valeur pour la détection et leur volume. Collecter, horodater (NTP, UTC, formats piégeux), normaliser dans un schéma commun, enrichir, conserver six mois à un an et protéger contre l'effacement, dans le respect du RGPD. TP : reconstituer la chronologie d'une intrusion à partir de trois sources.",
  objectifs: [
    'Choisir les sources à raccorder en priorité',
    'Organiser une collecte fiable et un horodatage cohérent',
    'Expliquer l\'intérêt de la normalisation et de l\'enrichissement',
    "Reconstituer la chronologie d'une intrusion à partir de sources différentes",
  ],
  activites: [sources, centraliser, tp, revision, qz],
};
