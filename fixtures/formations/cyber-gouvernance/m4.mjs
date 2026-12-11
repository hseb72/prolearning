import { lecon, texte, encadre, approfondir, refs, q, qm, vf, quiz, fiches, association } from '../cyber-fondamentaux/h.mjs';

const nis2 = lecon('nis2-en-pratique', 'NIS 2 en pratique', 12, [
  texte(`
Le service juridique a rendu son avis : Logivia entre dans le champ de [[NIS 2]]. La directive vise des secteurs listés dans ses annexes, et les entreprises de taille moyenne ou grande de ces secteurs. Logivia, 450 salariés, y figure au titre des **services postaux et d'expédition**.

### Entité essentielle ou importante

La directive distingue deux catégories, selon le secteur et la taille :

| | [[Entité essentielle]] | [[Entité importante]] |
|---|---|---|
| Qui | En général, les grandes entreprises des secteurs les plus critiques (énergie, transports, santé, banque, eau, infrastructures numériques…), et certaines entités désignées quelle que soit leur taille | Les autres entreprises moyennes ou grandes des secteurs visés, dont les services postaux et d'expédition, la gestion des déchets, l'alimentation, la fabrication… |
| Contrôle | **A priori** : l'autorité peut contrôler à tout moment | **A posteriori** : en cas d'indice ou d'incident |
| Amendes maximales | 10 millions d'euros ou 2 % du chiffre d'affaires mondial | 7 millions d'euros ou 1,4 % du chiffre d'affaires mondial |

Les **obligations** sont les mêmes pour les deux catégories. Logivia est une entité importante.

### Les obligations

**La direction est responsable** (article 20) : elle approuve les mesures, en supervise la mise en œuvre, se forme, et peut être tenue responsable des manquements.

**Des mesures de gestion des risques** (article 21), proportionnées, qui couvrent au moins dix domaines. Le cursus les traite presque tous :

| Domaine exigé | Où le travailler dans le cursus |
|---|---|
| Analyse des risques et politiques de sécurité | Ce module et les modules 1 et 2 |
| Gestion des incidents | « Réponse aux incidents » |
| Continuité : sauvegardes, reprise, gestion de crise | « Fondamentaux », « Réponse aux incidents » |
| Sécurité de la chaîne d'approvisionnement | Ce module, plus bas |
| Sécurité de l'acquisition, du développement et de la maintenance, dont la gestion des vulnérabilités | « Durcir les systèmes », « Applications web » |
| Évaluation de l'efficacité des mesures | Module 5 |
| Cyberhygiène et formation | « Fondamentaux » |
| Cryptographie et chiffrement | « Cryptographie appliquée » |
| Sécurité des ressources humaines, contrôle d'accès, gestion des actifs | « Identités et accès » |
| Authentification multifacteur, communications sécurisées | « Identités et accès », « Réseaux et protocoles » |

**La notification des incidents importants** (article 23) à l'autorité (en France, l'ANSSI) :

**Schéma : les trois échéances de notification NIS 2, à compter de la prise de connaissance d'un incident important.**

\`\`\`text

 PRISE DE CONNAISSANCE
        │
        │ 24 heures au plus
        ▼
 ALERTE PRÉCOCE
 malveillance ? effets
 sur d'autres pays ?
        │
        │ 72 heures au plus
        ▼
 NOTIFICATION
 gravité, impact,
 premiers indicateurs
        │
        │ un mois après la
        ▼ notification
 RAPPORT FINAL
 cause, mesures prises
\`\`\`

Un incident est **important** s'il a causé, ou peut causer, une **perturbation grave** du service ou des **pertes financières** pour l'entité, ou des **dommages considérables** à d'autres personnes. La directive demande aussi, quand c'est utile, d'informer sans tarder les **destinataires du service** d'un incident qui les touche.`),
  encadre('attention', 'Directive, loi, décrets', `
Une directive européenne fixe des objectifs ; chaque pays la **transpose** dans sa loi, qui fixe les obligations exactes, puis des textes d'application en précisent les détails. Pour une entreprise française, c'est la loi de transposition et ses textes d'application qui font foi. L'ANSSI, autorité compétente, en publie l'état et propose un service en ligne, MonEspaceNIS2, pour savoir si l'on est concerné et s'enregistrer.`),
  encadre('a_retenir', 'À retenir', `
- Entités essentielles et importantes : mêmes obligations, contrôle et amendes différents.
- La direction approuve, supervise, se forme, et répond des manquements.
- Dix domaines de mesures, proportionnées au risque.
- Incident important : alerte précoce sous 24 heures, notification sous 72 heures, rapport final dans le mois.`),
  refs('nis2', 'monespacenis2'),
]);

