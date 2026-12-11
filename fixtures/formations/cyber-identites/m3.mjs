import { createHash } from 'node:crypto';
import { lecon, texte, encadre, approfondir, refs, q, qm, vf, quiz, fiches, association } from '../cyber-fondamentaux/h.mjs';

const sso = lecon('authentification-unique', "L'authentification unique et la fédération", 11, [
  texte(`
Chez Logivia, chaque application avait autrefois ses propres comptes : un mot de passe pour la messagerie, un pour le logiciel de gestion, un pour le portail, un pour l'outil de tickets. Au départ d'un salarié, il fallait penser à tout fermer, et personne n'y pensait.

### Le principe

Avec l'**[[authentification unique]]** (*SSO*, *single sign-on*), les applications ne vérifient plus elles-mêmes les mots de passe. Elles **délèguent** l'authentification à un **[[fournisseur d'identité]]** (Keycloak, Microsoft Entra ID, Okta…) en qui elles ont confiance. Celui-ci authentifie la personne, puis renvoie à l'application une **assertion** ou un **jeton** signé qui dit : « c'est bien Hugo Perrin, du service exploitation ».

**Schéma : une connexion par authentification unique.**

\`\`\`text

 1. Navigateur ──▶ Application
 2. Application : « allez
    voir le fournisseur
    d'identité »
 3. Navigateur ◀─▶ Fournisseur
    (mot de passe, clé…)
 4. Fournisseur ──▶ jeton
    signé, au navigateur
 5. Navigateur ──▶ Application
    avec le jeton
 6. Application : vérifie la
    signature, ouvre la
    session de Hugo
\`\`\`

### Ce qu'on y gagne

- **Un seul endroit** pour exiger la double authentification et l'accès conditionnel (module 2).
- **Un seul geste** pour couper tous les accès d'une personne qui part (module 1).
- **Moins de mots de passe** à retenir, donc moins de réutilisation.
- **Une seule source de journaux** pour toutes les connexions.

### Ce qu'on y risque

Le fournisseur d'identité devient le **point le plus sensible** du système d'information : celui qui le contrôle se connecte partout. Il relève du tiers 0 (formation « Durcir les systèmes ») : administrateurs dédiés avec clés FIDO2, configuration relue, journaux surveillés. Et s'il tombe, plus personne ne travaille : il lui faut une haute disponibilité et des comptes de secours.

### Les protocoles

- **SAML 2.0** : ancien et répandu dans les applications d'entreprise ; échange d'assertions au format XML.
- **[[OpenID Connect]]** (OIDC) : plus récent, bâti sur OAuth 2.0, échange des **jetons JSON** (JWT) ; adapté aux applications web modernes et mobiles. La plateforme de formation que vous utilisez s'en sert.
- **Kerberos** : le protocole d'authentification interne des domaines Active Directory.

Quand l'organisation fait confiance au fournisseur d'identité d'une **autre** organisation (un client, un partenaire), on parle de **fédération** : les salariés du partenaire se connectent chez vous avec leur propre compte, géré chez eux.`),
  encadre('cas', 'Chez Logivia : le portail de Léa', `
Le portail de suivi des colis gérait ses propres comptes de salariés, avec des mots de passe stockés dans sa base. Léa le branche sur le fournisseur d'identité de Logivia en OpenID Connect : le portail ne voit plus aucun mot de passe, la double authentification s'applique d'office, et les comptes des anciens salariés disparaissent du portail en même temps que de l'annuaire. Les **clients**, eux, gardent un espace de comptes séparé : on ne mélange pas les identités internes et externes.`),
  encadre('a_retenir', 'À retenir', `
- Authentification unique : les applications délèguent l'authentification à un fournisseur d'identité, qui renvoie un jeton signé.
- Gains : un seul endroit pour la double authentification, un seul geste pour couper, une seule source de journaux.
- Risque : le fournisseur d'identité est au tiers 0 ; il faut le protéger et le rendre disponible.
- SAML (XML, entreprise), OpenID Connect (JWT, web et mobile), Kerberos (Active Directory).`),
  refs('oidc-core'),
]);

