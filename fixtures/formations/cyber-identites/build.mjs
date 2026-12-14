// Construit fixtures/formations/cyber-identites.formation.json à partir des modules m1 à m5.
// Usage : node fixtures/formations/cyber-identites/build.mjs [fichier de sortie]
// Puis : npm run valider -- fixtures/formations/cyber-identites.formation.json
import { writeFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import m1 from './m1.mjs';
import m2 from './m2.mjs';
import m3 from './m3.mjs';
import m4 from './m4.mjs';
import m5 from './m5.mjs';

const ref = (id, titre, source, url, type, acces, langue, note) => ({ id, titre, source, ...(url ? { url } : {}), type, acces, langue, note, consulteLe: '2026-12-11' });
const references = [
  ref('anssi-hygiene', "Guide d'hygiène informatique", 'ANSSI', 'https://cyber.gouv.fr/publications/guide-dhygiene-informatique', 'officiel', 'libre', 'fr', 'Les 42 mesures de base, dont la gestion des arrivées, des départs et des droits.'),
  ref('scim', 'RFC 7644 : System for Cross-domain Identity Management: Protocol', 'IETF', 'https://www.rfc-editor.org/rfc/rfc7644', 'norme', 'libre', 'en', 'Le protocole de propagation des identités entre un annuaire et des applications.'),
  ref('anssi-authentification', "Recommandations relatives à l'authentification multifacteur et aux mots de passe", 'ANSSI', 'https://cyber.gouv.fr/publications/recommandations-relatives-lauthentification-multifacteur-et-aux-mots-de-passe', 'officiel', 'libre', 'fr', 'Facteurs, robustesse, enrôlement et récupération.'),
  ref('nist-800-63b', 'SP 800-63B : Authentication and Authenticator Management', 'NIST', 'https://pages.nist.gov/800-63-4/sp800-63b.html', 'norme', 'libre', 'en', 'Lignes directrices sur les mots de passe, les authentifiants et la résistance à l\'hameçonnage.'),
  ref('mitre-attack', 'MITRE ATT&CK', 'MITRE', 'https://attack.mitre.org/', 'officiel', 'libre', 'en', 'Tactiques et techniques des attaquants, dont celles qui visent les comptes et l\'authentification.'),
  ref('oidc-core', 'OpenID Connect Core 1.0', 'OpenID Foundation', 'https://openid.net/specs/openid-connect-core-1_0.html', 'norme', 'libre', 'en', "La spécification d'OpenID Connect et du jeton d'identité."),
  ref('rfc7519', 'RFC 7519 : JSON Web Token (JWT)', 'IETF', 'https://www.rfc-editor.org/rfc/rfc7519', 'norme', 'libre', 'en', 'Le format JWT et ses champs standard (iss, sub, aud, exp, iat).'),
  ref('rfc8725', 'RFC 8725 : JSON Web Token Best Current Practices', 'IETF', 'https://www.rfc-editor.org/rfc/rfc8725', 'norme', 'libre', 'en', 'Les attaques connues sur les JWT et les vérifications à faire.'),
  ref('rfc9700', 'RFC 9700 : Best Current Practice for OAuth 2.0 Security', 'IETF', 'https://www.rfc-editor.org/rfc/rfc9700', 'norme', 'libre', 'en', 'Les bonnes pratiques de sécurité actuelles d\'OAuth 2.0, dont le code d\'autorisation avec PKCE.'),
  ref('nist-rbac', 'Role Based Access Control', 'NIST', 'https://csrc.nist.gov/projects/role-based-access-control', 'officiel', 'libre', 'en', 'Le modèle de contrôle d\'accès par rôle et la séparation des tâches.'),
  ref('anssi-admin', "Recommandations relatives à l'administration sécurisée des systèmes d'information", 'ANSSI', 'https://cyber.gouv.fr/publications/recommandations-relatives-ladministration-securisee-des-si', 'officiel', 'libre', 'fr', "Comptes d'administration, environnement dédié, bastions, traçabilité."),
  ref('cybermalveillance-piratage', 'Piratage de compte : fiche réflexe', 'Cybermalveillance.gouv.fr', 'https://www.cybermalveillance.gouv.fr/tous-nos-contenus/fiches-reflexes/piratage-de-compte', 'officiel', 'libre', 'fr', 'Que faire quand un compte est piraté, et où le signaler.'),
];

const g = (terme, definition, refs) => ({ terme, definition, ...(refs ? { references: refs } : {}) });
const glossaire = [
  g('Accès conditionnel', "Décision d'accès prise au cas par cas par le fournisseur d'identité, selon l'appareil, le lieu ou le risque : autoriser, exiger un facteur plus fort, ou refuser."),
  g('Accès juste-à-temps', 'Élévation de droits demandée pour une durée limitée, avec un motif, au lieu de droits permanents.'),
  g('Authentification unique', "Mécanisme par lequel des applications délèguent l'authentification à un fournisseur d'identité (*SSO*, *single sign-on*)."),
  g('Compte à privilèges', "Compte qui peut modifier le système lui-même : administrateur d'un annuaire, d'un serveur, d'un service en ligne, ou administrateur fonctionnel d'une application.", ['anssi-admin']),
  g('Compte de secours', "Compte d'administration de dernier recours (*bris de glace*), rangé au coffre et surveillé, pour se connecter si le fournisseur d'identité bloque tout le monde."),
  g('Compte orphelin', 'Compte resté actif alors que la personne ou le besoin qui le justifiait a disparu.'),
  g("Fournisseur d'identité", "Service qui authentifie les personnes et transmet leur identité aux applications sous forme d'assertion ou de jeton signé."),
  g('Hameçonnage par consentement', "Attaque où une application malveillante obtient, par un simple clic « Accepter », un accès durable aux données d'un compte, qui survit au changement de mot de passe."),
  g('Identité numérique', "Représentation d'une personne ou d'un logiciel dans le système d'information, qui porte des comptes dans plusieurs applications."),
  g('JWT', "JSON Web Token : jeton en trois parties (en-tête, contenu, signature), encodé mais pas chiffré, utilisé notamment par OpenID Connect.", ['rfc7519']),
  g('OAuth 2.0', "Protocole qui permet à une application d'accéder à une ressource au nom d'un utilisateur, avec son consentement, sans connaître son mot de passe.", ['rfc9700']),
  g('OpenID Connect', "Couche d'identité bâtie sur OAuth 2.0 : elle ajoute un jeton d'identité qui dit à l'application qui s'est connecté.", ['oidc-core']),
  g('Pulvérisation de mots de passe', 'Attaque qui essaie un mot de passe courant sur un grand nombre de comptes, lentement, pour ne déclencher aucun verrouillage.'),
  g('RBAC', 'Contrôle d\'accès par rôle : les droits sont regroupés par rôle métier, et les personnes reçoivent des rôles.', ['nist-rbac']),
  g('Revue des accès', "Vérification périodique, par le propriétaire d'une application, de la liste des personnes qui y ont accès, pour confirmer ou retirer chaque accès."),
  g('Séparation des tâches', "Principe qui interdit à une même personne de cumuler des droits qui lui permettraient de commettre et de dissimuler une fraude."),
  g('Voyage impossible', 'Alerte levée quand un même compte se connecte depuis deux lieux trop éloignés pour le temps écoulé entre les deux connexions.'),
];

const modules = [m1, m2, m3, m4, m5].map((m) => ({
  id: m.id, titre: m.titre, resume: m.resume, objectifs: m.objectifs,
  dureeEstimeeMinutes: m.activites.reduce((s, a) => s + (a.dureeEstimeeMinutes ?? 0), 0),
  activites: m.activites,
}));

const formation = {
  format: '3s-formation',
  formatVersion: '1.1',
  id: 'cyber-identites',
  version: '1.0.0',
  langue: 'fr',
  titre: 'Identités et accès',
  sousTitre: 'Cursus Cybersécurité, étape 2',
  theme: 'Cybersécurité',
  resume: "Authentification forte, SSO, moindre privilège : qui accède à quoi, et comment on le prouve. Cinq modules pour distinguer authentification et autorisation et tenir le cycle de vie des identités, déployer une authentification forte qui résiste aux contournements, comprendre l'authentification unique, OAuth, OpenID Connect et les jetons, organiser les droits, la séparation des tâches et les comptes à privilèges, puis repérer et traiter un compte compromis. Trois travaux pratiques sans installation : rapprocher la liste du personnel et l'annuaire, décoder et juger deux jetons d'identité, revoir les droits d'un module financier. Le fil rouge : Logivia, le transporteur fictif du cursus, qui reprend la main sur ses comptes.",
  public: "Équipes techniques (développement, exploitation, architecture), référents sécurité, et responsables d'applications qui accordent ou revoient des accès",
  prerequis: "La formation « Fondamentaux de la cybersécurité » est conseillée (mots de passe, double authentification). Aucune connaissance préalable des protocoles d'identité n'est exigée. Pour les travaux pratiques : un tableur ou un éditeur de texte, et un terminal (PowerShell sous Windows, Terminal sous macOS ou Linux), sans droits d'administrateur.",
  objectifs: [
    'Distinguer identification, authentification, autorisation et traçabilité',
    "Tenir le cycle de vie des identités et repérer comptes orphelins et droits accumulés",
    "Déployer une authentification forte qui résiste aux contournements, avec un enrôlement et une récupération sûrs",
    "Expliquer l'authentification unique, OAuth 2.0 et OpenID Connect, et vérifier un jeton JWT",
    'Organiser les droits par rôles, appliquer la séparation des tâches et gérer les comptes à privilèges',
    "Repérer les signaux d'un compte compromis et y réagir complètement",
  ],
  dureeEstimeeMinutes: modules.reduce((s, m) => s + m.dureeEstimeeMinutes, 0),
  niveau: 'intermediaire',
  motsCles: ['cybersécurité', 'identités', 'IAM', 'authentification', 'MFA', 'FIDO2', 'SSO', 'OpenID Connect', 'OAuth', 'JWT', 'RBAC', 'séparation des tâches', 'PAM'],
  auteurs: [{ nom: '3S - Pro Learning', role: 'Conception pédagogique' }],
  dateRevision: '2026-12-11',
  prochaineRevision: '2027-06-11',
  droits: "Formation interne 3S - Pro Learning, rédigée avec ses propres mots à partir des publications officielles (ANSSI, NIST, IETF, OpenID Foundation, MITRE) citées en référence. Logivia, ses salariés, ses comptes, ses jetons et les incidents décrits sont fictifs ; les exemples utilisent l'extension réservée `.example`. Les noms de protocoles, de produits et d'organismes cités appartiennent à leurs détenteurs.",
  progression: { deblocage: 'sequentiel', seuilReussite: 0.75 },
  references,
  glossaire,
  modules,
};

// Contrôles de rédaction : schémas lisibles à 375 px, balises de glossaire connues.
const terms = new Set(glossaire.map((t) => t.terme.toLocaleLowerCase('fr')));
const problems = [];
const walk = (v, path) => {
  if (typeof v === 'string') {
    for (const m of v.matchAll(/\[\[([^\]]+)\]\]/g)) if (!terms.has(m[1].toLocaleLowerCase('fr'))) problems.push(`${path}: terme inconnu ${m[1]}`);
    for (const m of v.matchAll(/```text\n([\s\S]*?)```/g)) {
      const lines = m[1].replace(/\n$/, '').split('\n');
      if (lines[0] !== '') problems.push(`${path}: schéma sans ligne vide en tête`);
      for (const l of lines) if ([...l].length > 31) problems.push(`${path}: ligne de schéma trop longue (${[...l].length}) : ${l}`);
    }
  } else if (Array.isArray(v)) v.forEach((x, i) => walk(x, `${path}[${i}]`));
  else if (v && typeof v === 'object') for (const [k, x] of Object.entries(v)) if (k !== 'contenu') walk(x, `${path}.${k}`);
};
walk(formation, '');
if (problems.length) { console.error(problems.join('\n')); process.exit(1); }
writeFileSync(process.argv[2] ?? fileURLToPath(new URL('../cyber-identites.formation.json', import.meta.url)), JSON.stringify(formation, null, 2) + '\n');
console.log('durée', formation.dureeEstimeeMinutes, modules.map((m) => m.dureeEstimeeMinutes));
