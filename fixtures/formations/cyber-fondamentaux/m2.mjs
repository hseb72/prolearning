import { lecon, texte, encadre, approfondir, refs, q, qm, vf, quiz, fiches, ordre } from './h.mjs';

const anatomie = lecon('anatomie-attaque', "L'anatomie d'une attaque", 11, [
  texte(`
Une attaque réussie est rarement un coup unique. C'est une **suite d'étapes**, souvent étalée sur des jours ou des semaines. Les comprendre permet de voir qu'à chaque étape, une défense peut arrêter l'attaquant, ou au moins le faire repérer.

### Le récit : ce qui est arrivé au concurrent de Logivia

Nadia Benali a obtenu, auprès d'un confrère, le déroulé de l'attaque qui a paralysé le transporteur concurrent. Les noms ont été retirés ; les étapes sont typiques.

1. **Repérage.** Les attaquants collectent des adresses e-mail sur le site web et les réseaux professionnels.
2. **Accès initial.** Un e-mail imitant le service informatique demande de « revalider son compte ». Une comptable saisit son identifiant et son mot de passe sur une fausse page.
3. **Installation.** Le mot de passe fonctionne aussi sur le **VPN**, qui n'exige pas de second facteur. Les attaquants s'y connectent un samedi.
4. **Découverte et élévation de privilèges.** Pendant dix jours, ils explorent le réseau, trouvent un script contenant le mot de passe d'un compte administrateur et prennent le contrôle de l'annuaire.
5. **Préparation de l'impact.** Ils repèrent les serveurs de sauvegarde, effacent les copies accessibles et copient 200 Go de données vers l'extérieur.
6. **Impact.** Un vendredi soir, ils déclenchent le chiffrement de tous les serveurs et postes. Une note de rançon s'affiche partout.

**Schéma : les étapes d'une attaque par rançongiciel, sur deux semaines.**

\`\`\`text

 J-14  Repérage
   │
 J-12  E-mail piégé,
   │   mot de passe volé
   ▼
 J-11  Connexion au VPN
   │   (sans double facteur)
   ▼
 J-10  Exploration,
 à J-1 compte administrateur,
   │   sauvegardes effacées,
   │   données copiées
   ▼
 Jour J Chiffrement
        et note de rançon
\`\`\`

L'impact, celui qu'on voit, n'arrive qu'à la fin. Les attaquants étaient présents **dix jours avant** : dix jours pendant lesquels une alerte bien lue aurait pu tout arrêter.`),
  texte(`
### Les modèles pour décrire une attaque

Deux modèles sont souvent cités :

- **La [[chaîne d'attaque]]** (*cyber kill chain*), proposée par Lockheed Martin en 2011, découpe une intrusion en sept étapes : reconnaissance, préparation de l'arme, livraison, exploitation, installation, prise de contrôle à distance, actions sur l'objectif. Idée clé : **casser un seul maillon** suffit à faire échouer l'attaque.
- **[[MITRE ATT&CK]]** est une base de connaissances publique et gratuite qui recense les tactiques (les objectifs de l'attaquant : accès initial, persistance, élévation de privilèges, mouvement latéral, exfiltration, impact…) et, pour chacune, des centaines de techniques observées dans des attaques réelles. Les équipes de détection s'en servent pour vérifier ce qu'elles savent repérer.

Vous n'avez pas besoin de connaître ces modèles par cœur. Retenez l'idée : **l'attaquant a besoin de réussir chaque étape ; le défenseur a plusieurs occasions de l'arrêter.**`),
  encadre('a_retenir', 'À retenir', `
- Une attaque est une suite d'étapes : accès initial, installation, exploration, élévation de privilèges, préparation, impact.
- Les attaquants sont souvent présents **plusieurs jours** avant l'impact visible.
- Chaque étape est une occasion de les arrêter : double authentification, mises à jour, surveillance, sauvegardes hors ligne.
- Les deux portes d'entrée les plus courantes : **les personnes** (hameçonnage) et **les failles des équipements exposés** (VPN, pare-feu, serveurs).`),
  approfondir('Explorer MITRE ATT&CK', `
Le site de MITRE ATT&CK présente une matrice : une colonne par tactique, avec en dessous les techniques correspondantes. Pour l'entreprise (*Enterprise*), elle compte quatorze tactiques, de la reconnaissance à l'impact. Chaque technique a une fiche : description, groupes d'attaquants qui l'ont utilisée, moyens de détection et de protection.

Par exemple, la technique *Valid Accounts* (comptes valides) décrit l'usage d'identifiants légitimes volés : c'est exactement l'étape 3 du récit. Les mesures proposées incluent la double authentification et la surveillance des connexions inhabituelles.

Le modèle de Lockheed Martin est plus ancien et plus simple ; il reste utile pour expliquer le principe à des non-spécialistes.`, ['mitre-attack', 'lockheed-kill-chain']),
]);

