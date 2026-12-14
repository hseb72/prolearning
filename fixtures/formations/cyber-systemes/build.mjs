// Construit fixtures/formations/cyber-systemes.formation.json à partir des modules m1 à m5.
// Usage : node fixtures/formations/cyber-systemes/build.mjs [fichier de sortie]
// Puis : npm run valider -- fixtures/formations/cyber-systemes.formation.json
import { writeFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import m1 from './m1.mjs';
import m2 from './m2.mjs';
import m3 from './m3.mjs';
import m4 from './m4.mjs';
import m5 from './m5.mjs';

const ref = (id, titre, source, url, type, acces, langue, note) => ({ id, titre, source, ...(url ? { url } : {}), type, acces, langue, note, consulteLe: '2026-12-11' });
const references = [
  ref('anssi-linux', "Recommandations de sécurité relatives à un système GNU/Linux", 'ANSSI', 'https://cyber.gouv.fr/publications/recommandations-de-securite-relatives-un-systeme-gnulinux', 'officiel', 'libre', 'fr', 'Configuration et durcissement de Linux, mesure par mesure, en quatre niveaux.'),
  ref('anssi-ad', 'Recommandations de sécurité relatives à Active Directory', 'ANSSI', 'https://cyber.gouv.fr/publications/recommandations-de-securite-relatives-active-directory', 'officiel', 'libre', 'fr', "Administration en tiers, comptes à privilèges, désactivation des protocoles anciens."),
  ref('anssi-hygiene', "Guide d'hygiène informatique", 'ANSSI', 'https://cyber.gouv.fr/publications/guide-dhygiene-informatique', 'officiel', 'libre', 'fr', 'Les 42 mesures de base, dont l\'inventaire, les mises à jour et l\'administration.'),
  ref('cis-benchmarks', 'CIS Benchmarks', 'Center for Internet Security', 'https://www.cisecurity.org/cis-benchmarks', 'officiel', 'inscription', 'en', 'Guides de configuration par système et par logiciel ; PDF gratuits après inscription.'),
  ref('ms-baselines', 'Bases de référence de sécurité Windows', 'Microsoft', 'https://learn.microsoft.com/fr-fr/windows/security/operating-system-security/device-management/windows-security-configuration-framework/windows-security-baselines', 'officiel', 'libre', 'fr', 'Les bases de sécurité de Microsoft et le Security Compliance Toolkit.'),
  ref('ms-lifecycle', 'Cycle de vie des produits Microsoft', 'Microsoft', 'https://learn.microsoft.com/fr-fr/lifecycle/', 'officiel', 'libre', 'fr', 'Dates de fin de support de Windows, Windows Server et des autres produits.'),
  ref('ms-laps', "Vue d'ensemble de Windows LAPS", 'Microsoft', 'https://learn.microsoft.com/fr-fr/windows-server/identity/laps/laps-overview', 'officiel', 'libre', 'fr', "Gestion des mots de passe d'administrateur local, intégrée à Windows."),
  ref('gtfobins', 'GTFOBins', 'Projet GTFOBins', 'https://gtfobins.github.io/', 'article', 'libre', 'en', 'Recensement communautaire des commandes Unix qui permettent de sortir de restrictions, dont sudo.'),
  ref('anssi-openssh', "Recommandations pour un usage sécurisé d'OpenSSH", 'ANSSI', 'https://cyber.gouv.fr/publications/usage-securise-dopenssh', 'officiel', 'libre', 'fr', 'Algorithmes, authentification par clé, configuration du client et du serveur.'),
  ref('sshd-config', 'sshd_config(5)', 'OpenBSD (projet OpenSSH)', 'https://man.openbsd.org/sshd_config', 'officiel', 'libre', 'en', 'Page de manuel de la configuration du serveur SSH : chaque directive et sa valeur par défaut.'),
  ref('anssi-cert-fr', 'CERT-FR : alertes, avis et menaces', 'ANSSI (CERT-FR)', 'https://www.cert.ssi.gouv.fr/', 'officiel', 'libre', 'fr', 'Avis sur les vulnérabilités et alertes en cas d\'exploitation active.'),
  ref('cisa-kev', 'Known Exploited Vulnerabilities Catalog', 'CISA', 'https://www.cisa.gov/known-exploited-vulnerabilities-catalog', 'officiel', 'libre', 'en', 'Liste des vulnérabilités dont l\'exploitation est avérée.'),
  ref('anssi-journalisation', "Recommandations de sécurité pour la mise en œuvre d'un système de journalisation", 'ANSSI', 'https://cyber.gouv.fr/publications/recommandations-de-securite-pour-la-mise-en-oeuvre-dun-systeme-de-journalisation', 'officiel', 'libre', 'fr', 'Collecte, horodatage, centralisation, protection et conservation des journaux.'),
  ref('ms-events', 'Annexe L : événements à surveiller', 'Microsoft', 'https://learn.microsoft.com/fr-fr/windows-server/identity/ad-ds/plan/appendix-l--events-to-monitor', 'officiel', 'libre', 'fr', "Liste des événements de sécurité Windows à surveiller, avec leur criticité."),
  ref('complianceascode', 'ComplianceAsCode', 'Projet ComplianceAsCode', 'https://github.com/ComplianceAsCode/content', 'officiel', 'libre', 'en', 'Profils de conformité (dont ANSSI BP-028 et CIS) pour OpenSCAP et Ansible.'),
];

const g = (terme, definition, refs) => ({ terme, definition, ...(refs ? { references: refs } : {}) });
const glossaire = [
  g('Collecteur de journaux', "Serveur qui reçoit au fil de l'eau les journaux des autres machines et les conserve hors de portée d'un attaquant.", ['anssi-journalisation']),
  g('Compte de service', "Compte utilisé par un logiciel, jamais par une personne ; il ne doit pas pouvoir ouvrir de session interactive."),
  g("Contrôle d'accès obligatoire", 'Mécanisme du système (SELinux, AppArmor) qui confine chaque programme à ce que sa politique autorise, même s\'il tourne en root.'),
  g('Dérive de configuration', "Écart qui se creuse, faute de contrôle, entre la configuration prévue d'un système et sa configuration réelle."),
  g('Durcissement', "Configuration d'un système pour qu'il ne fasse que ce qu'on attend de lui, avec le moins de droits possible, et qu'il laisse des traces."),
  g('Élévation de privilèges', "Passage d'un compte aux droits limités à des droits plus élevés (administrateur, root), de façon prévue (sudo) ou par une faille."),
  g('Fin de support', "Date après laquelle l'éditeur ne publie plus de correctifs de sécurité pour une version de son produit.", ['ms-lifecycle']),
  g('Image de référence', 'Système installé au minimum, durci et à jour, à partir duquel on crée chaque nouvelle machine.'),
  g('LAPS', "Local Administrator Password Solution : mécanisme de Windows qui donne à chaque machine un mot de passe d'administrateur local unique, aléatoire et changé régulièrement.", ['ms-laps']),
  g("Liste d'autorisation", "Mécanisme qui n'autorise à s'exécuter que les programmes explicitement approuvés (AppLocker, App Control for Business)."),
  g('Mesure compensatoire', "Mesure qui réduit un risque quand la mesure normale ne peut pas être appliquée (par exemple isoler un système qu'on ne peut pas mettre à jour)."),
  g('Modèle en tiers', "Organisation de l'administration en niveaux de confiance (annuaire, serveurs, postes), sans jamais administrer un niveau depuis un niveau moins sûr.", ['anssi-ad']),
  g('Moindre privilège', "Principe selon lequel chaque compte et chaque programme n'a que les droits nécessaires, et seulement le temps nécessaire."),
  g('Référentiel de durcissement', 'Liste publiée de réglages de sécurité pour un système ou un logiciel, classés par niveau (ANSSI, CIS Benchmarks, bases de sécurité Microsoft).', ['anssi-linux', 'cis-benchmarks', 'ms-baselines']),
  g('Setuid', "Droit d'un fichier exécutable Linux qui le fait s'exécuter avec les droits de son propriétaire, quel que soit l'utilisateur qui le lance."),
  g('Stratégie de groupe', "Ensemble de réglages Windows défini dans l'annuaire et appliqué automatiquement aux machines et aux comptes visés (GPO)."),
  g('sudo', "Commande Linux qui permet à un utilisateur autorisé de lancer une commande avec les droits d'un autre compte, le plus souvent root, et qui la journalise."),
  g("Surface d'attaque", "Ensemble de ce qu'un attaquant peut toucher sur un système : services à l'écoute, comptes, logiciels, droits, réglages."),
  g('UAC', "Contrôle de compte d'utilisateur : fait travailler un administrateur Windows avec des droits ordinaires et demande une confirmation pour élever."),
];

const modules = [m1, m2, m3, m4, m5].map((m) => ({
  id: m.id, titre: m.titre, resume: m.resume, objectifs: m.objectifs,
  dureeEstimeeMinutes: m.activites.reduce((s, a) => s + (a.dureeEstimeeMinutes ?? 0), 0),
  activites: m.activites,
}));

const formation = {
  format: '3s-formation',
  formatVersion: '1.1',
  id: 'cyber-systemes',
  version: '1.0.0',
  langue: 'fr',
  titre: 'Durcir les systèmes (Linux, Windows)',
  sousTitre: 'Cursus Cybersécurité, étape 2',
  theme: 'Cybersécurité',
  resume: "Réduire la surface d'attaque d'un poste ou d'un serveur : comptes, services, mises à jour, journaux. Cinq modules pour comprendre ce que veut dire durcir et sur quels référentiels s'appuyer, tenir les comptes et les droits au plus juste sous Linux et Windows, désactiver ce qui ne sert pas et durcir l'administration à distance, gérer les correctifs et journaliser ce qui compte, puis tenir le tout dans la durée. Quatre travaux pratiques sans installation : l'état des lieux de son poste, la revue des droits d'un serveur, la configuration d'un serveur SSH, la lecture des journaux de deux serveurs attaqués. Le fil rouge : Logivia, le transporteur fictif du cursus, qui durcit ses serveurs et ses postes.",
  public: 'Équipes techniques (développement, exploitation, architecture) et référents sécurité qui installent, administrent ou font administrer des postes et des serveurs',
  prerequis: "La formation « Fondamentaux de la cybersécurité » est conseillée ; « Réseaux et protocoles, vus par la sécurité » est utile pour le module 3. Savoir ouvrir un terminal suffit. Pour les travaux pratiques : un terminal (PowerShell sous Windows, Terminal sous macOS ou Linux), sans droits d'administrateur, et un éditeur de texte.",
  objectifs: [
    "Expliquer ce qu'est le durcissement, choisir un référentiel et documenter les écarts",
    'Vérifier sur un poste la version, les mises à jour, le pare-feu, le chiffrement et les droits',
    "Appliquer le moindre privilège aux comptes de personnes, d'administration et de service, sous Linux et Windows",
    "Relire des règles sudo et des droits de fichiers, et repérer les chemins d'élévation de privilèges",
    "Désactiver les services et protocoles inutiles, durcir SSH et RDP, limiter ce qui s'exécute",
    'Organiser la gestion des correctifs et la journalisation, et lire des journaux d\'authentification',
    'Tenir le durcissement dans la durée : configuration écrite, contrôle de conformité, mesures compensatoires',
  ],
  dureeEstimeeMinutes: modules.reduce((s, m) => s + m.dureeEstimeeMinutes, 0),
  niveau: 'intermediaire',
  motsCles: ['cybersécurité', 'durcissement', 'Linux', 'Windows', 'Active Directory', 'sudo', 'LAPS', 'SSH', 'correctifs', 'journalisation', 'conformité', 'Ansible'],
  auteurs: [{ nom: '3S - Pro Learning', role: 'Conception pédagogique' }],
  dateRevision: '2026-12-11',
  prochaineRevision: '2027-06-11',
  droits: "Formation interne 3S - Pro Learning, rédigée avec ses propres mots à partir des publications officielles (ANSSI, Microsoft, CIS, OpenSSH) citées en référence. Logivia, ses salariés, ses serveurs, ses journaux et les incidents décrits sont fictifs ; les exemples utilisent les plages d'adresses privées et de documentation. Les noms de systèmes, de produits et d'organismes cités appartiennent à leurs détenteurs.",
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
writeFileSync(process.argv[2] ?? fileURLToPath(new URL('../cyber-systemes.formation.json', import.meta.url)), JSON.stringify(formation, null, 2) + '\n');
console.log('durée', formation.dureeEstimeeMinutes, modules.map((m) => m.dureeEstimeeMinutes));
