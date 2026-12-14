// Construit fixtures/formations/cyber-detection.formation.json à partir des modules m1 à m5.
// Usage : node fixtures/formations/cyber-detection/build.mjs [fichier de sortie]
// Puis : npm run valider -- fixtures/formations/cyber-detection.formation.json
import { writeFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import m1 from './m1.mjs';
import m2 from './m2.mjs';
import m3 from './m3.mjs';
import m4 from './m4.mjs';
import m5 from './m5.mjs';

const ref = (id, titre, source, url, type, acces, langue, note) => ({ id, titre, source, ...(url ? { url } : {}), type, acces, langue, note, consulteLe: '2026-12-12' });
const references = [
  ref('anssi-journalisation', "Recommandations de sécurité pour la mise en œuvre d'un système de journalisation", 'ANSSI', 'https://cyber.gouv.fr/publications/recommandations-de-securite-pour-la-mise-en-oeuvre-dun-systeme-de-journalisation', 'officiel', 'libre', 'fr', 'Collecte, horodatage, centralisation, protection et conservation des journaux.'),
  ref('nist-csf', 'Cybersecurity Framework (CSF) 2.0', 'NIST', 'https://www.nist.gov/cyberframework', 'officiel', 'libre', 'en', 'Les six fonctions de la cybersécurité, dont détecter ; utile pour situer la détection dans l\'ensemble.'),
  ref('mitre-attack', 'MITRE ATT&CK', 'MITRE', 'https://attack.mitre.org/', 'officiel', 'libre', 'en', 'Base de connaissances des tactiques et techniques des attaquants, avec les sources de données qui permettent de les détecter.'),
  ref('pyramide-douleur', 'The Pyramid of Pain', 'David J. Bianco', 'https://detect-respond.blogspot.com/2013/03/the-pyramid-of-pain.html', 'article', 'libre', 'en', 'Pourquoi détecter les comportements gêne davantage un attaquant que bloquer ses adresses.'),
  ref('anssi-pdis', 'Prestataires de détection des incidents de sécurité (PDIS)', 'ANSSI', 'https://cyber.gouv.fr/prestataires-de-detection-des-incidents-de-securite-pdis', 'officiel', 'libre', 'fr', 'Le référentiel et la liste des prestataires de détection qualifiés.'),
  ref('ms-evenements', 'Events to Monitor', 'Microsoft', 'https://learn.microsoft.com/en-us/windows-server/identity/ad-ds/plan/appendix-l--events-to-monitor', 'officiel', 'libre', 'en', 'Les événements Windows et Active Directory à surveiller, avec leur numéro.'),
  ref('ocsf', 'Open Cybersecurity Schema Framework', 'Projet OCSF', 'https://ocsf.io/', 'officiel', 'libre', 'en', 'Un schéma ouvert pour normaliser les événements de sécurité de sources différentes.'),
  ref('nist-800-92', 'SP 800-92 : Guide to Computer Security Log Management', 'NIST', 'https://csrc.nist.gov/pubs/sp/800/92/final', 'norme', 'libre', 'en', 'La gestion des journaux de sécurité : collecte, stockage, analyse, conservation.'),
  ref('cnil-journalisation', 'Recommandation relative aux mesures de journalisation', 'CNIL', 'https://www.cnil.fr/fr/la-cnil-publie-une-recommandation-relative-aux-mesures-de-journalisation', 'officiel', 'libre', 'fr', 'Finalités, contenu, durée de conservation (six mois à un an) et protection des journaux.'),
  ref('sigma', 'Sigma : règles de détection génériques', 'SigmaHQ', 'https://github.com/SigmaHQ/sigma', 'officiel', 'libre', 'en', 'Le format Sigma, sa spécification et plusieurs milliers de règles publiques.'),
  ref('atomic-red-team', 'Atomic Red Team', 'Red Canary', 'https://github.com/redcanaryco/atomic-red-team', 'officiel', 'libre', 'en', 'Petits tests, un par technique d\'ATT&CK, pour vérifier qu\'une règle se déclenche.'),
  ref('misp', 'MISP : plateforme de partage du renseignement sur la menace', 'Projet MISP', 'https://www.misp-project.org/', 'officiel', 'libre', 'en', 'Plateforme libre de partage d\'indicateurs de compromission entre organisations.'),
  ref('cert-fr', 'CERT-FR', 'ANSSI', 'https://www.cert.ssi.gouv.fr/', 'officiel', 'libre', 'fr', 'Alertes, avis de sécurité et rapports publics sur les menaces.'),
];

const g = (terme, definition, refs) => ({ terme, definition, ...(refs ? { references: refs } : {}) });
const glossaire = [
  g("Cas d'usage de détection", "Description d'un scénario d'attaque à détecter : la technique visée, les sources de journaux, la règle, et la réponse attendue.", ['mitre-attack']),
  g('Chasse aux menaces', "Recherche active d'un attaquant déjà présent, à partir d'une hypothèse, sans attendre une alerte."),
  g('Corrélation', "Rapprochement d'événements de sources différentes qui, ensemble, révèlent une attaque.", ['sigma']),
  g('EDR', "Endpoint Detection and Response : agent installé sur les postes et serveurs qui enregistre leur activité, détecte les comportements suspects et permet d'isoler une machine."),
  g('Faux positif', 'Alerte déclenchée par une activité légitime. Le faux négatif, à l\'inverse, est une attaque qui ne déclenche rien.'),
  g('Indicateur de compromission', "Trace technique d'une attaque connue : adresse, domaine, empreinte de fichier. Facile à exploiter, il périme vite.", ['pyramide-douleur']),
  g('MITRE ATT&CK', "Base de connaissances publique des tactiques et techniques des attaquants, devenue le langage commun de la détection.", ['mitre-attack']),
  g('Normalisation', 'Traduction des événements de sources différentes dans un schéma commun, pour qu\'un même champ porte partout le même nom.', ['ocsf']),
  g('PDIS', "Prestataire de détection des incidents de sécurité, qualifié par l'ANSSI.", ['anssi-pdis']),
  g('Renseignement sur la menace', "Connaissance des attaquants (objectifs, méthodes, outils, indicateurs), stratégique, opérationnelle ou technique.", ['misp']),
  g('SIEM', 'Security Information and Event Management : outil qui centralise les journaux, les normalise, les conserve et y applique des règles de détection.', ['anssi-journalisation']),
  g('Sigma', 'Format ouvert de règles de détection en YAML, traduit vers le langage de chaque SIEM.', ['sigma']),
  g('SOC', "Security Operations Center : l'équipe, interne ou prestataire, qui surveille les alertes, les trie et déclenche la réponse."),
  g('Temps de présence', "Durée pendant laquelle un attaquant reste dans un système avant d'être détecté."),
  g('Triage', "Traitement d'une alerte : la qualifier, l'enrichir, décider s'il s'agit d'un faux positif ou d'une attaque, puis escalader ou clore."),
];

const modules = [m1, m2, m3, m4, m5].map((m) => ({
  id: m.id, titre: m.titre, resume: m.resume, objectifs: m.objectifs,
  dureeEstimeeMinutes: m.activites.reduce((s, a) => s + (a.dureeEstimeeMinutes ?? 0), 0),
  activites: m.activites,
}));

const formation = {
  format: '3s-formation',
  formatVersion: '1.1',
  id: 'cyber-detection',
  version: '1.0.0',
  langue: 'fr',
  titre: 'Détection et supervision',
  sousTitre: 'Cursus Cybersécurité, étape 3',
  theme: 'Cybersécurité',
  resume: "Journaux, SIEM et alertes : voir une attaque à temps, sans se noyer dans le bruit. Cinq modules pour organiser la détection autour de MITRE ATT&CK et choisir qui surveille, collecter et centraliser les bons journaux, écrire et tester des règles, trier les alertes et chasser les menaces, puis mesurer et améliorer la détection dans le respect des salariés. Trois travaux pratiques : reconstituer la chronologie d'une intrusion à partir de trois sources, remplacer une règle bruyante par des règles Sigma, trier une file d'alertes. Le fil rouge : Logivia, le transporteur fictif du cursus, qui découvre trop tard une intrusion par un compte de prestataire.",
  public: "Équipes d'exploitation et de sécurité, administrateurs systèmes et réseaux, référents sécurité, et toute personne appelée à lire des alertes ou à choisir un prestataire de détection",
  prerequis: "Les formations « Réseaux et protocoles, vus par la sécurité » et « Durcir les systèmes (Linux, Windows) » sont conseillées : la formation suppose de savoir lire un journal système et une adresse IP. Pour les travaux pratiques : un éditeur de texte ; `sigma-cli` est facultatif.",
  objectifs: [
    'Organiser la détection autour des techniques des attaquants (MITRE ATT&CK) et choisir qui surveille',
    'Choisir, collecter, horodater et centraliser les journaux utiles',
    "Reconstituer la chronologie d'une intrusion à partir de sources différentes",
    'Écrire, tester et documenter des règles de détection, notamment en Sigma',
    "Trier une file d'alertes, chasser les menaces et utiliser le renseignement",
    'Mesurer et améliorer la détection, dans le respect du RGPD et des salariés',
  ],
  dureeEstimeeMinutes: modules.reduce((s, m) => s + m.dureeEstimeeMinutes, 0),
  niveau: 'intermediaire',
  motsCles: ['cybersécurité', 'détection', 'supervision', 'journaux', 'SIEM', 'SOC', 'EDR', 'MITRE ATT&CK', 'Sigma', 'triage', 'chasse aux menaces', 'renseignement sur la menace', 'PDIS', 'RGPD'],
  auteurs: [{ nom: '3S - Pro Learning', role: 'Conception pédagogique' }],
  dateRevision: '2026-12-12',
  prochaineRevision: '2027-06-12',
  droits: "Formation interne 3S - Pro Learning, rédigée avec ses propres mots à partir des publications officielles (ANSSI, CNIL, NIST, MITRE, Microsoft) et des projets ouverts (Sigma, Atomic Red Team, MISP, OCSF) cités en référence. Logivia, ses salariés, ses journaux, ses alertes et les incidents décrits sont fictifs ; les adresses utilisées sont celles réservées à la documentation. Les noms de protocoles, de produits et d'organismes cités appartiennent à leurs détenteurs.",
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
writeFileSync(process.argv[2] ?? fileURLToPath(new URL('../cyber-detection.formation.json', import.meta.url)), JSON.stringify(formation, null, 2) + '\n');
console.log('durée', formation.dureeEstimeeMinutes, modules.map((m) => m.dureeEstimeeMinutes));
