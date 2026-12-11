// Construit fixtures/formations/cyber-cryptographie.formation.json à partir des modules m1 à m5.
// Usage : node fixtures/formations/cyber-cryptographie/build.mjs [fichier de sortie]
// Puis : npm run valider -- fixtures/formations/cyber-cryptographie.formation.json
import { writeFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import m1 from './m1.mjs';
import m2 from './m2.mjs';
import m3 from './m3.mjs';
import m4 from './m4.mjs';
import m5 from './m5.mjs';

const ref = (id, titre, source, url, type, acces, langue, note) => ({ id, titre, source, ...(url ? { url } : {}), type, acces, langue, note, consulteLe: '2026-12-11' });
const references = [
  ref('anssi-mecanismes', 'Mécanismes cryptographiques : guide de sélection d\'algorithmes', 'ANSSI', 'https://cyber.gouv.fr/publications/mecanismes-cryptographiques', 'officiel', 'libre', 'fr', 'Algorithmes, tailles de clés et durées d\'usage recommandés.'),
  ref('anssi-post-quantique', "Avis de l'ANSSI sur la migration vers la cryptographie post-quantique", 'ANSSI', 'https://cyber.gouv.fr/publications/avis-de-lanssi-sur-la-migration-vers-la-cryptographie-post-quantique', 'officiel', 'libre', 'fr', 'Calendrier et principe de la transition hybride.'),
  ref('nist-pqc', 'Post-Quantum Cryptography', 'NIST', 'https://csrc.nist.gov/projects/post-quantum-cryptography', 'officiel', 'libre', 'en', 'Le programme de normalisation et les normes FIPS 203, 204 et 205.'),
  ref('rfc8446', 'RFC 8446 : The Transport Layer Security (TLS) Protocol Version 1.3', 'IETF', 'https://www.rfc-editor.org/rfc/rfc8446', 'norme', 'libre', 'en', 'La spécification de TLS 1.3 et de sa poignée de main.'),
  ref('rfc8996', 'RFC 8996 : Deprecating TLS 1.0 and TLS 1.1', 'IETF', 'https://www.rfc-editor.org/rfc/rfc8996', 'norme', 'libre', 'en', 'La dépréciation officielle de TLS 1.0 et 1.1, en 2021.'),
  ref('rfc6797', 'RFC 6797 : HTTP Strict Transport Security (HSTS)', 'IETF', 'https://www.rfc-editor.org/rfc/rfc6797', 'norme', 'libre', 'en', "La spécification de l'en-tête Strict-Transport-Security."),
  ref('mozilla-tls', 'Générateur de configuration SSL/TLS', 'Mozilla', 'https://ssl-config.mozilla.org/', 'officiel', 'libre', 'en', 'Configurations de référence (moderne, intermédiaire, ancienne) pour les serveurs courants.'),
  ref('anssi-tls', 'Recommandations de sécurité relatives à TLS', 'ANSSI', 'https://cyber.gouv.fr/publications/recommandations-de-securite-relatives-tls', 'officiel', 'libre', 'fr', 'Versions, suites, paramètres et certificats recommandés.'),
  ref('testssl', 'testssl.sh', 'Projet testssl.sh', 'https://testssl.sh/', 'officiel', 'libre', 'en', "Outil libre d'analyse de la configuration TLS d'un serveur."),
  ref('rfc5280', 'RFC 5280 : Internet X.509 Public Key Infrastructure Certificate and CRL Profile', 'IETF', 'https://www.rfc-editor.org/rfc/rfc5280', 'norme', 'libre', 'en', 'Le format des certificats X.509, de leurs extensions et des listes de révocation.'),
  ref('rfc8555', 'RFC 8555 : Automatic Certificate Management Environment (ACME)', 'IETF', 'https://www.rfc-editor.org/rfc/rfc8555', 'norme', 'libre', 'en', "Le protocole d'obtention et de renouvellement automatiques des certificats."),
  ref('lets-encrypt', 'Documentation de Let\'s Encrypt', 'Let\'s Encrypt (ISRG)', 'https://letsencrypt.org/docs/', 'officiel', 'libre', 'en', 'Une autorité gratuite et automatisée : fonctionnement, durées, clients ACME.'),
  ref('crt-sh', 'crt.sh : recherche dans les journaux de transparence des certificats', 'Sectigo', 'https://crt.sh/', 'officiel', 'libre', 'en', 'Retrouver les certificats publics émis pour un nom de domaine.'),
  ref('owasp-secrets', 'Secrets Management Cheat Sheet', 'OWASP', 'https://cheatsheetseries.owasp.org/cheatsheets/Secrets_Management_Cheat_Sheet.html', 'article', 'libre', 'en', 'Stockage, distribution, rotation et détection des secrets.'),
  ref('gitleaks', 'Gitleaks', 'Projet Gitleaks', 'https://github.com/gitleaks/gitleaks', 'officiel', 'libre', 'en', 'Outil libre de détection des secrets dans le code et l\'historique Git.'),
  ref('owasp-mots-de-passe', 'Password Storage Cheat Sheet', 'OWASP', 'https://cheatsheetseries.owasp.org/cheatsheets/Password_Storage_Cheat_Sheet.html', 'article', 'libre', 'en', 'Fonctions et paramètres recommandés pour stocker les mots de passe.'),
  ref('cnil-mots-de-passe', 'Mots de passe : une nouvelle recommandation pour maîtriser sa sécurité', 'CNIL', 'https://www.cnil.fr/fr/mots-de-passe-une-nouvelle-recommandation-pour-maitriser-sa-securite', 'officiel', 'libre', 'fr', 'Recommandation de 2022, dont la conservation des mots de passe.'),
  ref('owasp-stockage', 'Cryptographic Storage Cheat Sheet', 'OWASP', 'https://cheatsheetseries.owasp.org/cheatsheets/Cryptographic_Storage_Cheat_Sheet.html', 'article', 'libre', 'en', 'Chiffrement des données stockées, choix des algorithmes et gestion des clés.'),
  ref('cnil-securite', 'Guide de la sécurité des données personnelles', 'CNIL', 'https://www.cnil.fr/fr/principes-cles/guide-de-la-securite-des-donnees-personnelles', 'officiel', 'libre', 'fr', 'Fiches sur le chiffrement, le hachage et la gestion des clés.'),
];

const g = (terme, definition, refs) => ({ terme, definition, ...(refs ? { references: refs } : {}) });
const glossaire = [
  g('Autorité de certification', 'Organisme ou service qui vérifie une demande puis signe des certificats ; ses racines sont inscrites dans les magasins de confiance.', ['rfc5280']),
  g('Certificat', 'Document signé par une autorité, qui lie une clé publique à des noms (champ SAN), pour une période donnée.', ['rfc5280']),
  g('Chaîne de certification', "Suite de certificats qui relie le certificat d'un serveur, par un ou plusieurs intermédiaires, à une racine de confiance."),
  g('Chiffrement asymétrique', "Chiffrement à deux clés : une publique, diffusée, et une privée, gardée ; sert à échanger une clé ou à signer."),
  g('Chiffrement authentifié', "Chiffrement qui garantit en une seule opération la confidentialité et l'intégrité des données (AES-GCM, ChaCha20-Poly1305)."),
  g('Chiffrement symétrique', 'Chiffrement où la même clé sert à chiffrer et à déchiffrer ; rapide, il sert pour les données (AES, ChaCha20).'),
  g('Coffre à secrets', 'Service qui stocke les secrets chiffrés, contrôle qui peut lire quoi et trace chaque lecture.', ['owasp-secrets']),
  g('Confidentialité persistante', "Propriété d'un échange dont les clés de session sont éphémères : le vol ultérieur de la clé privée du serveur ne permet pas de déchiffrer les échanges passés."),
  g('Cryptographie post-quantique', 'Algorithmes conçus pour résister à un ordinateur quantique (ML-KEM, ML-DSA, SLH-DSA), déployés de préférence en combinaison avec les algorithmes classiques.', ['nist-pqc', 'anssi-post-quantique']),
  g('Fonction de hachage', "Fonction qui calcule une empreinte de taille fixe d'une donnée, sans retour possible, et pour laquelle il est impossible en pratique de trouver deux données de même empreinte (SHA-256)."),
  g('HMAC', "Code d'authentification de message : une empreinte calculée avec une clé secrète, qui prouve l'intégrité et l'origine entre ceux qui partagent la clé."),
  g('HSTS', "HTTP Strict Transport Security : en-tête qui impose au navigateur de n'utiliser que HTTPS pour un site, pendant une durée donnée.", ['rfc6797']),
  g('Nonce', 'Valeur utilisée une seule fois avec une clé donnée, exigée par certains modes de chiffrement comme AES-GCM.'),
  g('Révocation', "Annulation d'un certificat avant son terme, publiée par l'autorité dans une liste (CRL) ou par un service de vérification (OCSP).", ['rfc5280']),
  g('Rotation', 'Remplacement régulier, de préférence automatique, d\'un secret ou d\'une clé par une nouvelle valeur.'),
  g('Sel', "Valeur aléatoire propre à chaque compte, combinée au mot de passe avant le hachage et stockée avec l'empreinte.", ['owasp-mots-de-passe']),
  g('Signature numérique', "Valeur calculée avec une clé privée sur l'empreinte d'un document ; la clé publique permet à chacun de vérifier l'intégrité et l'origine."),
  g('TLS', 'Transport Layer Security : protocole qui chiffre et authentifie une connexion ; il protège notamment HTTPS.', ['rfc8446']),
];

const modules = [m1, m2, m3, m4, m5].map((m) => ({
  id: m.id, titre: m.titre, resume: m.resume, objectifs: m.objectifs,
  dureeEstimeeMinutes: m.activites.reduce((s, a) => s + (a.dureeEstimeeMinutes ?? 0), 0),
  activites: m.activites,
}));

const formation = {
  format: '3s-formation',
  formatVersion: '1.1',
  id: 'cyber-cryptographie',
  version: '1.0.0',
  langue: 'fr',
  titre: 'Cryptographie appliquée',
  sousTitre: 'Cursus Cybersécurité, étape 3',
  theme: 'Cybersécurité',
  resume: "TLS, certificats, gestion des secrets : s'en servir correctement sans être cryptographe. Cinq modules pour choisir les bonnes briques (chiffrement, hachage, signature) sans jamais en inventer, configurer et vérifier TLS, lire et diagnostiquer un certificat et organiser son renouvellement, ranger et faire tourner les secrets et réagir à une fuite, puis stocker les mots de passe et chiffrer les données au repos sans perdre ses clés. Trois travaux pratiques : corriger la configuration TLS d'un serveur web, lire et vérifier des certificats avec OpenSSL, chasser les secrets dans un dépôt. Le fil rouge : Logivia, le transporteur fictif du cursus, qui prépare l'ouverture de son portail aux destinataires.",
  public: 'Équipes techniques (développement, exploitation, architecture) et référents sécurité',
  prerequis: "La formation « Réseaux et protocoles, vus par la sécurité » est conseillée (ce que TLS protège, clés SSH). Aucune connaissance mathématique n'est exigée. Pour les travaux pratiques : un éditeur de texte et un terminal avec OpenSSL (Linux, macOS, ou Git Bash sous Windows), sans droits d'administrateur.",
  objectifs: [
    'Associer chaque brique cryptographique à la garantie qu\'elle apporte, et choisir des algorithmes recommandés',
    'Configurer TLS sur un serveur à partir d\'une référence, et le vérifier de l\'extérieur',
    'Lire et vérifier un certificat, et organiser le cycle de vie des certificats',
    'Ranger, distribuer et faire tourner les secrets, et réagir à une fuite',
    'Stocker les mots de passe et chiffrer les données au repos au bon niveau',
    'Repérer les erreurs de cryptographie courantes lors d\'une revue de code',
  ],
  dureeEstimeeMinutes: modules.reduce((s, m) => s + m.dureeEstimeeMinutes, 0),
  niveau: 'intermediaire',
  motsCles: ['cybersécurité', 'cryptographie', 'chiffrement', 'TLS', 'HTTPS', 'certificats', 'PKI', 'ACME', 'secrets', 'coffre', 'mots de passe', 'Argon2', 'KMS', 'post-quantique'],
  auteurs: [{ nom: '3S - Pro Learning', role: 'Conception pédagogique' }],
  dateRevision: '2026-12-11',
  prochaineRevision: '2027-06-11',
  droits: "Formation interne 3S - Pro Learning, rédigée avec ses propres mots à partir des publications officielles (ANSSI, NIST, IETF, OWASP, CNIL, Mozilla) citées en référence. Logivia, ses salariés, ses serveurs, ses certificats, ses secrets et les incidents décrits sont fictifs ; les exemples utilisent l'extension réservée `.example`, et les certificats du TP viennent d'une autorité de démonstration sans valeur. Les noms de protocoles, de produits et d'organismes cités appartiennent à leurs détenteurs.",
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
writeFileSync(process.argv[2] ?? fileURLToPath(new URL('../cyber-cryptographie.formation.json', import.meta.url)), JSON.stringify(formation, null, 2) + '\n');
console.log('durée', formation.dureeEstimeeMinutes, modules.map((m) => m.dureeEstimeeMinutes));