const ingenierie = lecon('ingenierie-sociale', "L'ingénierie sociale : quand on attaque des personnes", 11, [
  texte(`
L'[[ingénierie sociale]] consiste à manipuler une personne pour qu'elle fasse quelque chose qu'elle n'aurait pas fait autrement : donner un mot de passe, ouvrir une pièce jointe, faire un virement. C'est souvent plus simple que de casser une protection technique.

### Les formes les plus courantes

| Forme | En pratique |
|---|---|
| **[[Hameçonnage]]** (*phishing*) | Un e-mail imite un service connu (banque, transporteur, messagerie, service informatique) et renvoie vers une fausse page de connexion ou une pièce jointe piégée. |
| **Hameçonnage ciblé** (*spear phishing*) | Le même principe, préparé pour une personne précise, avec des détails exacts sur son travail. |
| **[[Fraude au président]]** | Un faux dirigeant demande à un comptable un virement urgent et confidentiel. |
| **Faux fournisseur** | Un « fournisseur » annonce un changement de coordonnées bancaires. Les factures suivantes partent chez le fraudeur. |
| **Hameçonnage par SMS ou par QR code** | Un SMS (colis en attente, amende) ou un QR code collé sur une affiche mène à une fausse page. |
| **Appel frauduleux** | Un faux technicien appelle pour « résoudre un problème » et demande de lire un code reçu ou d'installer un outil de prise en main à distance. |
| **Fatigue de la double authentification** | L'attaquant, qui a le mot de passe, déclenche des dizaines de demandes de validation sur le téléphone de la victime, jusqu'à ce qu'elle accepte par lassitude. |

Les voix et les vidéos synthétiques (« hypertrucages ») rendent les appels et les visioconférences frauduleux plus convaincants : une voix familière ne suffit plus à prouver une identité.`),
  texte(`
### Les leviers psychologiques

Tous ces messages jouent sur les mêmes ressorts :

- **l'urgence** : « avant 17 h », « votre compte sera supprimé » ;
- **l'autorité** : le directeur général, la banque, la police ;
- **la confidentialité** : « n'en parlez à personne pour l'instant » ;
- **la peur ou l'appât** : une amende, un colis bloqué, un remboursement ;
- **la serviabilité** : aider un collègue en difficulté.

Ce sont des réactions humaines normales. Les attaquants comptent dessus ; ce n'est pas une question d'intelligence.

### Les bons réflexes

1. **Ralentir.** L'urgence est le premier signal d'alerte.
2. **Vérifier par un autre canal.** Rappeler la personne au numéro que vous connaissez (annuaire, contrat), jamais à celui indiqué dans le message.
3. **Regarder où mène un lien** avant de cliquer, et ne saisir un mot de passe que sur un site ouvert par vous-même.
4. **Refuser une demande de validation** que vous n'avez pas déclenchée, et le signaler.
5. **Signaler** le message suspect, même après coup, même si vous avez cliqué.`),
  encadre('cas', 'Chez Logivia : le « nouveau RIB » du transporteur partenaire', `
Sophie Lambert reçoit un e-mail d'un transporteur partenaire, depuis son adresse habituelle : « Suite à un changement de banque, merci d'utiliser désormais le RIB ci-joint pour nos factures. » Le ton est le même que d'habitude, la signature aussi.

Sophie applique la règle interne : **tout changement de coordonnées bancaires est confirmé par téléphone, au numéro du contrat**. Le partenaire n'a jamais changé de banque. Sa messagerie avait été piratée : l'e-mail venait bien de sa vraie adresse, ce qui le rendait indétectable à l'œil.`),
  encadre('attention', 'Avoir cliqué n\'est pas une faute à cacher', `
Si vous avez cliqué sur un lien ou saisi un mot de passe, **signalez-le tout de suite**. Quelques minutes suffisent pour changer le mot de passe et fermer la session de l'attaquant ; quelques jours suffisent pour un rançongiciel. Une organisation qui sanctionne les signalements n'obtient que du silence.`),
  approfondir('Pourquoi un e-mail peut venir d\'une vraie adresse', `
Il y a deux cas très différents :

- **L'usurpation** : l'attaquant fait croire qu'il écrit depuis une adresse qui n'est pas la sienne. Les mécanismes SPF, DKIM et DMARC permettent au serveur de réception de le détecter ; vous les verrez dans le TP qui suit.
- **La compromission** : l'attaquant a réellement pris le contrôle de la messagerie de l'expéditeur. Le message est techniquement authentique. Seule une vérification par un **autre canal** déjoue la fraude.

C'est pourquoi les procédures financières (changement de RIB, virement exceptionnel) ne doivent jamais reposer sur un e-mail seul.`, ['cybermalveillance-hameconnage']),
  refs('cybermalveillance-hameconnage'),
]);

