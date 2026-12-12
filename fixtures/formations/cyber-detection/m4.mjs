import { lecon, texte, encadre, approfondir, refs, q, qm, vf, quiz, fiches } from '../cyber-fondamentaux/h.mjs';

const trier = lecon('trier-une-alerte', 'Trier une alerte', 12, [
  texte(`
Une alerte n'est pas un incident : c'est une **question** posée à l'analyste. Le **[[triage]]** consiste à y répondre vite et de façon reproductible.

### Les quatre temps du triage

1. **Qualifier** : que dit l'alerte, exactement ? Quelle règle, quelle machine, quel compte, à quelle heure (en UTC) ?
2. **Enrichir** : qui est ce compte, que fait cette machine, est-ce un actif critique ? L'adresse est-elle connue (renseignement sur la menace, historique) ? Y a-t-il eu un changement prévu ? D'autres alertes touchent-elles la même machine ou le même compte ?
3. **Décider** :
   - **faux positif** : l'activité est légitime et la règle s'est trompée ; on la règle (exclusion nommée) ;
   - **vrai positif bénin** : l'alerte est juste, l'action était prévue ; on la relie au changement ;
   - **vrai positif** : c'est une attaque, ou un doute sérieux subsiste ;
4. **Escalader ou clore** : un vrai positif devient un **incident**, confié à l'astreinte selon la fiche réflexe ; tout le reste se clôt **avec une justification écrite**, que quelqu'un pourra relire.

### Prioriser la file

Les alertes ne se traitent pas dans l'ordre d'arrivée. On commence par celles qui combinent :

- une **gravité** élevée (exécution de code, compte à privilèges, exfiltration) ;
- un **actif critique** (contrôleur de domaine, serveur de paie, portail client) ;
- une **corrélation** : plusieurs alertes sur la même machine ou le même compte racontent souvent la même histoire, et forment **un seul** incident.

### Vérifier hors bande

Quand une alerte met en cause une personne (un administrateur qui crée un compte, une connexion depuis l'étranger), on vérifie auprès d'elle **par un autre canal** que celui qui est peut-être compromis : un appel à un numéro connu, pas un courriel ni une messagerie liée au compte en cause.

### La fatigue d'alerte

Un analyste qui traite deux cents alertes par jour, dont quatre-vingt-dix-huit pour cent de faux positifs, finit par clore sans lire. Les remèdes :

- régler ou supprimer les règles qui ne produisent jamais de vrai positif ;
- regrouper les alertes liées en un seul dossier ;
- automatiser l'enrichissement (qui est le compte, quel est l'actif), pour que l'analyste n'ait plus qu'à juger ;
- mesurer le taux de faux positifs de chaque règle et le revoir chaque mois (module 5).`),
  encadre('exemple', 'Logivia : deux alertes, une histoire', `
Lundi matin, Hugo voit deux alertes sur PC-COMPTA-03 : à 9 h 12, Word lance PowerShell avec une commande encodée ; à 9 h 40, 4 Go partent vers un service de stockage en ligne. Traitées séparément, la seconde aurait pu passer pour une sauvegarde personnelle. Ensemble, elles décrivent un hameçonnage suivi d'une exfiltration : un seul incident, à escalader tout de suite.`),
  encadre('a_retenir', 'À retenir', `
- Qualifier, enrichir, décider, escalader ou clore : toujours avec une justification écrite.
- Prioriser par gravité, criticité de l'actif et corrélation ; des alertes liées forment un seul incident.
- Vérifier hors bande quand une personne est en cause.
- Réduire la fatigue d'alerte : régler, regrouper, automatiser l'enrichissement, mesurer.`),
  refs('anssi-pdis', 'mitre-attack'),
]);

const actifs = `Contexte de Logivia pour le triage (donnees fictives)

Personnes
  s.lambert   Sophie Lambert, DAF. En conges au Portugal du 5 au 16 decembre (calendrier partage). Telephone et portable professionnels avec elle.
  h.perrin    Hugo Perrin, apprenti. A change son mot de passe le lundi 14 decembre a 8 h 50 (journal de l'annuaire).
  j.roche     Julien Roche, administrateur systeme. Seul a creer les comptes de service, toujours avec un ticket de changement (CHG-xxxx).
  a.martin    Alice Martin, comptable, utilise PC-COMPTA-03.

Machines et adresses
  PC-COMPTA-03  poste de la comptabilite (acces aux partages Compta et a la paie)
  10.0.10.44    scanner de vulnerabilites, balayage hebdomadaire le mardi de 22 h a 23 h 30
  srv-dc01      controleur de domaine (actif critique)

Changements prevus cette semaine
  CHG-2240  mise a jour du portail client, jeudi soir
  Aucun changement ne prevoit la creation d'un compte de service.

Renseignement sur la menace
  CERT-FR, 11 decembre : campagne d'hameconnage visant les services comptables avec des documents Word "Relance facture" qui lancent PowerShell encode.
`;