const rgpd = lecon('rgpd-et-securite', 'Le RGPD, côté sécurité', 11, [
  texte(`
Élodie Marchand, la DPO, rappelle que le RGPD ne concerne pas que les juristes : plusieurs de ses obligations reposent sur la sécurité.

### Qui est responsable de quoi

- Le **responsable de traitement** décide pourquoi et comment les données sont traitées : pour le portail, c'est **Logivia**.
- Le **[[sous-traitant]]** traite les données pour son compte : l'**hébergeur** du portail. Le RGPD (article 28) impose un **contrat** qui l'oblige notamment à assurer la sécurité, à n'agir que sur instruction, à ne pas faire appel à un autre sous-traitant sans autorisation, à aider Logivia en cas de violation, et à supprimer ou rendre les données à la fin.

### Les obligations qui touchent la sécurité

| Article | Obligation | Ce que cela demande |
|---|---|---|
| 25 | Protection des données dès la conception et par défaut | Ne collecter que le nécessaire ; penser la sécurité au début du projet |
| 30 | Registre des activités de traitement | Savoir quelles données on traite, où, pour qui, combien de temps, et avec quelles mesures de sécurité |
| 32 | Sécurité appropriée au risque | Pseudonymisation et chiffrement si besoin, confidentialité, intégrité, disponibilité, capacité à restaurer, tests réguliers |
| 33 | Notification à la CNIL | Une violation qui présente un risque pour les personnes, dans les **72 heures** |
| 34 | Communication aux personnes | Si le risque est **élevé**, prévenir les personnes concernées, en termes clairs |
| 35 | Analyse d'impact | Pour un traitement susceptible d'engendrer un risque élevé pour les personnes |

### La violation de données personnelles

Une **[[violation de données personnelles]]** n'est pas qu'un vol : c'est toute atteinte à la sécurité qui entraîne la destruction, la perte, l'altération, la divulgation ou l'accès non autorisé à des données personnelles. Un e-mail contenant les adresses de 300 destinataires envoyé au mauvais client en est une ; un rançongiciel qui chiffre la base aussi, même sans vol.

Toutes les violations sont inscrites dans un **registre interne**, même celles qu'on ne notifie pas, avec le raisonnement qui a conduit à ne pas notifier. Ensuite, tout dépend du **risque pour les personnes** :

- **pas de risque** (données chiffrées et clé intacte, par exemple) : registre seulement ;
- **un risque** : notification à la CNIL dans les 72 heures ;
- **un risque élevé** (données sensibles, données utilisables pour une fraude ou un hameçonnage, grand nombre de personnes) : notification à la CNIL **et** information des personnes.

### L'analyse d'impact

L'**[[analyse d'impact]]** relative à la protection des données (AIPD) est l'analyse de risque du RGPD, vue du côté des **personnes** et non de l'entreprise. Elle est obligatoire pour les traitements à risque élevé : surveillance systématique, données sensibles à grande échelle, croisement de fichiers… La CNIL publie la liste des cas où elle est exigée, et un outil gratuit pour la mener. Ouvrir le portail aux destinataires, avec leur position de livraison en temps réel, en relèvera sans doute : Élodie la mènera avec l'analyse EBIOS RM du module 2.`),
  encadre('a_retenir', 'À retenir', `
- Logivia responsable de traitement, l'hébergeur sous-traitant, lié par un contrat (article 28).
- Sécurité appropriée au risque (article 32), dès la conception (article 25).
- Toute violation au registre interne ; un risque : CNIL sous 72 heures ; un risque élevé : CNIL et personnes.
- Analyse d'impact pour les traitements à risque élevé pour les personnes.`),
  approfondir('Les sanctions du RGPD', `
Les amendes administratives du RGPD (article 83) vont jusqu'à **10 millions d'euros ou 2 %** du chiffre d'affaires mondial pour les manquements aux obligations du responsable de traitement et du sous-traitant (dont la sécurité et la notification), et jusqu'à **20 millions d'euros ou 4 %** pour les manquements aux principes fondamentaux et aux droits des personnes. La CNIL publie ses sanctions ; beaucoup portent sur une sécurité insuffisante : mots de passe faibles, absence de chiffrement, défaut de journalisation.`, ['rgpd', 'cnil-securite']),
  refs('rgpd', 'cnil-violation', 'cnil-aipd', 'cnil-securite'),
]);

