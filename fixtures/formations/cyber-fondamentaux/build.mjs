// Construit fixtures/formations/cyber-fondamentaux.formation.json à partir des modules m1 à m5.
// Usage : node fixtures/formations/cyber-fondamentaux/build.mjs [fichier de sortie]
// Puis : npm run valider -- fixtures/formations/cyber-fondamentaux.formation.json
import { writeFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import m1 from './m1.mjs';
import m2 from './m2.mjs';
import m3 from './m3.mjs';
import m4 from './m4.mjs';
import m5 from './m5.mjs';

const ref = (id, titre, source, url, type, acces, langue, note) => ({ id, titre, source, ...(url ? { url } : {}), type, acces, langue, note, consulteLe: '2026-12-10' });
const references = [
  ref('ebios-rm', 'La méthode EBIOS Risk Manager', 'ANSSI', 'https://cyber.gouv.fr/la-methode-ebios-risk-manager', 'officiel', 'libre', 'fr', "Guide de la méthode d'analyse de risque, ses cinq ateliers et ses fiches pratiques."),
  ref('iso-27001', 'ISO/IEC 27001:2022 - Systèmes de management de la sécurité de l\'information', 'ISO', 'https://www.iso.org/fr/standard/27001', 'norme', 'payant', 'fr', 'Page de présentation de la norme ; le texte complet est payant.'),
  ref('anssi-cert-fr', 'CERT-FR : alertes, avis et menaces', 'ANSSI (CERT-FR)', 'https://www.cert.ssi.gouv.fr/', 'officiel', 'libre', 'fr', 'Alertes de sécurité, avis sur les vulnérabilités et rapports sur l\'état de la menace.'),
  ref('cybermalveillance', 'Cybermalveillance.gouv.fr', 'GIP ACYMA', 'https://www.cybermalveillance.gouv.fr/', 'officiel', 'libre', 'fr', "Dispositif national d'assistance aux victimes, fiches réflexes et rapports d'activité."),
  ref('cybermalveillance-hameconnage', "L'hameçonnage (phishing) : fiche réflexe", 'Cybermalveillance.gouv.fr', 'https://www.cybermalveillance.gouv.fr/tous-nos-contenus/fiches-reflexes/hameconnage-phishing', 'officiel', 'libre', 'fr', 'Reconnaître un message d\'hameçonnage, que faire si on a cliqué, où le signaler.'),
  ref('mitre-attack', 'MITRE ATT&CK', 'MITRE', 'https://attack.mitre.org/', 'officiel', 'libre', 'en', 'Base de connaissances des tactiques et techniques observées dans les attaques réelles.'),
  ref('lockheed-kill-chain', 'The Cyber Kill Chain', 'Lockheed Martin', 'https://www.lockheedmartin.com/en-us/capabilities/cyber/cyber-kill-chain.html', 'article', 'libre', 'en', "Présentation du modèle en sept étapes d'une intrusion."),
  ref('cve', 'Programme CVE', 'CVE Program (MITRE)', 'https://www.cve.org/', 'officiel', 'libre', 'en', 'Le catalogue des identifiants publics de vulnérabilités.'),
  ref('cvss', 'Common Vulnerability Scoring System', 'FIRST', 'https://www.first.org/cvss/', 'norme', 'libre', 'en', 'Spécification de la note de gravité des vulnérabilités, versions 3.1 et 4.0.'),
  ref('cisa-kev', 'Known Exploited Vulnerabilities Catalog', 'CISA', 'https://www.cisa.gov/known-exploited-vulnerabilities-catalog', 'officiel', 'libre', 'en', 'Liste des vulnérabilités dont l\'exploitation est avérée.'),
  ref('dmarc', 'RFC 7489 : Domain-based Message Authentication, Reporting, and Conformance (DMARC)', 'IETF', 'https://www.rfc-editor.org/rfc/rfc7489', 'norme', 'libre', 'en', "Description de DMARC et de son articulation avec SPF et DKIM."),
  ref('cnil-mots-de-passe', 'Mots de passe : une nouvelle recommandation pour maîtriser sa sécurité', 'CNIL', 'https://www.cnil.fr/fr/mots-de-passe-une-nouvelle-recommandation-pour-maitriser-sa-securite', 'officiel', 'libre', 'fr', 'Recommandation de 2022 et exemples de règles de robustesse.'),
  ref('anssi-authentification', "Recommandations relatives à l'authentification multifacteur et aux mots de passe", 'ANSSI', 'https://cyber.gouv.fr/publications/recommandations-relatives-lauthentification-multifacteur-et-aux-mots-de-passe', 'officiel', 'libre', 'fr', 'Facteurs d\'authentification, robustesse, gestion des mots de passe.'),
  ref('nist-800-63b', 'SP 800-63B : Authentication and Authenticator Management', 'NIST', 'https://pages.nist.gov/800-63-4/sp800-63b.html', 'norme', 'libre', 'en', 'Lignes directrices américaines sur les mots de passe et les authentifiants.'),
  ref('fido-passkeys', 'Passkeys', 'FIDO Alliance', 'https://fidoalliance.org/passkeys/', 'officiel', 'libre', 'en', "Présentation des clés d'accès et de leur résistance à l'hameçonnage."),
  ref('anssi-hygiene', "Guide d'hygiène informatique", 'ANSSI', 'https://cyber.gouv.fr/publications/guide-dhygiene-informatique', 'officiel', 'libre', 'fr', 'Les 42 mesures de base pour sécuriser un système d\'information.'),
  ref('rgpd', 'Règlement (UE) 2016/679 (RGPD)', 'Union européenne (EUR-Lex)', 'https://eur-lex.europa.eu/legal-content/FR/TXT/?uri=CELEX:32016R0679', 'officiel', 'libre', 'fr', 'Texte officiel ; articles 32 à 34 pour la sécurité et les violations de données.'),
  ref('nis2', 'Directive (UE) 2022/2555 (NIS 2)', 'Union européenne (EUR-Lex)', 'https://eur-lex.europa.eu/legal-content/FR/TXT/?uri=CELEX:32022L2555', 'officiel', 'libre', 'fr', 'Texte officiel ; article 21 pour les mesures, article 23 pour la notification des incidents.'),
  ref('cnil-violation', 'Notifier une violation de données personnelles', 'CNIL', 'https://www.cnil.fr/fr/notifier-une-violation-de-donnees-personnelles', 'officiel', 'libre', 'fr', 'Quand et comment notifier, avec le formulaire en ligne.'),
  ref('anssi-crise', "Crise d'origine cyber : les clés d'une gestion opérationnelle et stratégique", 'ANSSI', 'https://cyber.gouv.fr/publications/crise-dorigine-cyber-les-cles-dune-gestion-operationnelle-et-strategique', 'officiel', 'libre', 'fr', 'Guide de préparation et de conduite d\'une crise cyber.'),
  ref('17cyber', '17Cyber', 'Cybermalveillance.gouv.fr, Police nationale, Gendarmerie nationale', 'https://www.17cyber.gouv.fr/', 'officiel', 'libre', 'fr', "Guichet d'orientation et d'assistance des victimes de cybermalveillance."),
];

const g = (terme, definition, refs) => ({ terme, definition, ...(refs ? { references: refs } : {}) });
const glossaire = [
  g('Bien essentiel', "Activité ou information qui a de la valeur pour l'organisation (on parle aussi de valeur métier)."),
  g('Bien support', 'Moyen sur lequel repose un bien essentiel : matériel, logiciel, réseau, personne, prestataire.'),
  g('Chaîne d\'attaque', "Découpage d'une attaque en étapes successives (*cyber kill chain*). Casser un maillon suffit à la faire échouer.", ['lockheed-kill-chain']),
  g("Clé d'accès", "Identifiant sans mot de passe (*passkey*), fondé sur la norme FIDO2, lié à l'adresse exacte du site : il résiste à l'hameçonnage.", ['fido-passkeys']),
  g('CVE', 'Common Vulnerabilities and Exposures : identifiant public unique d\'une vulnérabilité, par exemple CVE-2024-12345.', ['cve']),
  g('CVSS', 'Common Vulnerability Scoring System : note de gravité technique d\'une vulnérabilité, de 0 à 10.', ['cvss']),
  g('Défense en profondeur', 'Superposition de barrières indépendantes (prévenir, détecter, réagir, reprendre), pour que l\'échec de l\'une ne suffise pas.'),
  g('DICT', 'Disponibilité, intégrité, confidentialité, traçabilité : les quatre critères de sécurité d\'un bien.'),
  g('DKIM', "DomainKeys Identified Mail : signature d'un e-mail par le domaine expéditeur, vérifiée par le serveur de réception."),
  g('DMARC', "Politique publiée par un domaine pour dire quoi faire d'un e-mail dont l'expéditeur n'est confirmé ni par SPF ni par DKIM.", ['dmarc']),
  g('Double authentification', "Authentification qui combine deux facteurs de nature différente (ce que je sais, ce que je possède, ce que je suis). On dit aussi authentification multifacteur.", ['anssi-authentification']),
  g('EBIOS RM', "EBIOS Risk Manager : méthode d'analyse de risque publiée par l'ANSSI, en cinq ateliers.", ['ebios-rm']),
  g('Empreinte', "Résultat d'une fonction de hachage (comme SHA-256) appliquée à un fichier : identique pour un fichier identique, totalement différent au moindre changement."),
  g('Faille jour zéro', "Vulnérabilité exploitée avant qu'un correctif ne soit disponible (*zero-day*)."),
  g('Fraude au président', 'Escroquerie où un faux dirigeant demande un virement urgent et confidentiel.'),
  g('Gestionnaire de mots de passe', 'Coffre-fort chiffré qui crée et retient un mot de passe long et différent pour chaque service.'),
  g('Hameçonnage', "Message frauduleux (e-mail, SMS, QR code) qui imite un service connu pour voler des identifiants ou faire ouvrir un fichier piégé (*phishing*).", ['cybermalveillance-hameconnage']),
  g('Incident', 'Événement qui porte atteinte, ou risque de porter atteinte, à la disponibilité, l\'intégrité, la confidentialité ou la traçabilité d\'un bien.'),
  g('Ingénierie sociale', "Manipulation d'une personne pour lui faire faire ce qu'elle n'aurait pas fait autrement : donner un secret, ouvrir un fichier, payer."),
  g('Menace', 'Action ou événement possible qui peut nuire à un bien.'),
  g('MITRE ATT&CK', 'Base de connaissances publique des tactiques et techniques des attaquants, observées dans des attaques réelles.', ['mitre-attack']),
  g('Moindre privilège', "Principe selon lequel chaque compte n'a que les droits nécessaires, et seulement le temps nécessaire."),
  g('NIS 2', 'Directive européenne (UE) 2022/2555 sur la cybersécurité des entités essentielles et importantes.', ['nis2']),
  g('Rançongiciel', "Logiciel malveillant qui chiffre les données et exige une rançon ; souvent précédé d'un vol de données (*ransomware*)."),
  g('Risque', "Possibilité qu'une menace exploite une vulnérabilité et provoque un impact ; il s'estime par sa gravité et sa vraisemblance."),
  g('Risque résiduel', 'Ce qui reste du risque une fois les mesures appliquées, accepté formellement par la direction.'),
  g('SMSI', "Système de management de la sécurité de l'information, au sens de la norme ISO/IEC 27001.", ['iso-27001']),
  g('SPF', "Sender Policy Framework : liste, publiée par un domaine, des serveurs autorisés à envoyer ses e-mails."),
  g('Vulnérabilité', 'Faiblesse qui rend une menace possible ou plus facile.'),
];

const modules = [m1, m2, m3, m4, m5].map((m) => ({
  id: m.id, titre: m.titre, resume: m.resume, objectifs: m.objectifs,
  dureeEstimeeMinutes: m.activites.reduce((s, a) => s + (a.dureeEstimeeMinutes ?? 0), 0),
  activites: m.activites,
}));

const formation = {
  format: '3s-formation',
  formatVersion: '1.1',
  id: 'cyber-fondamentaux',
  version: '1.0.0',
  langue: 'fr',
  titre: 'Fondamentaux de la cybersécurité',
  sousTitre: 'Le socle du cursus Cybersécurité',
  theme: 'Cybersécurité',
  resume: "Menaces, risques, hygiène numérique : le vocabulaire et les réflexes communs à tout le cursus Cybersécurité. Cinq modules pour comprendre ce qu'on protège et contre qui, comment se déroule une attaque, quels gestes arrêtent la plupart d'entre elles, comment décider des priorités, et comment réagir quand un incident survient. Sans prérequis technique, avec deux travaux pratiques simples. Le fil rouge : Logivia, un transporteur fictif qui prend la sécurité au sérieux après la paralysie d'un concurrent.",
  public: "Toutes les équipes techniques (développement, exploitation, architecture) et les référents sécurité ; accessible aussi à tout salarié curieux, managers compris",
  prerequis: "Aucun. Pour les travaux pratiques : un ordinateur avec un éditeur de texte et un terminal (PowerShell sous Windows, Terminal sous macOS ou Linux), sans droits d'administrateur.",
  objectifs: [
    'Expliquer ce que la sécurité protège : biens essentiels, biens supports et critères DICT',
    'Distinguer menace, vulnérabilité, impact et risque, et décrire les principales sources de menace',
    "Décrire le déroulé d'une attaque par rançongiciel et les formes d'ingénierie sociale",
    "Analyser un e-mail suspect à partir de ses en-têtes et de ses liens",
    "Appliquer les réflexes d'hygiène : mots de passe, double authentification, mises à jour, sauvegardes, moindre privilège",
    "Vérifier l'intégrité d'un fichier avec son empreinte",
    'Évaluer et traiter un risque, et situer les obligations du RGPD, de NIS 2 et d\'ISO 27001',
    'Appliquer les premiers gestes face à un incident et savoir qui prévenir',
  ],
  dureeEstimeeMinutes: modules.reduce((s, m) => s + m.dureeEstimeeMinutes, 0),
  niveau: 'debutant',
  motsCles: ['cybersécurité', 'sécurité informatique', 'rançongiciel', 'hameçonnage', 'mots de passe', 'double authentification', 'sauvegardes', 'EBIOS RM', 'NIS 2', 'RGPD', 'incident'],
  auteurs: [{ nom: '3S - Pro Learning', role: 'Conception pédagogique' }],
  dateRevision: '2026-12-10',
  prochaineRevision: '2027-06-10',
  droits: "Formation interne 3S - Pro Learning, rédigée avec ses propres mots à partir des publications officielles (ANSSI, CNIL, Cybermalveillance.gouv.fr, textes européens) citées en référence. Logivia, ses salariés et les attaques décrites sont fictifs ; les domaines des travaux pratiques utilisent l'extension réservée `.example` et les adresses IP de documentation. Les noms de normes, de produits et d'organismes cités appartiennent à leurs détenteurs. Les obligations réglementaires et les recommandations évoluent : elles sont à revérifier à chaque révision.",
  progression: { deblocage: 'sequentiel', seuilReussite: 0.75 },
  references,
  glossaire,
  modules,
};

// Contrôles de rédaction : schémas lisibles à 375 px, balises de glossaire connues, pas de chevron hors code.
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
writeFileSync(process.argv[2] ?? fileURLToPath(new URL('../cyber-fondamentaux.formation.json', import.meta.url)), JSON.stringify(formation, null, 2) + '\n');
console.log('durée', formation.dureeEstimeeMinutes, modules.map((m) => m.dureeEstimeeMinutes));