const failles = lecon('vulnerabilites-et-correctifs', 'Les failles techniques : vulnérabilités et correctifs', 8, [
  texte(`
L'autre grande porte d'entrée, ce sont les **failles des logiciels et des équipements**. Tout logiciel contient des erreurs ; certaines permettent à un attaquant de lire des données, de contourner une authentification ou d'exécuter ses propres commandes.

### Le cycle de vie d'une vulnérabilité

1. Une faille est découverte, par un chercheur, l'éditeur ou un attaquant.
2. Elle reçoit un identifiant public [[CVE]] (par exemple CVE-2024-12345) et une note de gravité [[CVSS]], de 0 à 10.
3. L'éditeur publie un **correctif** (une mise à jour).
4. Les attaquants comparent souvent la version corrigée à l'ancienne pour comprendre la faille et l'exploiter **sur ceux qui n'ont pas encore mis à jour**.

Une faille exploitée avant que l'éditeur ne publie de correctif s'appelle une faille **jour zéro** (*zero-day*). Elles existent, mais la grande majorité des attaques réussies exploitent des failles **connues et corrigées**, sur des systèmes qui n'ont pas été mis à jour.

### Les équipements exposés, cibles prioritaires

Les VPN, pare-feu, passerelles de messagerie et serveurs accessibles depuis Internet sont balayés en permanence par des robots. Quand une faille grave y est annoncée, les premières exploitations arrivent parfois **en quelques jours, voire en quelques heures**. Ce sont ces équipements qu'il faut mettre à jour en premier.`),
  encadre('exemple', 'Chez Logivia : un avis du CERT-FR', `
Julien Roche est abonné aux avis du **CERT-FR**. Un jeudi, une alerte annonce une faille critique, activement exploitée, dans le modèle de VPN qu'utilise Logivia. Julien prévient Nadia et applique le correctif le soir même, après une sauvegarde de la configuration. Il vérifie ensuite dans les journaux qu'aucune connexion suspecte n'a eu lieu avant la mise à jour.`),
  texte(`
### Les autres faiblesses techniques

- **Les mauvaises configurations** : un espace de stockage en ligne ouvert à tous, une interface d'administration accessible depuis Internet, un mot de passe par défaut jamais changé.
- **Les logiciels en fin de vie** : plus de correctifs, donc des failles qui restent ouvertes pour toujours.
- **La chaîne d'approvisionnement** : une bibliothèque logicielle compromise, un prestataire attaqué qui avait un accès à votre réseau, une mise à jour piégée chez un éditeur.`),
  approfondir('Les catalogues de vulnérabilités', `
- Le programme **CVE** attribue les identifiants publics des vulnérabilités ; il est géré par MITRE pour le compte du gouvernement américain, avec de nombreux partenaires.
- Le **CVSS**, maintenu par le FIRST, note la gravité technique d'une faille (sa version 4.0 date de 2023). Une note élevée ne dit pas si la faille est **réellement exploitée**.
- C'est ce que dit le catalogue **KEV** (*Known Exploited Vulnerabilities*) de la CISA américaine : la liste des failles dont l'exploitation est avérée. En France, les **alertes** du CERT-FR jouent un rôle proche.

Pour prioriser les mises à jour, l'exploitation avérée et l'exposition à Internet comptent davantage que la note CVSS seule.`, ['cve', 'cvss', 'cisa-kev', 'anssi-cert-fr']),
]);