const jetons = lecon('jetons-et-delegation', 'Jetons, délégation et consentement', 12, [
  texte(`
### OAuth 2.0 : déléguer un accès, pas prouver une identité

**[[OAuth 2.0]]** permet à une application d'accéder à une ressource **au nom** d'un utilisateur, sans connaître son mot de passe : par exemple, un outil de planification qui lit votre agenda. L'utilisateur donne son **consentement**, et l'application reçoit un **jeton d'accès** limité à certaines permissions (*scopes*), comme \`Calendars.Read\`.

OAuth 2.0 seul ne dit pas **qui** est l'utilisateur. **OpenID Connect** ajoute cette couche : un **jeton d'identité** destiné à l'application.

| Jeton | Pour qui | Ce qu'il dit | Durée habituelle |
|---|---|---|---|
| Jeton d'identité | L'application | Qui s'est connecté, quand, comment | Quelques minutes |
| Jeton d'accès | Une API | Ce que le porteur peut faire, pour qui | Quelques minutes à une heure |
| Jeton de rafraîchissement | Le fournisseur d'identité | De quoi obtenir de nouveaux jetons | Des heures à des semaines |

Un jeton d'accès est un **jeton au porteur** : celui qui le détient s'en sert. Le jeton de rafraîchissement, de longue durée, est le plus précieux : il se protège comme un mot de passe.

### Le format JWT

Les jetons d'OpenID Connect sont des **[[JWT]]** (*JSON Web Token*) : trois parties séparées par des points.

\`\`\`text

 en-tête . contenu . signature
 (algo)   (claims)
\`\`\`

L'en-tête et le contenu sont seulement **encodés** en Base64URL, **pas chiffrés** : n'importe qui peut les lire. On n'y met donc jamais de secret. La **signature**, calculée par le fournisseur d'identité avec sa clé privée, garantit qu'ils n'ont pas été modifiés.

Une application qui reçoit un jeton doit **tout** vérifier :

- la **signature**, avec la clé publique du fournisseur, et un **algorithme attendu** (jamais \`none\`, jamais celui que le jeton choisit lui-même) ;
- l'**émetteur** (\`iss\`) : le fournisseur d'identité attendu ;
- l'**audience** (\`aud\`) : c'est bien **cette** application qui est visée ;
- l'**expiration** (\`exp\`) : le jeton est encore valable.

Une bibliothèque reconnue fait ces vérifications ; on ne les écrit pas soi-même.`),
  texte(`
### Le piège du consentement

Avec OAuth, un attaquant n'a plus besoin du mot de passe : il crée une application d'apparence honnête (« Lecteur de PDF sécurisé ») et envoie un lien qui demande à la victime de l'**autoriser** à lire sa messagerie. Un clic sur « Accepter », et l'application lit les e-mails, **même après un changement de mot de passe**, tant que le consentement n'est pas retiré. C'est l'**[[hameçonnage par consentement]]**.

Les parades :

- interdire aux utilisateurs de consentir seuls aux permissions sensibles (messagerie, fichiers) : une demande part vers un administrateur ;
- revoir régulièrement les applications autorisées et leurs permissions ;
- savoir que, lors d'un incident sur un compte, il faut **retirer les consentements** et **révoquer les jetons**, pas seulement changer le mot de passe (module 5).`),
  encadre('a_retenir', 'À retenir', `
- OAuth 2.0 délègue un accès ; OpenID Connect y ajoute l'identité.
- Jeton d'identité pour l'application, jeton d'accès pour l'API, jeton de rafraîchissement à protéger comme un mot de passe.
- Un JWT se lit, il n'est pas chiffré ; il se **vérifie** : signature et algorithme attendu, émetteur, audience, expiration.
- Hameçonnage par consentement : limiter le consentement des utilisateurs, revoir les applications autorisées.`),
  approfondir('Les bonnes pratiques actuelles d\'OAuth', `
Le document de référence des bonnes pratiques de sécurité d'OAuth 2.0 (RFC 9700, publié en 2025) recommande le flux avec **code d'autorisation** et **PKCE** pour toutes les applications, y compris les applications web à page unique et les applications mobiles, et déconseille l'ancien flux « implicite », qui exposait les jetons dans l'adresse du navigateur. Il recommande aussi de restreindre chaque jeton à une audience précise et de lier, quand c'est possible, les jetons à leur client.

Les bonnes pratiques propres aux JWT (RFC 8725) détaillent les attaques classiques : algorithme \`none\` accepté, confusion entre algorithmes symétriques et asymétriques, absence de vérification de l'audience.`, ['rfc9700', 'rfc8725', 'rfc7519']),
]);

