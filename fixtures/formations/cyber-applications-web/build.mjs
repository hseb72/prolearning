// Construit fixtures/formations/cyber-applications-web.formation.json à partir des modules m1 à m5.
// Usage : node fixtures/formations/cyber-applications-web/build.mjs [fichier de sortie]
// Puis : npm run valider -- fixtures/formations/cyber-applications-web.formation.json
import { writeFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import m1 from './m1.mjs';
import m2 from './m2.mjs';
import m3 from './m3.mjs';
import m4 from './m4.mjs';
import m5 from './m5.mjs';

const ref = (id, titre, source, url, type, acces, langue, note) => ({ id, titre, source, ...(url ? { url } : {}), type, acces, langue, note, consulteLe: '2026-12-11' });
const references = [
  ref('owasp-top10', 'OWASP Top 10', 'OWASP', 'https://owasp.org/Top10/', 'officiel', 'libre', 'en', 'Les dix catégories de risques les plus courantes dans les applications web, édition 2025.'),
  ref('owasp-asvs', 'Application Security Verification Standard (ASVS)', 'OWASP', 'https://owasp.org/www-project-application-security-verification-standard/', 'norme', 'libre', 'en', 'Exigences de sécurité vérifiables, en trois niveaux.'),
  ref('owasp-api-top10', 'OWASP API Security Top 10', 'OWASP', 'https://owasp.org/API-Security/', 'officiel', 'libre', 'en', 'Les risques propres aux API, dont l\'accès aux objets des autres (BOLA).'),
  ref('anssi-sites-web', 'Recommandations pour la sécurisation des sites web', 'ANSSI', 'https://cyber.gouv.fr/publications/recommandations-pour-la-securisation-des-sites-web', 'officiel', 'libre', 'fr', 'Bonnes pratiques de développement, de configuration et d\'hébergement des sites web.'),
  ref('owasp-sqli', 'SQL Injection Prevention Cheat Sheet', 'OWASP', 'https://cheatsheetseries.owasp.org/cheatsheets/SQL_Injection_Prevention_Cheat_Sheet.html', 'article', 'libre', 'en', 'Requêtes paramétrées, listes d\'autorisation et défense en profondeur.'),
  ref('owasp-injection-commandes', 'OS Command Injection Defense Cheat Sheet', 'OWASP', 'https://cheatsheetseries.owasp.org/cheatsheets/OS_Command_Injection_Defense_Cheat_Sheet.html', 'article', 'libre', 'en', 'Appeler un programme externe sans interpréteur de commandes.'),
  ref('owasp-xss', 'Cross Site Scripting Prevention Cheat Sheet', 'OWASP', 'https://cheatsheetseries.owasp.org/cheatsheets/Cross_Site_Scripting_Prevention_Cheat_Sheet.html', 'article', 'libre', 'en', 'Encodage selon le contexte, cadriciels, assainissement.'),
  ref('mdn-csp', 'Content Security Policy (CSP)', 'MDN Web Docs (Mozilla)', 'https://developer.mozilla.org/fr/docs/Web/HTTP/CSP', 'article', 'libre', 'fr', 'Le fonctionnement de la CSP et ses directives.'),
  ref('owasp-sessions', 'Session Management Cheat Sheet', 'OWASP', 'https://cheatsheetseries.owasp.org/cheatsheets/Session_Management_Cheat_Sheet.html', 'article', 'libre', 'en', 'Identifiants de session, attributs des cookies, expiration et déconnexion.'),
  ref('owasp-csrf', 'Cross-Site Request Forgery Prevention Cheat Sheet', 'OWASP', 'https://cheatsheetseries.owasp.org/cheatsheets/Cross-Site_Request_Forgery_Prevention_Cheat_Sheet.html', 'article', 'libre', 'en', 'Jetons anti-CSRF, SameSite, vérification de l\'origine.'),
  ref('owasp-autorisation', 'Authorization Cheat Sheet', 'OWASP', 'https://cheatsheetseries.owasp.org/cheatsheets/Authorization_Cheat_Sheet.html', 'article', 'libre', 'en', 'Contrôle d\'accès côté serveur, refus par défaut, vérification par objet.'),
  ref('owasp-ssrf', 'Server-Side Request Forgery Prevention Cheat Sheet', 'OWASP', 'https://cheatsheetseries.owasp.org/cheatsheets/Server_Side_Request_Forgery_Prevention_Cheat_Sheet.html', 'article', 'libre', 'en', 'Listes d\'autorisation, vérification des adresses résolues, défenses réseau.'),
  ref('owasp-dependances', 'Vulnerable Dependency Management Cheat Sheet', 'OWASP', 'https://cheatsheetseries.owasp.org/cheatsheets/Vulnerable_Dependency_Management_Cheat_Sheet.html', 'article', 'libre', 'en', 'Détecter et traiter les dépendances vulnérables, avec ou sans correctif.'),
  ref('cyclonedx', 'CycloneDX', 'OWASP / Ecma International', 'https://cyclonedx.org/', 'norme', 'libre', 'en', 'Un format standard de nomenclature logicielle (SBOM).'),
  ref('cisa-kev', 'Known Exploited Vulnerabilities Catalog', 'CISA', 'https://www.cisa.gov/known-exploited-vulnerabilities-catalog', 'officiel', 'libre', 'en', 'Le catalogue des vulnérabilités exploitées activement, pour prioriser les correctifs.'),
  ref('owasp-entetes', 'HTTP Security Response Headers Cheat Sheet', 'OWASP', 'https://cheatsheetseries.owasp.org/cheatsheets/HTTP_Headers_Cheat_Sheet.html', 'article', 'libre', 'en', 'Les en-têtes de sécurité à ajouter, et ceux à retirer.'),
  ref('owasp-modelisation', 'Threat Modeling Cheat Sheet', 'OWASP', 'https://cheatsheetseries.owasp.org/cheatsheets/Threat_Modeling_Cheat_Sheet.html', 'article', 'libre', 'en', 'Les quatre questions, STRIDE et la conduite d\'une séance.'),
  ref('zap', 'ZAP', 'Projet ZAP', 'https://www.zaproxy.org/', 'officiel', 'libre', 'en', 'Outil libre de test dynamique des applications web (proxy d\'interception et analyse automatique).'),
  ref('rfc9116', 'RFC 9116 : A File Format to Aid in Security Vulnerability Disclosure', 'IETF', 'https://www.rfc-editor.org/rfc/rfc9116', 'norme', 'libre', 'en', 'Le fichier security.txt.'),
  ref('owasp-journalisation', 'Logging Cheat Sheet', 'OWASP', 'https://cheatsheetseries.owasp.org/cheatsheets/Logging_Cheat_Sheet.html', 'article', 'libre', 'en', 'Quoi journaliser, quoi ne jamais journaliser, et comment.'),
];

const g = (terme, definition, refs) => ({ terme, definition, ...(refs ? { references: refs } : {}) });
const glossaire = [
  g('Analyse de composition logicielle', 'Comparaison automatique des dépendances d\'une application aux bases de vulnérabilités publiques (SCA).', ['owasp-dependances']),
  g('ASVS', 'Application Security Verification Standard : référentiel de l\'OWASP d\'exigences de sécurité vérifiables, en trois niveaux.', ['owasp-asvs']),
  g('Assignation de masse', 'Faille par laquelle le serveur enregistre tous les champs reçus, y compris ceux que l\'utilisateur ne devait pas pouvoir modifier.', ['owasp-api-top10']),
  g("Contrôle d'accès", "Vérification, côté serveur et à chaque requête, qu'un utilisateur peut faire une action sur un objet donné.", ['owasp-autorisation']),
  g('CORS', 'Cross-Origin Resource Sharing : en-têtes par lesquels un serveur autorise des sites désignés à lire ses réponses.', ['owasp-entetes']),
  g('CSP', 'Content Security Policy : en-tête qui indique au navigateur quelles sources de scripts, de styles et d\'images accepter.', ['mdn-csp']),
  g('CSRF', 'Cross-site request forgery : un autre site fait envoyer à l\'application une requête accompagnée des cookies de la victime.', ['owasp-csrf']),
  g('DAST', 'Dynamic Application Security Testing : test qui attaque une application en marche, sans voir son code.', ['zap']),
  g('Encodage en sortie', "Transformation d'une donnée au moment de l'insérer dans un contexte (HTML, SQL, commande, adresse) pour qu'elle y reste une donnée.", ['owasp-xss']),
  g('Fixation de session', "Attaque où l'identifiant de session est imposé à la victime avant sa connexion ; parade : le renouveler à la connexion.", ['owasp-sessions']),
  g('IDOR', 'Insecure Direct Object Reference : accès à l\'objet d\'un autre en changeant son identifiant dans la requête (BOLA pour les API).', ['owasp-api-top10']),
  g('Injection SQL', 'Faille où une donnée reçue, collée dans une requête SQL, en modifie le sens.', ['owasp-sqli']),
  g('Modélisation des menaces', "Démarche d'équipe qui cherche, à partir d'un schéma des flux, ce qui peut mal tourner dans une fonction et comment s'en protéger.", ['owasp-modelisation']),
  g('Requête paramétrée', 'Requête dont le texte et les valeurs sont envoyés séparément à la base, qui ne lit jamais une valeur comme du SQL.', ['owasp-sqli']),
  g('SameSite', "Attribut d'un cookie qui l'empêche d'accompagner les requêtes déclenchées par un autre site (Lax ou Strict).", ['owasp-csrf']),
  g('SAST', "Static Application Security Testing : analyse du code source, sans l'exécuter, à la recherche de motifs dangereux."),
  g('SBOM', 'Software Bill of Materials : nomenclature de tous les composants d\'une version d\'un logiciel, dans un format standard.', ['cyclonedx']),
  g('SSRF', "Server-side request forgery : le serveur est amené à envoyer une requête vers une adresse choisie par l'attaquant, souvent interne.", ['owasp-ssrf']),
  g("Top 10 de l'OWASP", 'Document de sensibilisation qui classe les dix catégories de risques les plus courantes dans les applications web.', ['owasp-top10']),
  g('XSS', 'Cross-site scripting : une donnée insérée dans une page devient du script exécuté par le navigateur de la victime.', ['owasp-xss']),
];

const modules = [m1, m2, m3, m4, m5].map((m) => ({
  id: m.id, titre: m.titre, resume: m.resume, objectifs: m.objectifs,
  dureeEstimeeMinutes: m.activites.reduce((s, a) => s + (a.dureeEstimeeMinutes ?? 0), 0),
  activites: m.activites,
}));

const formation = {
  format: '3s-formation',
  formatVersion: '1.1',
  id: 'cyber-applications-web',
  version: '1.0.0',
  langue: 'fr',
  titre: 'Sécurité des applications web',
  sousTitre: 'Cursus Cybersécurité, étape 3',
  theme: 'Cybersécurité',
  resume: "Les failles les plus courantes des applications web (OWASP) et les pratiques de développement qui les évitent. Cinq modules pour regarder une application comme un attaquant et savoir où chercher avec le Top 10 de l'OWASP, corriger les injections et le cross-site scripting, gérer les sessions, se protéger du CSRF et vérifier le contrôle d'accès, se méfier des adresses que le serveur va chercher, des dépendances et de la configuration, puis placer les contrôles de sécurité tout au long du développement. Trois travaux pratiques : lire le journal d'un test d'intrusion et corriger les injections, tester les sessions et le contrôle d'accès avec deux comptes, trier des alertes de dépendances et auditer une configuration. Le fil rouge : Logivia, le transporteur fictif du cursus, qui ouvre son portail de suivi des colis aux destinataires.",
  public: 'Développeurs, testeurs, architectes et référents sécurité des équipes qui conçoivent ou maintiennent des applications web',
  prerequis: "Les formations « Réseaux et protocoles, vus par la sécurité » (HTTP, HTTPS) et « Identités et accès » (authentification, jetons) sont conseillées. Savoir lire un peu de code (les exemples sont en JavaScript pour Node.js, commentés) et une requête HTTP. Pour les travaux pratiques : un éditeur de texte, rien à installer.",
  objectifs: [
    "Regarder une application comme un attaquant et ranger un constat dans le Top 10 de l'OWASP",
    'Corriger les injections SQL et de commandes, et les trois variantes du XSS',
    "Configurer sessions et cookies, se protéger du CSRF et vérifier le contrôle d'accès avec deux comptes",
    'Se protéger de la SSRF, trier les alertes de dépendances et auditer une configuration',
    'Placer les contrôles de sécurité tout au long du cycle de développement',
    "Décider d'une mise en production à partir d'un rapport de test d'intrusion",
  ],
  dureeEstimeeMinutes: modules.reduce((s, m) => s + m.dureeEstimeeMinutes, 0),
  niveau: 'intermediaire',
  motsCles: ['cybersécurité', 'applications web', 'OWASP', 'Top 10', 'ASVS', 'injection SQL', 'XSS', 'CSRF', 'sessions', "contrôle d'accès", 'SSRF', 'dépendances', 'SBOM', 'en-têtes de sécurité', 'développement sécurisé'],
  auteurs: [{ nom: '3S - Pro Learning', role: 'Conception pédagogique' }],
  dateRevision: '2026-12-11',
  prochaineRevision: '2027-06-11',
  droits: "Formation interne 3S - Pro Learning, rédigée avec ses propres mots à partir des publications officielles (OWASP, ANSSI, CISA, IETF, Mozilla) citées en référence. Logivia, ses salariés, son portail, son code, ses journaux et les incidents décrits sont fictifs, comme les paquets et les avis de vulnérabilité du travail pratique du module 4 ; les exemples utilisent l'extension réservée `.example` et des adresses IP réservées à la documentation. Les noms de protocoles, de produits et d'organismes cités appartiennent à leurs détenteurs.",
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
writeFileSync(process.argv[2] ?? fileURLToPath(new URL('../cyber-applications-web.formation.json', import.meta.url)), JSON.stringify(formation, null, 2) + '\n');
console.log('durée', formation.dureeEstimeeMinutes, modules.map((m) => m.dureeEstimeeMinutes));