const alertes = `[
  {
    "id": "A1",
    "heure_utc": "2026-12-14T07:03:11Z",
    "regle": "Connexion VPN depuis un nouveau pays",
    "niveau": "moyen",
    "details": {"utilisateur": "s.lambert", "pays": "PT", "ip_source": "198.51.100.140", "mfa": "ok", "appareil": "portable-dsi-0412 (connu)"}
  },
  {
    "id": "A2",
    "heure_utc": "2026-12-14T08:12:40Z",
    "regle": "Processus Office qui lance PowerShell",
    "niveau": "eleve",
    "details": {"machine": "PC-COMPTA-03", "utilisateur": "a.martin", "parent": "WINWORD.EXE", "fichier": "Relance_facture_4471.docm", "commande": "powershell.exe -nop -w hidden -enc JABjAD0ATgBlAHcALQBPAGIA..."}
  },
  {
    "id": "A3",
    "heure_utc": "2026-12-15T21:05:00Z",
    "regle": "Balayage de ports interne",
    "niveau": "moyen",
    "details": {"ip_source": "10.0.10.44", "ports_distincts": 1000, "machines_visees": 254}
  },
  {
    "id": "A4",
    "heure_utc": "2026-12-14T07:55:20Z",
    "regle": "Echecs de connexion repetes",
    "niveau": "faible",
    "details": {"utilisateur": "h.perrin", "echecs": 10, "source": "messagerie, appareil iPhone-HP (connu)", "fenetre": "07:52 -> 07:55"}
  },
  {
    "id": "A5",
    "heure_utc": "2026-12-14T09:31:02Z",
    "regle": "Ajout au groupe Admins du domaine",
    "niveau": "eleve",
    "details": {"compte_ajoute": "svc-backup2", "par": "j.roche", "machine": "srv-dc01", "compte_cree_a": "09:30:41Z", "ticket": null}
  },
  {
    "id": "A6",
    "heure_utc": "2026-12-14T08:40:15Z",
    "regle": "Envoi massif vers un stockage en ligne",
    "niveau": "moyen",
    "details": {"machine": "PC-COMPTA-03", "destination": "stockage-en-ligne.example", "volume": "4,1 Go", "duree": "18 min"}
  }
]
`;