// Jetons du TP : encodés en Base64 sans remplissage ni caractères « - » et « _ »,
// pour se décoder avec les outils standards de chaque système.
const b64 = (o) => Buffer.from(JSON.stringify(o)).toString('base64');
const clean = (s) => !/[=+/]/.test(s);
const iat = 1796975880; // 11 décembre 2026, 8 h 58, heure de Paris
const headerVariants = (header) => {
  const compact = JSON.stringify(header);
  return [compact, compact.replace(/,/g, ', '), compact.replace(/:/g, ': '), compact.replace(/[,:]/g, '$& ')];
};
const forge = (header, claims) => {
  const h = headerVariants(header).map((v) => Buffer.from(v).toString('base64')).find(clean);
  for (let n = 0; h && n < 200; n++) {
    const p = b64({ jti: `a7c3${'x'.repeat(n % 7)}${n}`, ...claims });
    if (clean(p)) return { h, p };
  }
  throw new Error('jeton impossible à encoder proprement');
};
const claims = {
  iss: 'https://sso.logivia.example/realms/logivia',
  sub: '5f2b8c1e-hugo',
  aud: 'portail-colis',
  iat,
  exp: iat + 300,
  name: 'Hugo Perrin',
  email: 'hugo.perrin@logivia.example',
  roles: ['exploitation'],
};
const j1 = forge({ alg: 'RS256', typ: 'JWT', kid: 'logivia-2026' }, claims);
const sig = createHash('sha512').update(j1.h + j1.p).digest('base64').replace(/[=+/]/g, '').slice(0, 86);
const jeton1 = `${j1.h}.${j1.p}.${sig}`;
const j2 = forge({ alg: 'none', typ: 'JWT' }, { ...claims, roles: ['exploitation', 'admin'], exp: iat + 31536000 });
const jeton2 = `${j2.h}.${j2.p}.`;