const etapes = ordre('etapes-rancongiciel', "Les étapes d'une attaque par rançongiciel", 3,
  "Remettez dans l'ordre les étapes de l'attaque subie par le concurrent de Logivia.", [
    'Les attaquants collectent des adresses e-mail de salariés',
    'Une salariée saisit son mot de passe sur une fausse page de connexion',
    'Les attaquants se connectent au VPN avec ce mot de passe',
    "Ils explorent le réseau et obtiennent un compte administrateur",
    'Ils effacent les sauvegardes accessibles et copient des données vers l\'extérieur',
    'Ils déclenchent le chiffrement et affichent la note de rançon',
  ], "Repérage, accès initial, installation, exploration et élévation de privilèges, préparation de l'impact, impact. La double authentification sur le VPN aurait cassé la chaîne dès la troisième étape ; des sauvegardes hors ligne auraient limité l'impact de la cinquième.");

// L'e-mail du TP : domaines réservés (.example) et adresses IP de documentation (RFC 5737).
const eml = `Return-Path: <bounce-7731@mailer.colis-relance.example>
Received: from mailer.colis-relance.example (unknown [203.0.113.45])
        by mx1.logivia.example with ESMTP id 4F2A91C03
        for <s.lambert@logivia.example>; Tue, 8 Dec 2026 07:42:13 +0100
Authentication-Results: mx1.logivia.example;
        spf=fail (domain of logivia.example does not designate 203.0.113.45 as permitted sender) smtp.mailfrom=logivia.example;
        dkim=none;
        dmarc=fail (p=quarantine) header.from=logivia.example
From: "Service informatique Logivia" <support@logivia.example>
Reply-To: <helpdesk-logivia@messagerie-gratuite.example>
To: <s.lambert@logivia.example>
Subject: [URGENT] Votre boite mail sera desactivee aujourd'hui
Date: Tue, 8 Dec 2026 07:41:58 +0100
Message-ID: <20261208064158.88213@mailer.colis-relance.example>
MIME-Version: 1.0
Content-Type: multipart/alternative; boundary="sep-01"

--sep-01
Content-Type: text/plain; charset="utf-8"

Bonjour,

Suite a la migration de notre messagerie, votre boite mail sera
DESACTIVEE AUJOURD'HUI A 17H00 si vous ne revalidez pas votre compte.

Revalider mon compte : https://logivia.example.portail-connexion.example/revalidation?u=s.lambert

Cette operation prend moins d'une minute. Merci de ne pas repondre
a ce message et de ne pas contacter le support, qui est surcharge.

Cordialement,
Le service informatique Logivia

--sep-01
Content-Type: text/html; charset="utf-8"

<p>Bonjour,</p>
<p>Suite a la migration de notre messagerie, votre boite mail sera
<b>DESACTIVEE AUJOURD'HUI A 17H00</b> si vous ne revalidez pas votre compte.</p>
<p><a href="https://logivia.example.portail-connexion.example/revalidation?u=s.lambert">https://intranet.logivia.example/compte</a></p>
<p>Cette operation prend moins d'une minute. Merci de ne pas repondre
a ce message et de ne pas contacter le support, qui est surcharge.</p>
<p>Cordialement,<br>Le service informatique Logivia</p>

--sep-01--
`;

const grille = `GRILLE D'ANALYSE D'UN E-MAIL SUSPECT - TP module 2
(Remplissez chaque ligne. Une ligne = un indice.)

1. EXPEDITEUR
   Nom affiche (From) ...................................
   Adresse reelle (From) ................................
   Adresse de reponse (Reply-To) ........................
   Adresse de retour (Return-Path) ......................
   Ces adresses sont-elles coherentes ? (oui / non) .....

2. SERVEUR D'ORIGINE
   Serveur et adresse IP (premiere ligne Received) ......
   Est-ce un serveur de Logivia ? (oui / non) ...........

3. AUTHENTIFICATION (Authentication-Results)
   SPF : ......   DKIM : ......   DMARC : ......
   Conclusion ...........................................

4. LIEN
   Texte affiche (partie HTML) ..........................
   Destination reelle (href) ............................
   Domaine reellement visite (lire de droite a gauche) ..

5. LEVIERS PSYCHOLOGIQUES
   Urgence ? ......  Autorite ? ......  Isolement ? ......

6. DECISION
   Que faites-vous de ce message ? ......................
`;