const tp = {
  id: 'tp-trier-une-file-d-alertes',
  type: 'pratique',
  titre: "TP : trier la file d'alertes du lundi matin",
  dureeEstimeeMinutes: 20,
  objectif: "À la fin de ce TP, vous saurez **trier** une file d'alertes : qualifier, enrichir avec le contexte, décider (faux positif, vrai positif bénin, vrai positif), **regrouper** les alertes liées et **prioriser** ce qui part en incident.",
  environnement: "- Un éditeur de texte.\n- `alertes.json` : les six alertes en attente lundi 14 décembre au matin (l'alerte A3 date du mardi suivant ; elle est jointe pour l'exercice).\n- `contexte-actifs.txt` : ce que l'équipe sait des personnes, des machines, des changements prévus, et la dernière alerte du CERT-FR.\n- Les données sont fictives.",
  fichiers: [
    { nom: 'alertes.json', langage: 'json', description: "La file d'alertes.", contenu: alertes },
    { nom: 'contexte-actifs.txt', langage: 'texte', description: 'Le contexte pour enrichir les alertes.', contenu: actifs },
  ],
  etapes: [
    {
      titre: 'Qualifier et enrichir chaque alerte',
      markdown: "Pour chaque alerte, notez ce qu'elle dit exactement, puis ce que le contexte y ajoute : qui, quelle machine, quel changement prévu, quel renseignement.",
      resultat: 'Un tableau de six lignes : alerte, faits, contexte.',
    },
    {
      titre: 'Décider',
      markdown: 'Classez chaque alerte : faux positif, vrai positif bénin, vrai positif, ou doute à lever. Justifiez en une phrase.',
      resultat: "Deux alertes sont bénignes, une est un faux positif à régler, une demande une vérification immédiate hors bande, et deux sont un vrai positif.",
    },
    {
      titre: 'Regrouper et prioriser',
      markdown: "Repérez les alertes qui racontent la même histoire. Dans quel ordre traitez-vous la file ? Que faites-vous **dans les cinq premières minutes** ?",
      resultat: 'Un ou deux incidents, avec une action immédiate pour chacun.',
    },
    {
      titre: 'Améliorer les règles',
      markdown: "Pour le faux positif et les alertes bénignes, proposez un réglage qui réduirait le bruit sans créer d'angle mort.",
      resultat: 'Une exclusion nommée et un enrichissement automatique.',
    },
  ],
  verification: [
    { id: 'v1', texte: "J'ai relié A2 et A6, sur la même machine, en un seul incident" },
    { id: 'v2', texte: "J'ai traité A5 comme un doute sérieux, vérifié auprès de Julien par un autre canal" },
    { id: 'v3', texte: "J'ai classé A1 et A4 comme bénignes, avec une justification tirée du contexte" },
    { id: 'v4', texte: "J'ai proposé une exclusion nommée pour A3, limitée à l'adresse et au créneau du scanner" },
    { id: 'v5', texte: "J'ai commencé par isoler PC-COMPTA-03 et par lever le doute sur A5" },
  ],
  solution: {
    titre: 'Le triage proposé',
    markdown: "| Alerte | Décision | Justification |\n|---|---|---|\n| **A2** Word lance PowerShell encodé | **Vrai positif, critique** | Document `.docm` « Relance facture », commande cachée et encodée : exactement la campagne signalée par le CERT-FR le 11 décembre |\n| **A6** 4,1 Go vers un stockage en ligne | **Vrai positif, lié à A2** | Même machine, 28 minutes après A2 : exfiltration probable des partages Compta et de la paie |\n| **A5** `svc-backup2` ajouté aux Admins du domaine | **Doute sérieux, à lever tout de suite** | Julien crée bien les comptes de service, mais toujours avec un ticket ; aucun ticket, aucun changement prévu ; compte créé et promu en 21 secondes. Son compte est peut-être compromis |\n| **A1** VPN depuis le Portugal | **Vrai positif bénin** | Sophie est en congés au Portugal, second facteur validé, appareil connu |\n| **A4** 10 échecs pour `h.perrin` | **Bénin** | Mot de passe changé à 8 h 50 Paris (7 h 50 UTC) ; le téléphone essaie encore l'ancien, deux minutes plus tard |\n| **A3** balayage depuis 10.0.10.44 | **Faux positif** | Scanner de vulnérabilités, mardi 22 h 05 à Paris, dans son créneau habituel |\n\n**Dans les cinq premières minutes** :\n\n1. **Isoler PC-COMPTA-03** par l'EDR (A2 + A6), sans l'éteindre, pour garder la mémoire ; prévenir l'astreinte : c'est un incident, avec des données personnelles probablement concernées (paie).\n2. **Appeler Julien sur son portable** (numéro connu, pas par la messagerie) : a-t-il créé `svc-backup2` ? S'il ne l'a pas fait, **désactiver** le compte, couper les sessions de `j.roche`, et ouvrir un second incident ; s'il l'a fait, lui demander de régulariser le ticket, et rappeler la règle.\n3. Chercher le même document `Relance_facture_4471.docm` dans la messagerie : qui d'autre l'a reçu ou ouvert ?\n\nA5 vient en deuxième, pas en dernier : un compte administrateur du domaine créé par un attaquant lui donnerait toute l'entreprise. Rien ne relie pour l'instant A5 à A2, mais rien ne l'exclut : l'enquête le dira.\n\n**Améliorer les règles** :\n\n- A3 : exclure **l'adresse 10.0.10.44 le mardi de 22 h à 23 h 30**, pas toute la plage 10.0.10.0/24 ni toute la semaine ; une alerte si le scanner balaie hors de son créneau reste utile.\n- A1 : enrichir automatiquement l'alerte avec l'état du second facteur et l'appareil ; si les deux sont connus et valides, abaisser le niveau.\n- A4 : relier automatiquement les échecs à un changement de mot de passe récent ; ne garder l'alerte que s'ils viennent d'un appareil inconnu.\n- A5 : relier l'alerte au registre des changements ; sans ticket, la passer en critique.",
  },
  nettoyage: "Rien à remettre en état : les alertes et le contexte sont fictifs.",
  references: ['cert-fr', 'mitre-attack'],
};