const fournisseurs = lecon('fournisseurs-et-chaine', "La sécurité des fournisseurs", 9, [
  texte(`
L'hébergeur du portail, le prestataire qui maintient le logiciel d'entrepôt, l'éditeur de la paie en ligne : une grande partie du système d'information de Logivia est chez d'autres. NIS 2, le RGPD et ISO 27001 demandent tous de maîtriser ces relations. Cela se fait à chaque étape du contrat.

| Étape | Ce qu'on fait |
|---|---|
| **Choisir** | Un questionnaire **proportionné** au risque (dix questions pour un fournisseur de fournitures, une analyse sérieuse pour l'hébergeur) ; les certifications et leur **périmètre** (ISO 27001, et pour le cloud, la qualification SecNumCloud de l'ANSSI quand le besoin le justifie) |
| **Contractualiser** | Un **plan d'assurance sécurité** ou une annexe de sécurité : mesures attendues, **délai de notification** d'un incident, droit d'audit, localisation des données, sous-traitance ultérieure, clauses de l'article 28 du RGPD, **réversibilité** |
| **Suivre** | Une revue annuelle pour les fournisseurs importants, les incidents déclarés, les changements (rachat, nouveau sous-traitant) |
| **Sortir** | Récupérer les données, obtenir leur suppression, fermer les accès |

Le délai de notification d'un incident par le fournisseur est la clause la plus souvent oubliée, et la plus utile le jour où il se passe quelque chose : sans lui, Logivia ne peut pas tenir ses propres délais de 24 et 72 heures.`),
  encadre('cas', "L'annexe de sécurité de l'hébergeur", `
Hugo relit le contrat de l'hébergeur avec Élodie. L'annexe de sécurité ne fixe aucun délai pour prévenir Logivia d'un incident, ne dit pas comment (un e-mail à une boîte que personne ne lit la nuit ?) et ne prévoit pas de test de restauration. L'avenant ajoute : notification sous 24 heures **par téléphone** à l'astreinte, puis par écrit ; un test de restauration par an, en présence de Julien ; un droit d'audit annuel.`),
  encadre('a_retenir', 'À retenir', `
- Une exigence proportionnée au risque que représente chaque fournisseur.
- Un certificat ne vaut que pour son périmètre.
- Au contrat : délai et moyen de notification d'un incident, droit d'audit, localisation, sous-traitance, réversibilité.
- Un suivi pendant la relation, et une sortie préparée.`),
  refs('anssi-hygiene', 'iso-27002'),
]);