const tp = {
  id: 'tp-analyser-un-email',
  type: 'pratique',
  titre: 'TP : disséquer un e-mail suspect',
  dureeEstimeeMinutes: 20,
  objectif: "À la fin de ce TP, vous saurez **lire les en-têtes d'un e-mail** pour vérifier d'où il vient vraiment, interpréter les résultats des contrôles **SPF, DKIM et DMARC**, repérer un **lien dont la destination réelle diffère du texte affiché**, et nommer les leviers psychologiques utilisés. Vous travaillez sur un message fictif, sans aucun risque : tous les domaines se terminent par `.example`, une extension réservée qui ne mène nulle part.",
  environnement: "- Un éditeur de texte (Bloc-notes, TextEdit en mode texte brut, gedit, VS Code…). **N'ouvrez pas le fichier `.eml` avec votre logiciel de messagerie** : le but est de lire le message brut, tel qu'il circule entre les serveurs.\n- Les deux fichiers fournis : `message-suspect.eml` et `grille-analyse.txt`.\n- Aucun accès à Internet n'est nécessaire.",
  fichiers: [
    { nom: 'message-suspect.eml', langage: 'texte', description: "L'e-mail reçu par Sophie Lambert, dans son format brut : en-têtes, puis corps en version texte et en version HTML. Message fictif.", contenu: eml },
    { nom: 'grille-analyse.txt', langage: 'texte', description: 'La grille à remplir au fil des étapes.', contenu: grille },
  ],
  etapes: [
    {
      titre: 'Ouvrir le message brut',
      markdown: "Téléchargez les deux fichiers, puis ouvrez `message-suspect.eml` **dans votre éditeur de texte** (clic droit, « Ouvrir avec »).\n\nUn e-mail brut se compose de deux parties séparées par une ligne vide :\n\n- les **en-têtes**, une information par ligne, sous la forme `Nom: valeur` (une ligne qui commence par des espaces prolonge la précédente) ;\n- le **corps** du message, ici en deux versions : texte simple et HTML (celle qu'affiche normalement votre messagerie).\n\nDans votre messagerie habituelle, ces en-têtes s'affichent avec une commande comme « Afficher la source » ou « Afficher l'original ».",
      resultat: "Vous voyez une quinzaine de lignes d'en-têtes (`Return-Path`, `Received`, `Authentication-Results`, `From`, `Reply-To`…), puis le texte du message.",
    },
    {
      titre: "Comparer les adresses de l'expéditeur",
      markdown: "Repérez les trois adresses qui disent « qui envoie » et remplissez la partie 1 de la grille :\n\n- `From` : l'expéditeur **affiché** par la messagerie. Son nom (« Service informatique Logivia ») est libre : n'importe qui peut écrire n'importe quel nom.\n- `Reply-To` : l'adresse à laquelle partira votre **réponse** si vous cliquez sur « Répondre ».\n- `Return-Path` : l'adresse technique utilisée par le serveur d'envoi.\n\nPosez-vous la question : un vrai message du service informatique de Logivia aurait-il besoin d'une adresse de réponse chez une messagerie gratuite ?",
      resultat: "`From` affiche une adresse de `logivia.example`, mais `Reply-To` pointe vers `messagerie-gratuite.example` et `Return-Path` vers `colis-relance.example`. Les trois sont incohérentes.",
    },
    {
      titre: "Trouver le serveur d'origine et lire l'authentification",
      markdown: "La ligne `Received` indique par quel serveur le message est arrivé chez Logivia (`from …`, avec son adresse IP entre crochets). Notez-la dans la partie 2.\n\nLisez ensuite l'en-tête `Authentication-Results`, ajouté par le serveur de réception de Logivia. Il donne le résultat de trois contrôles :\n\n| Contrôle | Ce qu'il vérifie |\n|---|---|\n| **[[SPF]]** | Le serveur qui a envoyé est-il autorisé à envoyer pour ce domaine ? |\n| **[[DKIM]]** | Le message porte-t-il une signature valide du domaine ? |\n| **[[DMARC]]** | Le domaine affiché dans `From` est-il confirmé par SPF ou DKIM ? Que demande le propriétaire du domaine en cas d'échec ? |\n\nRemplissez la partie 3.",
      resultat: "Le message vient de `mailer.colis-relance.example` (203.0.113.45), qui n'est pas un serveur de Logivia. `spf=fail`, `dkim=none`, `dmarc=fail (p=quarantine)` : le domaine `logivia.example` est **usurpé**, et sa politique demande de placer ce genre de message en quarantaine.",
    },
    {
      titre: 'Démasquer le lien',
      markdown: "Dans la partie HTML, repérez la balise `<a href=\"…\">…</a>`. Le texte entre les deux balises est ce que **vous voyez** ; la valeur de `href` est l'adresse où le navigateur **vous emmène réellement**. Notez les deux dans la partie 4.\n\nPour trouver le domaine réellement visité, lisez l'adresse **de droite à gauche** à partir du premier `/` après `https://` : le domaine est la fin de ce nom, juste avant le `/`. Tout ce qui précède n'est qu'un sous-domaine, librement choisi par le propriétaire.\n\nDans une vraie messagerie, on voit la destination réelle en **survolant le lien** sans cliquer (sur ordinateur) ou par un appui long (sur téléphone).",
      resultat: "Le texte affiché est `https://intranet.logivia.example/compte`, mais le lien mène à `https://logivia.example.portail-connexion.example/…` : le domaine réel est `portail-connexion.example`. « logivia.example » n'y est qu'un sous-domaine trompeur.",
    },
    {
      titre: 'Nommer les leviers et décider',
      markdown: "Relisez le texte du message et remplissez la partie 5 : quels leviers psychologiques reconnaissez-vous (urgence, autorité, isolement…) ?\n\nPuis la partie 6 : que feriez-vous de ce message si vous étiez Sophie Lambert ? Pensez à ce qui protège **aussi vos collègues**.",
      resultat: "Urgence (« aujourd'hui à 17 h »), autorité (le service informatique), isolement (« ne contactez pas le support »). Décision : ne pas cliquer, signaler le message au service informatique ou à la sécurité par le moyen prévu (bouton de signalement, adresse dédiée), puis le supprimer.",
    },
  ],
  verification: [
    { id: 'v1', texte: "J'ai identifié que `From`, `Reply-To` et `Return-Path` désignent trois domaines différents" },
    { id: 'v2', texte: "J'ai relevé le serveur d'origine et constaté qu'il n'appartient pas à Logivia" },
    { id: 'v3', texte: "J'ai lu les résultats SPF, DKIM et DMARC et j'en ai conclu que l'expéditeur est usurpé" },
    { id: 'v4', texte: "J'ai trouvé le domaine réellement visité par le lien : `portail-connexion.example`" },
    { id: 'v5', texte: "J'ai nommé au moins deux leviers psychologiques utilisés par le message" },
    { id: 'v6', texte: "Je sais comment signaler un message suspect dans mon organisation" },
  ],
  solution: {
    titre: 'Grille corrigée et pièges courants',
    markdown: "**1. Expéditeur.** Nom affiché : « Service informatique Logivia ». `From` : `support@logivia.example`. `Reply-To` : `helpdesk-logivia@messagerie-gratuite.example`. `Return-Path` : `bounce-7731@mailer.colis-relance.example`. Incohérentes.\n\n**2. Serveur d'origine.** `mailer.colis-relance.example`, adresse 203.0.113.45. Pas un serveur de Logivia.\n\n**3. Authentification.** SPF : échec. DKIM : aucune signature. DMARC : échec, avec une politique de quarantaine. L'adresse `From` est usurpée.\n\n**4. Lien.** Affiché : `https://intranet.logivia.example/compte`. Réel : `https://logivia.example.portail-connexion.example/revalidation?u=s.lambert`. Domaine visité : `portail-connexion.example`. Le paramètre `u=s.lambert` montre que le message a été préparé pour Sophie : c'est de l'hameçonnage ciblé.\n\n**5. Leviers.** Urgence, autorité, isolement (on dissuade de vérifier auprès du support). Les accents manquants et le ton alarmiste sont des indices, mais ne comptez pas dessus : beaucoup de messages frauduleux sont aujourd'hui sans faute.\n\n**6. Décision.** Ne pas cliquer, ne pas répondre, signaler. Le signalement permet au service informatique de bloquer le domaine pour tout le monde et de vérifier si d'autres personnes ont cliqué.\n\n**Pièges courants.**\n\n- Un SPF ou un DKIM **réussi** ne prouve pas qu'un message est légitime : il prouve seulement qu'il vient bien du domaine indiqué. Un fraudeur peut envoyer depuis son propre domaine, correctement configuré, ou depuis une messagerie piratée.\n- Le cadenas du navigateur (HTTPS) prouve que la connexion est chiffrée, **pas** que le site est honnête.",
    references: ['dmarc'],
  },
  nettoyage: 'Supprimez les deux fichiers téléchargés une fois la grille remplie. Le message est fictif et ne contient aucun lien actif.',
  references: ['cybermalveillance-hameconnage', 'dmarc'],
};