const chasser = lecon('chasser-et-se-renseigner', 'Chasser les menaces et se renseigner', 12, [
  texte(`
### La chasse aux menaces

Les règles ne détectent que ce qu'on a prévu. La **[[chasse aux menaces]]** part du principe inverse : **supposer** qu'un attaquant est déjà là, sans avoir déclenché d'alerte, et le chercher.

Une chasse part d'une **hypothèse** précise et vérifiable :

> « Si un attaquant a volé un compte de prestataire, il se connecte au VPN à des heures où le prestataire ne travaille pas. »

Puis on :

1. **cherche** dans les journaux (connexions VPN des comptes de prestataires, la nuit et le week-end, sur six mois) ;
2. **analyse** chaque résultat : explication légitime ou non ;
3. **conclut** : rien trouvé (l'hypothèse est écartée pour cette période), ou un incident ;
4. **capitalise** : ce qu'on a cherché à la main devient, si possible, une **règle** ; ce qui manquait (une source, un champ) devient une demande de collecte.

Les hypothèses viennent de MITRE ATT&CK (les techniques qu'on ne couvre pas encore), des incidents récents des autres, du renseignement sur la menace, ou d'une connaissance fine du système (« qui a le droit de lancer PowerShell sur les serveurs ? »).

Une chasse qui ne trouve rien n'est pas un échec : elle a vérifié un angle mort, et produit souvent une règle ou un réglage.

### Le renseignement sur la menace

Le **[[renseignement sur la menace]]** (*threat intelligence*) rassemble ce qu'on sait des attaquants : qui ils sont, ce qu'ils visent, comment ils opèrent, avec quels outils et quelles adresses. Il se décline à trois niveaux :

| Niveau | Pour qui | Exemple |
|---|---|---|
| **Stratégique** | Direction | « Les rançongiciels visent les transporteurs en fin d'année » |
| **Opérationnel** | Équipe de détection | « Cette campagne passe par des documents Word de relance de facture » |
| **Technique** | Outils | Adresses, domaines, empreintes de fichiers : des indicateurs de compromission |

Les sources accessibles à une PME :

- le **CERT-FR**, qui publie alertes, avis et rapports sur les menaces ;
- le **CSIRT régional** et les **CERT sectoriels** ;
- **MISP**, une plateforme libre de partage d'indicateurs entre organisations, utilisée par de nombreux CERT ;
- les rapports publics des éditeurs de sécurité.

Un indicateur ne vaut que s'il est **récent** et **utilisé** : on l'injecte dans le SIEM pour rechercher dans les journaux passés (l'attaquant est-il déjà venu ?) et alerter sur les nouveaux, puis on le retire quand il périme. Le renseignement opérationnel, lui, sert surtout à écrire des règles de comportement, qui durent plus longtemps.`),
  approfondir('Le partage avec MISP', `
MISP organise les indicateurs en **événements** (une campagne, un incident), étiquetés selon leur niveau de partage (le protocole TLP : blanc ou clair, vert, ambre, rouge) et de confiance. Une organisation peut s'abonner aux flux de ses pairs, en recevoir automatiquement les indicateurs dans son SIEM, et partager les siens après un incident. Pour une PME, le plus simple est souvent de rejoindre une communauté existante (CSIRT régional, CERT sectoriel) plutôt que d'installer sa propre instance.`, ['misp']),
  encadre('a_retenir', 'À retenir', `
- Chasser : supposer l'attaquant présent, partir d'une hypothèse, chercher, conclure, capitaliser en règles.
- Une chasse qui ne trouve rien a vérifié un angle mort.
- Renseignement stratégique, opérationnel et technique ; CERT-FR, CSIRT régional, MISP.
- Un indicateur sert à chercher dans le passé et à alerter, puis on le retire quand il périme.`),
  refs('cert-fr', 'misp', 'pyramide-douleur'),
]);

const revision = fiches('fiches-d4', [
  ['Triage', 'Qualifier, enrichir, décider, escalader ou clore avec une justification.'],
  ['Prioriser', 'Gravité, criticité de l\'actif, corrélation avec d\'autres alertes.'],
  ['Alertes liées', 'Même machine ou même compte : souvent un seul incident.'],
  ['Hors bande', 'Vérifier auprès de la personne par un autre canal que celui peut-être compromis.'],
  ['Chasse aux menaces', "Hypothèse → recherche → conclusion → règle."],
  ['Renseignement', 'Stratégique (direction), opérationnel (détection), technique (indicateurs).'],
  ['CERT-FR', 'Alertes, avis et rapports publics sur les menaces.'],
  ['MISP', "Plateforme libre de partage d'indicateurs entre organisations."],
]);