const quelTexte = association('quel-texte', 'Quel texte, quelle obligation ?', 3,
  "Associez chaque situation chez Logivia à l'obligation qui s'applique.", [
    ['Un rançongiciel arrête l\'expédition des colis pendant deux jours', "Alerte précoce à l'ANSSI sous 24 heures (NIS 2)"],
    ['Un e-mail contenant 300 adresses de destinataires part chez le mauvais client', 'Inscription au registre des violations, et notification à la CNIL si risque (RGPD)'],
    ["Logivia confie l'hébergement du portail à un prestataire", 'Contrat de sous-traitance avec les clauses de l\'article 28 (RGPD)'],
    ['Logivia ouvre le portail aux destinataires avec leur position en temps réel', "Analyse d'impact relative à la protection des données (RGPD)"],
    ['Le directeur général doit approuver les mesures de sécurité et se former', 'Responsabilité de la direction (NIS 2, article 20)'],
  ], "Un même incident peut déclencher plusieurs obligations : le rançongiciel qui touche des données personnelles relève aussi du RGPD.");

const chronologie = `INCIDENT 2026-11-PORTAIL - chronologie (heure de Paris)

mar. 17/11 14:05  L'hebergeur constate des milliers d'appels a une ancienne
                  adresse de l'API du portail, /api/v1/colis/, depuis trois
                  adresses IP inconnues.
mar. 17/11 22:40  L'hebergeur previent Logivia par e-mail, a l'adresse
                  generique de l'astreinte.
mer. 18/11 08:30  Lea Fontaine lit l'e-mail et commence l'analyse.
mer. 18/11 09:15  Lea confirme : l'ancienne API repond sans authentification.
                  Entre le 12/11 et le 17/11, 12 480 fiches de colis ont ete
                  telechargees : nom, adresse et telephone des destinataires,
                  description du contenu du colis.
mer. 18/11 09:40  Lea coupe l'ancienne API. Le portail fonctionne normalement.
mer. 18/11 10:00  Nadia Benali et Elodie Marchand (DPO) sont prevenues.
jeu. 19/11 11:00  Premiers appels de clients : des destinataires recoivent des
                  SMS "Votre colis est en attente, reglez 1,99 EUR de frais".
`;

const fiche = `FICHE DE QUALIFICATION D'UN INCIDENT - Logivia (procedure GI-02)

Faits utiles
  - Logivia est une entite importante au sens de NIS 2
    (avis du service juridique, mars 2026).
  - Logivia est responsable du traitement des donnees du portail ;
    l'hebergeur est son sous-traitant.
  - Contrat d'hebergement : l'hebergeur previent Logivia d'un incident
    "dans les 24 heures", sans preciser le moyen.
  - Assurance cyber : l'indemnisation suppose un depot de plainte dans les
    72 heures apres la connaissance de l'atteinte (code des assurances).
  - Procedure GI-02 : en cas de doute sur le caractere important d'un
    incident au sens de NIS 2, on fait l'alerte precoce.

A remplir
  1. Date et heure de prise de connaissance retenues, et pourquoi
  2. Incident important au sens de NIS 2 ? Critere retenu
  3. Violation de donnees personnelles ? Niveau de risque pour les personnes
  4. Obligations et echeances (date et heure)
  5. Qui fait quoi
  6. Ce que l'on retient pour les contrats et l'astreinte
`;