const revision = fiches('fiches-c2', [
  ["Les étapes d'une attaque par rançongiciel", 'Accès initial, installation, exploration et élévation de privilèges, préparation (sauvegardes, vol de données), impact.'],
  ['Pourquoi détecter tôt ?', "Les attaquants sont souvent présents **plusieurs jours** avant l'impact visible."],
  ['Les leviers de l\'ingénierie sociale', 'Urgence, autorité, confidentialité, peur ou appât, serviabilité.'],
  ['Changement de RIB par e-mail', "On confirme **par téléphone, au numéro connu**. Jamais au numéro donné dans le message."],
  ["Demande de validation que je n'ai pas déclenchée", 'Je **refuse** et je **signale** : quelqu\'un a probablement mon mot de passe.'],
  ['CVE et CVSS', "**CVE** : l'identifiant public d'une faille. **CVSS** : sa note de gravité, de 0 à 10."],
  ['Faille jour zéro', "Exploitée avant qu'un correctif n'existe. Rare : la plupart des attaques exploitent des failles **déjà corrigées**."],
  ['SPF, DKIM, DMARC', "Contrôlent que l'expéditeur affiché est autorisé par son domaine. Un succès ne prouve pas l'honnêteté du message."],
  ['Lire un lien', "De droite à gauche, avant le premier `/` : `logivia.example.portail-connexion.example` mène chez `portail-connexion.example`."],
]);