const tp = {
  id: 'tp-lire-un-jeton',
  type: 'pratique',
  titre: "TP : lire et juger deux jetons d'identité",
  dureeEstimeeMinutes: 20,
  objectif: "À la fin de ce TP, vous saurez **décoder un JWT** avec les outils de votre système, **lire** ses champs (émetteur, sujet, audience, dates, rôles), et dire **ce qu'une application doit vérifier** avant de lui faire confiance, et pourquoi le second jeton doit être refusé.",
  environnement: "- Un terminal : **PowerShell** sous Windows, **Terminal** sous macOS ou Linux. Aucun droit d'administrateur, aucun outil à installer. **Ne collez jamais un vrai jeton dans un site de décodage en ligne** : un jeton valide est un accès.\n- `jeton-1.txt` : un jeton d'identité que le portail de suivi des colis a reçu pour Hugo Perrin. `jeton-2.txt` : un jeton reçu par le même portail quelques minutes plus tard.\n- Les jetons sont fictifs : la signature du premier est un exemple et ne se vérifie avec aucune clé. Les dates sont en secondes depuis le 1er janvier 1970 (temps Unix).",
  fichiers: [
    { nom: 'jeton-1.txt', langage: 'texte', description: "Jeton d'identité de Hugo Perrin, émis par le fournisseur d'identité de Logivia.", contenu: `${jeton1}\n` },
    { nom: 'jeton-2.txt', langage: 'texte', description: 'Un second jeton reçu par le portail.', contenu: `${jeton2}\n` },
  ],
  etapes: [
    {
      titre: 'Repérer les trois parties',
      markdown: "Ouvrez `jeton-1.txt`. Repérez les deux points qui séparent l'**en-tête**, le **contenu** et la **signature**. Faites de même avec `jeton-2.txt` : que remarquez-vous à la fin ?",
      resultat: "Le premier jeton a trois parties non vides. Le second se termine par un point suivi de **rien** : il n'a pas de signature.",
    },
    {
      titre: "Décoder l'en-tête et le contenu",
      markdown: "Placez-vous dans le dossier des fichiers, puis :\n\n**Windows PowerShell**\n\n```bash\n$parts = (Get-Content jeton-1.txt).Split('.')\n[Text.Encoding]::UTF8.GetString([Convert]::FromBase64String($parts[0]))\n[Text.Encoding]::UTF8.GetString([Convert]::FromBase64String($parts[1]))\n```\n\n**macOS et Linux**\n\n```bash\ncut -d. -f1 jeton-1.txt | base64 -d; echo\ncut -d. -f2 jeton-1.txt | base64 -d; echo\n```\n\nSur les anciennes versions de macOS, remplacez `base64 -d` par `base64 -D`. Recommencez avec `jeton-2.txt`.\n\nLes vrais jetons utilisent l'alphabet Base64URL, sans remplissage : il faut parfois remplacer `-` par `+`, `_` par `/`, et compléter avec des `=` avant de décoder. Ceux du TP ont été choisis pour s'en passer.",
      resultat: "Vous lisez du JSON. L'en-tête du premier jeton indique `\"alg\":\"RS256\"` et une clé `logivia-2026` ; celui du second, `\"alg\":\"none\"`. Le contenu donne l'émetteur, le sujet, l'audience, les dates, le nom, l'adresse et les rôles.",
    },
    {
      titre: 'Lire les dates',
      markdown: "Convertissez `iat` (émis le) et `exp` (expire le) des deux jetons en dates lisibles :\n\n**Windows PowerShell**\n\n```bash\n[DateTimeOffset]::FromUnixTimeSeconds(1796975880).LocalDateTime\n```\n\n**Linux**\n\n```bash\ndate -d @1796975880\n```\n\n**macOS**\n\n```bash\ndate -r 1796975880\n```\n\nRemplacez le nombre par chacune des valeurs lues.",
      resultat: "Le premier jeton est émis le 11 décembre 2026 à 8 h 58 (heure de Paris) et expire **cinq minutes** plus tard. Le second porte la même date d'émission, mais n'expire qu'**un an** plus tard.",
    },
    {
      titre: 'Juger chaque jeton',
      markdown: "Pour chacun des deux jetons, dites si le portail doit l'accepter, en passant en revue les vérifications de la leçon « Jetons, délégation et consentement » : signature et algorithme, émetteur, audience, expiration. Comparez aussi les **rôles**.",
      resultat: "Le premier jeton est acceptable **si** sa signature se vérifie avec la clé publique `logivia-2026` du fournisseur d'identité (dans ce TP fictif, elle ne se vérifierait pas). Le second doit être **refusé** : algorithme `none`, aucune signature, et un rôle `admin` en plus, avec une durée d'un an. N'importe qui peut fabriquer un tel jeton.",
    },
  ],
  verification: [
    { id: 'v1', texte: "J'ai décodé l'en-tête et le contenu des deux jetons avec les outils de mon système" },
    { id: 'v2', texte: "J'ai identifié l'émetteur, le sujet et l'audience du premier jeton" },
    { id: 'v3', texte: "J'ai converti les dates d'émission et d'expiration" },
    { id: 'v4', texte: "J'ai expliqué pourquoi le second jeton doit être refusé" },
    { id: 'v5', texte: "Je sais qu'un JWT se lit sans clé, et qu'on n'y met donc aucun secret" },
  ],
  solution: {
    titre: 'Ce que montrent les deux jetons',
    markdown: `**Premier jeton** : en-tête \`{"alg":"RS256","typ":"JWT","kid":"logivia-2026"}\`. Contenu : \`iss\` = \`https://sso.logivia.example/realms/logivia\` (l'émetteur attendu), \`sub\` = l'identifiant stable de Hugo, \`aud\` = \`portail-colis\` (ce portail), \`iat\` et \`exp\` cinq minutes d'écart, le nom, l'adresse et le rôle \`exploitation\`. Le portail le vérifie ainsi :

1. l'algorithme est celui configuré pour ce fournisseur (\`RS256\`), pas celui que le jeton annonce ;
2. la signature se vérifie avec la clé publique \`logivia-2026\`, publiée par le fournisseur d'identité ;
3. \`iss\` et \`aud\` sont ceux attendus ;
4. l'heure actuelle est avant \`exp\` (avec une petite tolérance).

**Second jeton** : quelqu'un a pris le contenu du premier, ajouté le rôle \`admin\`, allongé la durée à un an, mis l'algorithme \`none\` et retiré la signature. Une application qui ferait confiance à l'en-tête accepterait ce jeton fabriqué : c'est une attaque connue, décrite dans les bonnes pratiques des JWT (RFC 8725). Les bibliothèques reconnues la refusent si on leur impose l'algorithme attendu.

**Ce que vous avez lu sans aucune clé** : le nom, l'adresse et les rôles de Hugo. Un JWT n'est pas chiffré : on n'y met jamais de mot de passe, de secret, ni de donnée sensible, et on le traite comme un accès (pas dans les journaux, pas dans les adresses, pas dans un site en ligne).`,
  },
  nettoyage: "Supprimez les deux fichiers de jetons si vous ne souhaitez pas les garder. Rien d'autre à remettre en état.",
  references: ['rfc7519', 'rfc8725'],
};