const qz = quiz('quiz-d4', 'Quiz du module 4', 8, [
  q('q1', "Quelle est la bonne suite d'étapes du triage ?", [
    ['Qualifier, enrichir, décider, escalader ou clore', true], ['Clore, puis enquêter si l\'alerte revient', false], ['Escalader toutes les alertes', false], ['Enrichir, puis supprimer la règle', false],
  ], 'Toujours avec une justification écrite.'),
  q('q2', "Deux alertes touchent le même poste à trente minutes d'intervalle : exécution suspecte, puis gros envoi vers Internet. Que faire ?", [
    ['Les traiter comme un seul incident, et l\'escalader', true], ['Les traiter séparément, dans l\'ordre d\'arrivée', false], ['Clore la seconde, qui est sans doute une sauvegarde', false], ['Attendre une troisième alerte', false],
  ], 'Ensemble, elles racontent une intrusion suivie d\'une exfiltration.'),
  q('q3', "Une alerte montre qu'un administrateur a créé un compte à privilèges sans ticket. Comment vérifier ?", [
    ['En l\'appelant à un numéro connu, par un autre canal que son compte', true], ['En lui écrivant depuis la messagerie', false], ['En supposant que c\'est normal, il est administrateur', false], ['En supprimant la règle', false],
  ], "Si son compte est compromis, l'attaquant lit sa messagerie."),
  vf('q4', 'Une chasse aux menaces qui ne trouve rien est un échec.', false, "Elle a vérifié un angle mort et produit souvent une règle ou un réglage."),
  q('q5', 'Par quoi commence une chasse aux menaces ?', [
    ['Une hypothèse précise et vérifiable', true], ['Une alerte du SIEM', false], ['Un achat d\'outil', false], ['Une coupure du réseau', false],
  ], 'Par exemple : un compte de prestataire volé se connecte la nuit.'),
  q('q6', "À quoi sert un indicateur de compromission fourni par le CERT-FR ?", [
    ['À rechercher dans les journaux passés et à alerter sur les nouveaux, tant qu\'il est récent', true], ['À remplacer les règles de comportement', false], ['À être gardé indéfiniment', false], ['À bloquer tout le pays d\'origine', false],
  ], 'Un indicateur périme vite ; on le retire ensuite.', ['cert-fr']),
  q('q7', "Qu'est-ce que MISP ?", [
    ["Une plateforme libre de partage d'indicateurs entre organisations", true], ['Un antivirus', false], ['Une norme de gestion des risques', false], ['Un format de règles de détection', false],
  ], 'Utilisée par de nombreux CERT.', ['misp']),
  qm('q8', 'Comment réduire la fatigue d\'alerte ? (plusieurs réponses)', [
    ['Régler ou supprimer les règles qui ne produisent jamais de vrai positif', true], ['Regrouper les alertes liées', true], ["Automatiser l'enrichissement", true], ['Clore les alertes sans les lire', false],
  ], 'L\'analyste ne doit plus avoir qu\'à juger.'),
  q('q9', 'Le scanner de vulnérabilités déclenche chaque semaine une alerte de balayage. Quel réglage choisir ?', [
    ['Exclure son adresse pendant son créneau habituel', true], ['Exclure toute la plage réseau des serveurs', false], ['Supprimer la règle de balayage', false], ['Ne rien changer', false],
  ], 'Un balayage hors créneau reste une alerte utile.'),
  vf('q10', 'Une alerte « connexion depuis un nouveau pays » est forcément une attaque.', false, 'Un salarié en déplacement, second facteur validé depuis un appareil connu : c\'est bénin. Le contexte décide.'),
]);

export default {
  id: 'd4-trier-et-enqueter',
  titre: 'Trier les alertes et enquêter',
  resume: "Trier une alerte : qualifier, enrichir, décider, escalader ou clore, prioriser, regrouper les alertes liées, vérifier hors bande, lutter contre la fatigue d'alerte. Chasser les menaces par hypothèse et se servir du renseignement (CERT-FR, MISP). TP : trier la file d'alertes du lundi matin.",
  objectifs: [
    'Trier une alerte de façon reproductible et justifiée',
    'Prioriser une file et regrouper les alertes liées en un incident',
    'Mener une chasse aux menaces à partir d\'une hypothèse',
    'Utiliser le renseignement sur la menace',
  ],
  activites: [trier, tp, chasser, revision, qz],
};