const tp = {
  id: 'tp-qualifier-un-incident',
  type: 'pratique',
  titre: 'TP : qualifier un incident et tenir les délais',
  dureeEstimeeMinutes: 20,
  objectif: "À la fin de ce TP, vous saurez **qualifier un incident** au regard de NIS 2 et du RGPD : fixer le moment de la **prise de connaissance**, décider s'il faut notifier l'ANSSI, la CNIL et les personnes, **calculer les échéances** et répartir les rôles.",
  environnement: "- Un éditeur de texte et un calendrier.\n- `chronologie-incident.txt` : ce qui s'est passé autour du portail de suivi des colis, en novembre 2026.\n- `fiche-qualification.txt` : les faits utiles (statut NIS 2, contrat, assurance, procédure interne) et la fiche à remplir.\n- Logivia, l'incident et les personnes sont fictifs. Ce TP est un exercice : face à un cas réel, la qualification juridique se fait avec la DPO et le service juridique.",
  fichiers: [
    { nom: 'chronologie-incident.txt', langage: 'texte', description: "La chronologie de l'incident.", contenu: chronologie },
    { nom: 'fiche-qualification.txt', langage: 'texte', description: 'Les faits utiles et la fiche à remplir.', contenu: fiche },
  ],
  etapes: [
    {
      titre: 'Fixer la prise de connaissance',
      markdown: "Dans la chronologie, à quel moment Logivia sait-elle, avec une certitude raisonnable, qu'un incident a compromis des données personnelles ? Notez la date, l'heure et votre raisonnement.",
      resultat: "Le **mercredi 18 novembre à 9 h 15**, quand Léa confirme le téléchargement des fiches. L'e-mail de la veille au soir était un signal à vérifier, pas encore une certitude.",
    },
    {
      titre: 'Qualifier au regard de NIS 2 et du RGPD',
      markdown: "L'incident est-il **important** au sens de NIS 2 ? Est-ce une **violation de données personnelles**, et quel est le risque pour les personnes ?",
      resultat: "NIS 2 : des dommages considérables à d'autres personnes sont plausibles (données utilisées pour des fraudes par SMS) ; et en cas de doute, la procédure GI-02 impose l'alerte précoce. RGPD : oui, accès non autorisé à des données personnelles ; risque **élevé** (12 480 personnes, données utilisables pour l'hameçonnage, déjà exploitées).",
    },
    {
      titre: 'Calculer les échéances',
      markdown: "À partir de la prise de connaissance, calculez la date et l'heure limites de chaque obligation : alerte précoce NIS 2, notification NIS 2, notification à la CNIL, dépôt de plainte pour l'assurance, information des personnes, rapport final NIS 2. Repérez celles qui tombent un week-end.",
      resultat: "Alerte précoce : **jeudi 19/11, 9 h 15**. Notification NIS 2, CNIL et plainte : **samedi 21/11, 9 h 15**, donc à préparer pour le vendredi. Information des personnes : sans tarder. Rapport final : un mois après la notification.",
    },
    {
      titre: 'Répartir les rôles et tirer les leçons',
      markdown: "Remplissez les rubriques 5 et 6 de la fiche : qui prépare chaque notification, qui décide, qui parle aux clients ; et ce qui doit changer dans le contrat et l'astreinte.",
      resultat: "Chaque notification a un responsable et un décideur ; deux corrections au moins pour le contrat et l'astreinte.",
    },
  ],
  verification: [
    { id: 'v1', texte: "J'ai retenu le 18 novembre à 9 h 15 comme prise de connaissance, et je sais l'expliquer" },
    { id: 'v2', texte: "J'ai conclu à une violation de données à risque élevé, donc CNIL et personnes" },
    { id: 'v3', texte: "J'ai fixé l'alerte précoce NIS 2 au 19 novembre, 9 h 15" },
    { id: 'v4', texte: "J'ai vu que les échéances de 72 heures tombent un samedi" },
    { id: 'v5', texte: "J'ai noté au moins une correction pour le contrat de l'hébergeur ou l'astreinte" },
  ],
  solution: {
    titre: 'La fiche remplie',
    markdown: "**1. Prise de connaissance** : mercredi 18 novembre, 9 h 15. Le RGPD compte à partir du moment où le responsable a une certitude raisonnable qu'une violation s'est produite ; une courte vérification est admise, à condition d'être menée sans délai. Retenir 22 h 40 la veille serait plus prudent ; l'important est de noter le choix et sa raison.\n\n**2. NIS 2** : incident important retenu (dommages considérables possibles pour des personnes : fraudes par SMS déjà constatées) ; en tout état de cause, la procédure GI-02 l'impose en cas de doute.\n\n**3. RGPD** : violation de confidentialité ; risque **élevé** : nombre de personnes, données de contact et contenu des colis, exploitation déjà en cours.\n\n**4. Obligations et échéances**\n\n| Obligation | Échéance |\n|---|---|\n| Alerte précoce à l'ANSSI (NIS 2) | jeudi 19/11, 9 h 15 |\n| Notification d'incident à l'ANSSI (NIS 2) | samedi 21/11, 9 h 15 (à envoyer le vendredi 20) |\n| Notification à la CNIL (RGPD, article 33) | samedi 21/11, 9 h 15 (à envoyer le vendredi 20), complétée ensuite si besoin |\n| Dépôt de plainte (assurance cyber) | samedi 21/11, 9 h 15 |\n| Information des 12 480 destinataires (RGPD, article 34) | dès que possible : un SMS ou un e-mail clair (« Logivia ne demande jamais de frais par SMS ») |\n| Inscription au registre des violations | tout de suite |\n| Rapport final à l'ANSSI (NIS 2) | un mois après la notification, vers le 20 décembre |\n\n**5. Qui fait quoi** : Nadia prépare les notifications ANSSI et pilote l'incident ; Élodie prépare la notification à la CNIL et le message aux personnes ; Sophie Lambert dépose la plainte et prévient l'assureur ; le directeur général valide les messages ; le service client reçoit un texte de réponse aux clients.\n\n**6. Leçons** :\n\n- l'alerte de l'hébergeur a dormi dix heures dans une boîte générique : exiger au contrat une notification **par téléphone** à l'astreinte, puis par écrit ;\n- les accès frauduleux ont duré cinq jours : demander à l'hébergeur une alerte sur les volumes anormaux ;\n- l'ancienne API aurait dû être retirée le 30 septembre (risque R03 du module 2) : une mesure en retard dans le registre est un risque réel.",
  },
  nettoyage: 'Rien à remettre en état : les fichiers sont fictifs.',
  references: ['nis2', 'rgpd', 'cnil-violation'],
};