const champs = association('champs-d-un-jeton', "Les champs d'un jeton", 3, "Associez chaque champ d'un jeton d'identité à sa signification.", [
  ['`iss`', "L'émetteur : le fournisseur d'identité qui a signé"],
  ['`sub`', "Le sujet : l'identifiant stable de la personne"],
  ['`aud`', "L'audience : l'application à qui le jeton est destiné"],
  ['`exp`', "L'expiration : au-delà, le jeton n'est plus valable"],
  ['`iat`', "La date d'émission"],
  ['`alg` (en-tête)', 'L\'algorithme de signature annoncé, à comparer à celui attendu'],
], "Une application vérifie la signature, puis `iss`, `aud` et `exp`. Elle ne fait jamais confiance à l'algorithme annoncé par le jeton lui-même.");

const revision = fiches('fiches-i3', [
  ['Authentification unique', "Les applications délèguent l'authentification à un fournisseur d'identité, qui renvoie un jeton signé."],
  ["Le fournisseur d'identité", 'Point le plus sensible : celui qui le contrôle se connecte partout. Tiers 0.'],
  ['SAML, OpenID Connect, Kerberos', 'XML pour les applications d\'entreprise ; JWT pour le web et le mobile ; le protocole interne d\'Active Directory.'],
  ['OAuth 2.0 ou OpenID Connect ?', 'OAuth délègue un accès ; OpenID Connect ajoute l\'identité (jeton d\'identité).'],
  ['Les trois jetons', "Identité (pour l'application), accès (pour l'API), rafraîchissement (longue durée, à protéger)."],
  ['Un JWT', 'En-tête, contenu, signature. Encodé, pas chiffré : lisible par tous.'],
  ['Vérifier un jeton', "Signature avec l'algorithme attendu, émetteur, audience, expiration."],
  ['`alg: none`', 'Jeton sans signature, fabricable par n\'importe qui : toujours refusé.'],
  ['Hameçonnage par consentement', "Une application malveillante obtient l'accès par un clic « Accepter » ; il survit au changement de mot de passe."],
]);