const qz = quiz('quiz-c2', 'Quiz du module 2', 8, [
  q('q1', "Dans l'attaque subie par le concurrent de Logivia, quelle mesure aurait cassé la chaîne le plus tôt ?", [
    ['La double authentification sur le VPN', true], ['Un antivirus plus récent sur les serveurs', false], ['Une sauvegarde quotidienne sur un disque branché en permanence', false], ['Un site web plus discret', false],
  ], "Le mot de passe volé n'aurait pas suffi à se connecter au VPN. Une sauvegarde branchée en permanence, elle, peut être effacée ou chiffrée par l'attaquant."),
  vf('q2', "Dans une attaque par rançongiciel, les attaquants sont souvent présents dans le réseau plusieurs jours avant le chiffrement.", true, "Ils explorent, prennent des droits d'administrateur, effacent les sauvegardes et volent des données avant de déclencher l'impact. C'est une fenêtre pour les détecter."),
  q('q3', "Vous recevez une demande de validation de connexion sur votre téléphone alors que vous ne vous connectez à rien. Que faites-vous ?", [
    ['Je refuse et je signale : quelqu\'un a probablement mon mot de passe', true], ['J\'accepte pour faire cesser les notifications', false], ["J'ignore, c'est sûrement un bug", false], ['Je désinstalle l\'application d\'authentification', false],
  ], "C'est la technique de fatigue de la double authentification. Le signalement permet de changer le mot de passe et de vérifier les connexions."),
  q('q4', "Le « fournisseur » habituel envoie depuis sa vraie adresse un nouveau RIB. Quelle est la bonne réaction ?", [
    ['Confirmer par téléphone, au numéro figurant au contrat', true], ['Répondre à l\'e-mail pour demander confirmation', false], ["Vérifier que le message n'a pas de faute d'orthographe", false], ['Appeler le numéro indiqué dans la signature du message', false],
  ], "Si la messagerie du fournisseur est piratée, la réponse arrive chez le fraudeur, et le numéro de la signature peut être le sien. Seul un canal connu à l'avance est fiable."),
  qm('q5', "Lesquels de ces éléments sont des leviers classiques de l'ingénierie sociale ? (plusieurs réponses)", [
    ['L\'urgence', true], ['L\'autorité', true], ['La demande de confidentialité', true], ['Une adresse d\'expéditeur cohérente', false],
  ], "Urgence, autorité et confidentialité visent à empêcher la victime de prendre du recul et de vérifier."),
  q('q6', "Quel est le domaine réellement visité par le lien `https://logivia.example.portail-connexion.example/compte` ?", [
    ['`portail-connexion.example`', true], ['`logivia.example`', false], ['`compte`', false], ['`logivia.example.portail`', false],
  ], "Le domaine se lit à la fin du nom, juste avant le premier `/`. Ce qui précède est un sous-domaine choisi par le propriétaire de `portail-connexion.example`."),
  vf('q7', "Un message qui passe les contrôles SPF, DKIM et DMARC est forcément légitime.", false, "Ces contrôles prouvent que le message vient bien du domaine affiché. Un fraudeur peut utiliser son propre domaine bien configuré, ou une messagerie piratée."),
  q('q8', "Qu'est-ce qu'une faille « jour zéro » ?", [
    ["Une faille exploitée avant qu'un correctif ne soit disponible", true], ['Une faille corrigée le jour même de sa découverte', false], ['Une faille de gravité nulle', false], ['Une faille présente dès la première version d\'un logiciel', false],
  ], "L'éditeur a « zéro jour » pour réagir. Ces failles sont rares : la plupart des attaques exploitent des failles déjà corrigées sur des systèmes non mis à jour."),
  q('q9', "Une faille critique, activement exploitée, est annoncée dans votre VPN. Que doit faire l'équipe informatique ?", [
    ["Appliquer le correctif en priorité, puis vérifier dans les journaux qu'aucune connexion suspecte n'a eu lieu", true], ['Attendre la prochaine fenêtre de maintenance mensuelle', false], ['Ne rien faire tant que la note CVSS n\'est pas connue', false], ['Changer le mot de passe administrateur du VPN et s\'arrêter là', false],
  ], "Un équipement exposé à Internet avec une faille exploitée est la priorité absolue. Comme l'exploitation a pu avoir lieu avant le correctif, on vérifie aussi les traces."),
  q('q10', "Pourquoi faut-il signaler tout de suite un clic sur un lien piégé ?", [
    ['Pour changer le mot de passe et couper l\'accès de l\'attaquant avant qu\'il ne s\'installe', true], ["Pour qu'une sanction soit décidée rapidement", false], ['Ce n\'est pas utile si l\'antivirus n\'a rien signalé', false], ['Pour que le message soit transféré à tous les collègues', false],
  ], "Quelques minutes suffisent pour fermer la porte ; quelques jours suffisent à un rançongiciel. Le signalement rapide, sans blâme, est une mesure de sécurité."),
]);

export default {
  id: 'c2-attaques',
  titre: 'Comment se déroule une attaque',
  resume: "Les attaques ne sont pas des coups de baguette magique : ce sont des suites d'étapes, et chacune peut être déjouée. Vous suivrez le déroulé d'une attaque par rançongiciel, découvrirez les ruses de l'ingénierie sociale et le cycle de vie des vulnérabilités, puis disséquerez un e-mail d'hameçonnage dans un TP.",
  objectifs: [
    "Décrire les étapes d'une attaque par rançongiciel, de l'accès initial à l'impact",
    "Reconnaître les principales formes d'ingénierie sociale et leurs leviers psychologiques",
    'Appliquer les bons réflexes face à un message ou un appel suspect',
    'Expliquer le cycle de vie d\'une vulnérabilité et pourquoi les équipements exposés passent en premier',
    "Lire les en-têtes d'un e-mail et interpréter SPF, DKIM et DMARC",
  ],
  activites: [anatomie, ingenierie, failles, etapes, tp, revision, qz],
};