const revision = fiches('fiches-g4', [
  ['Entité essentielle ou importante', 'Mêmes obligations NIS 2 ; contrôle a priori ou a posteriori, amendes différentes.'],
  ['La direction et NIS 2', 'Elle approuve les mesures, en supervise la mise en œuvre, se forme, et répond des manquements.'],
  ['Délais NIS 2', 'Alerte précoce sous 24 h, notification sous 72 h, rapport final dans le mois.'],
  ['Responsable de traitement, sous-traitant', 'Logivia décide ; l\'hébergeur traite pour son compte, sous contrat (article 28).'],
  ['Violation de données personnelles', 'Destruction, perte, altération, divulgation ou accès non autorisé ; pas seulement un vol.'],
  ['Selon le risque pour les personnes', 'Aucun : registre ; un risque : CNIL sous 72 h ; élevé : CNIL et personnes.'],
  ['Analyse d\'impact (AIPD)', 'L\'analyse de risque vue des personnes, obligatoire pour un traitement à risque élevé.'],
  ['Clause oubliée des contrats', 'Le délai et le moyen de notification d\'un incident par le fournisseur.'],
]);

const qz = quiz('quiz-g4', 'Quiz du module 4', 8, [
  q('q1', 'Qu\'est-ce qui distingue une entité essentielle d\'une entité importante dans NIS 2 ?', [
    ['Le régime de contrôle et le montant des amendes, pas les obligations', true], ['Les entités importantes n\'ont pas d\'obligations', false], ['Seules les entités essentielles notifient leurs incidents', false], ['La langue de la notification', false],
  ], "Les obligations sont les mêmes ; le contrôle est a priori pour les essentielles, a posteriori pour les importantes."),
  q('q2', 'Dans quel délai faut-il adresser l\'alerte précoce d\'un incident important (NIS 2) ?', [
    ['24 heures après en avoir pris connaissance', true], ['72 heures', false], ['Un mois', false], ['Une semaine', false],
  ], "Puis la notification sous 72 heures et le rapport final dans le mois."),
  vf('q3', "Avec NIS 2, la direction peut déléguer entièrement la sécurité au RSSI et ne plus en répondre.", false, "La direction approuve, supervise, se forme et peut être tenue responsable des manquements."),
  q('q4', "Pour le portail de Logivia hébergé par un prestataire, qui est le sous-traitant au sens du RGPD ?", [
    ["L'hébergeur", true], ['Logivia', false], ['Les destinataires', false], ['La CNIL', false],
  ], "Logivia décide des finalités et des moyens : elle est responsable de traitement."),
  q('q5', 'Un e-mail contenant les adresses de 300 destinataires part chez le mauvais client. Est-ce une violation de données personnelles ?', [
    ['Oui : une divulgation non autorisée', true], ['Non : il n\'y a pas eu de piratage', false], ['Non : ce sont des adresses, pas des données sensibles', false], ['Seulement si le client se plaint', false],
  ], "Une violation n'est pas qu'un vol ; ensuite, le niveau de risque décide de la notification."),
  q('q6', "Une violation de données présente un risque élevé pour les personnes. Que faut-il faire ?", [
    ['La notifier à la CNIL et informer les personnes concernées', true], ['L\'inscrire au registre seulement', false], ['La notifier à la CNIL seulement', false], ['Attendre la fin de l\'enquête', false],
  ], "Articles 33 et 34 du RGPD."),
  vf('q7', "Une violation qui ne présente aucun risque pour les personnes n'a pas à être documentée.", false, "Toutes les violations vont au registre interne, avec le raisonnement qui a conduit à ne pas notifier."),
  q('q8', "Quand une analyse d'impact relative à la protection des données (AIPD) est-elle obligatoire ?", [
    ['Pour un traitement susceptible d\'engendrer un risque élevé pour les personnes', true], ['Pour tous les traitements', false], ['Seulement après une violation', false], ['Jamais, elle est facultative', false],
  ], "La CNIL publie la liste des cas où elle est exigée."),
  qm('q9', 'Que faut-il prévoir dans le contrat d\'un hébergeur ? (plusieurs réponses)', [
    ['Le délai et le moyen de notification d\'un incident', true], ['Un droit d\'audit', true], ['La réversibilité en fin de contrat', true], ['La liste des mots de passe des administrateurs de l\'hébergeur', false],
  ], "Avec la localisation des données, la sous-traitance ultérieure et les clauses de l'article 28 du RGPD."),
  q('q10', 'Un fournisseur vous montre son certificat ISO 27001 pour justifier sa sécurité. Que vérifier ?', [
    ['Que son périmètre couvre le service qu\'il vous rend, et sa validité', true], ['Rien de plus : il est certifié', false], ['Le prix de la certification', false], ['Le nom de l\'auditeur', false],
  ], "Un certificat ne vaut que pour son périmètre."),
]);

export default {
  id: 'g4-nis2-rgpd-fournisseurs',
  titre: 'NIS 2, RGPD et fournisseurs',
  resume: "NIS 2 en pratique : entités essentielles et importantes, responsabilité de la direction, dix domaines de mesures, notification des incidents en 24 heures, 72 heures et un mois. Le RGPD côté sécurité : responsable de traitement et sous-traitant, sécurité appropriée, violations de données, analyse d'impact. La sécurité des fournisseurs, du choix à la sortie. TP : qualifier un incident et tenir les délais.",
  objectifs: [
    'Situer une entreprise dans NIS 2 et décrire ses obligations',
    'Appliquer les obligations de sécurité du RGPD et qualifier une violation de données',
    "Calculer les échéances de notification d'un incident et répartir les rôles",
    'Maîtriser la sécurité des fournisseurs à chaque étape du contrat',
  ],
  activites: [nis2, rgpd, fournisseurs, quelTexte, tp, revision, qz],
};