const qz = quiz('quiz-i3', 'Quiz du module 3', 8, [
  q('q1', "Avec l'authentification unique, qui vérifie le mot de passe de l'utilisateur ?", [
    ["Le fournisseur d'identité", true], ['Chaque application', false], ['Le navigateur', false], ['Le pare-feu', false],
  ], "Les applications ne voient plus aucun mot de passe : elles reçoivent un jeton signé du fournisseur d'identité."),
  qm('q2', "Quels sont les gains de l'authentification unique ? (plusieurs réponses)", [
    ['Un seul endroit pour exiger la double authentification', true], ['Un seul geste pour couper les accès d\'une personne', true], ['Moins de mots de passe à retenir', true], ['Plus besoin de protéger le fournisseur d\'identité', false],
  ], "Au contraire, le fournisseur d'identité devient le point le plus sensible."),
  q('q3', "Quelle est la différence entre OAuth 2.0 et OpenID Connect ?", [
    ["OAuth 2.0 délègue un accès à une ressource ; OpenID Connect y ajoute l'identité de l'utilisateur", true], ['Ce sont deux noms du même protocole', false], ['OAuth 2.0 est réservé aux applications mobiles', false], ['OpenID Connect remplace les mots de passe par des certificats', false],
  ], "OpenID Connect ajoute le jeton d'identité, destiné à l'application."),
  vf('q4', "Le contenu d'un JWT est chiffré : on peut y mettre des informations confidentielles.", false, "Il est seulement encodé en Base64URL : n'importe qui le lit. La signature protège l'intégrité, pas la confidentialité."),
  q('q5', "Un jeton annonce `\"alg\":\"none\"` et n'a pas de signature. Que doit faire l'application ?", [
    ['Le refuser', true], ['L\'accepter si l\'émetteur est le bon', false], ["L'accepter s'il n'est pas expiré", false], ['Demander une signature à l\'utilisateur', false],
  ], "N'importe qui peut fabriquer un jeton sans signature. L'application impose l'algorithme attendu."),
  q('q6', "À quoi sert la vérification de l'audience (`aud`) ?", [
    ["À s'assurer que le jeton a bien été émis pour cette application, et pas pour une autre", true], ['À vérifier l\'âge de l\'utilisateur', false], ['À compter les connexions', false], ['À choisir la langue', false],
  ], "Sans elle, un jeton émis pour une application peu sensible pourrait être rejoué sur une autre."),
  q('q7', "Quel jeton faut-il protéger comme un mot de passe, en raison de sa longue durée ?", [
    ['Le jeton de rafraîchissement', true], ["Le jeton d'identité", false], ['Le jeton d\'accès de cinq minutes', false], ['Aucun', false],
  ], "Il permet d'obtenir de nouveaux jetons pendant des heures ou des semaines."),
  q('q8', "Une salariée autorise une application « Lecteur de PDF » à lire sa messagerie. L'application est malveillante. Changer son mot de passe suffit-il ?", [
    ['Non : il faut retirer le consentement et révoquer les jetons de l\'application', true], ['Oui, le consentement est lié au mot de passe', false], ['Oui, si la double authentification est active', false], ['Non, il faut supprimer la boîte de messagerie', false],
  ], "L'application détient ses propres jetons, indépendants du mot de passe."),
  q('q9', "Comment limiter l'hameçonnage par consentement ?", [
    ['Interdire aux utilisateurs de consentir seuls aux permissions sensibles, et revoir les applications autorisées', true], ['Interdire OAuth', false], ['Allonger les mots de passe', false], ['Désactiver la double authentification pour les applications', false],
  ], "Une demande de consentement sensible part vers un administrateur qui la valide ou la refuse."),
  q('q10', "Pourquoi ne faut-il jamais coller un vrai jeton dans un site de décodage en ligne ?", [
    ['Un jeton valide est un accès : celui qui le reçoit peut s\'en servir', true], ['Le site pourrait le chiffrer', false], ['Le jeton deviendrait invalide', false], ['Ce n\'est pas un risque', false],
  ], "Les jetons au porteur se protègent comme des mots de passe : ni dans les journaux, ni dans les adresses, ni dans des outils tiers."),
]);

export default {
  id: 'i3-sso-et-jetons',
  titre: 'Authentification unique, fédération et jetons',
  resume: "Déléguer l'authentification à un fournisseur d'identité : ce qu'on y gagne, ce qu'on y risque. SAML, OpenID Connect et Kerberos ; OAuth 2.0 et la délégation ; les jetons d'identité, d'accès et de rafraîchissement ; le format JWT et ce qu'il faut vérifier ; l'hameçonnage par consentement. TP : décoder et juger deux jetons d'identité.",
  objectifs: [
    "Expliquer le fonctionnement de l'authentification unique et le rôle du fournisseur d'identité",
    'Distinguer SAML, OpenID Connect, OAuth 2.0 et Kerberos',
    "Distinguer jeton d'identité, d'accès et de rafraîchissement",
    'Décoder un JWT et dire ce qu\'une application doit vérifier',
    "Reconnaître l'hameçonnage par consentement et ses parades",
  ],
  activites: [sso, jetons, champs, tp, revision, qz],
};
