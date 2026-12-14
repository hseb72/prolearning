// Construit fixtures/formations/cyber-incidents.formation.json à partir des modules m1 à m5.
// Usage : node fixtures/formations/cyber-incidents/build.mjs [fichier de sortie]
// Puis : npm run valider -- fixtures/formations/cyber-incidents.formation.json
import { writeFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import m1 from './m1.mjs';
import m2 from './m2.mjs';
import m3 from './m3.mjs';
import m4 from './m4.mjs';
import m5 from './m5.mjs';

const ref = (id, titre, source, url, type, acces, langue, note) => ({ id, titre, source, ...(url ? { url } : {}), type, acces, langue, note, consulteLe: '2026-12-12' });
const references = [
  ref('nist-800-61', 'SP 800-61 Rev. 3 : Incident Response Recommendations and Considerations for Cybersecurity Risk Management', 'NIST', 'https://csrc.nist.gov/pubs/sp/800/61/r3/final', 'norme', 'libre', 'en', 'La réponse aux incidents, rattachée aux fonctions du Cybersecurity Framework 2.0.'),
  ref('anssi-crise', "Crise d'origine cyber, les clés d'une gestion opérationnelle et stratégique", 'ANSSI', 'https://cyber.gouv.fr/publications/crise-dorigine-cyber-les-cles-dune-gestion-operationnelle-et-strategique', 'officiel', 'libre', 'fr', 'Organisation, cellules de crise, rythme, communication et sortie de crise.'),
  ref('anssi-rancongiciel', 'Attaques par rançongiciels, tous concernés : comment les anticiper et réagir en cas d\'incident ?', 'ANSSI', 'https://cyber.gouv.fr/publications/attaques-par-rancongiciels-tous-concernes', 'officiel', 'libre', 'fr', 'Prévention, premiers gestes, rançon, sauvegardes et reconstruction.'),
  ref('anssi-exercice', 'Organiser un exercice de gestion de crise cyber', 'ANSSI', 'https://cyber.gouv.fr/publications/organiser-un-exercice-de-gestion-de-crise-cyber', 'officiel', 'libre', 'fr', 'Objectifs, scénario, stimuli, animation et retour d\'expérience d\'un exercice.'),
  ref('anssi-pris', 'Prestataires de réponse aux incidents de sécurité (PRIS)', 'ANSSI', 'https://cyber.gouv.fr/prestataires-de-reponse-aux-incidents-de-securite-pris', 'officiel', 'libre', 'fr', 'Le référentiel et la liste des prestataires de réponse aux incidents qualifiés.'),
  ref('cybermalveillance', 'Cybermalveillance.gouv.fr', 'GIP ACYMA', 'https://www.cybermalveillance.gouv.fr/', 'officiel', 'libre', 'fr', "Dispositif national d'assistance aux victimes : diagnostic, orientation vers des prestataires, aide à la plainte."),
  ref('cnil-violations', 'Notifier une violation de données personnelles', 'CNIL', 'https://www.cnil.fr/fr/notifier-une-violation-de-donnees-personnelles', 'officiel', 'libre', 'fr', 'Quand et comment notifier, information des personnes, formulaire en ligne.'),
  ref('nis2', 'Directive (UE) 2022/2555 (NIS 2)', 'Union européenne (EUR-Lex)', 'https://eur-lex.europa.eu/legal-content/FR/TXT/?uri=CELEX:32022L2555', 'officiel', 'libre', 'fr', 'Texte officiel ; article 23 pour la notification des incidents importants.'),
  ref('code-assurances', 'Code des assurances, article L12-10-1', 'Légifrance', 'https://www.legifrance.gouv.fr/codes/texte_lc/LEGITEXT000006073984', 'officiel', 'libre', 'fr', "Plainte sous 72 heures, condition de l'indemnisation des pertes liées à une cyberattaque."),
  ref('rfc3227', 'RFC 3227 : Guidelines for Evidence Collection and Archiving', 'IETF', 'https://www.rfc-editor.org/rfc/rfc3227', 'norme', 'libre', 'en', "L'ordre de volatilité et les principes de collecte des preuves."),
  ref('ms-krbtgt', 'AD Forest Recovery : resetting the krbtgt password', 'Microsoft', 'https://learn.microsoft.com/en-us/windows-server/identity/ad-ds/manage/forest-recovery-guide/ad-forest-recovery-reset-the-krbtgt-password', 'officiel', 'libre', 'en', 'Pourquoi et comment réinitialiser deux fois le mot de passe du compte krbtgt.'),
  ref('mitre-attack', 'MITRE ATT&CK', 'MITRE', 'https://attack.mitre.org/', 'officiel', 'libre', 'en', 'Tactiques et techniques des attaquants, dont la persistance, pour orienter l\'enquête.'),
];

const g = (terme, definition, refs) => ({ terme, definition, ...(refs ? { references: refs } : {}) });
const glossaire = [
  g('Cellule de crise', "Groupe réuni pour mener une crise : décisionnel (direction, métiers, juridique, communication) et opérationnel (équipes techniques, prestataires).", ['anssi-crise']),
  g('Chaîne de conservation des preuves', "Registre qui retrace, pour chaque preuve, son empreinte, qui l'a collectée, quand, comment, où elle est rangée et chaque passage de main en main."),
  g('Confinement', "Ensemble des mesures qui empêchent une attaque de s'étendre et l'attaquant d'agir, sans détruire les traces.", ['nist-800-61']),
  g('Crise cyber', "Incident dont les effets dépassent le fonctionnement normal de l'organisation et engagent sa direction.", ['anssi-crise']),
  g('DMIA', "Durée maximale d'interruption admissible : le temps au-delà duquel l'arrêt d'une activité devient inacceptable."),
  g('Éradication', "Retrait de l'attaquant, de ses accès et de ses outils, et correction de ce qui l'a laissé entrer.", ['nist-800-61']),
  g('Exercice sur table', 'Exercice où un scénario de crise est déroulé autour d\'une table ; les participants disent ce qu\'ils feraient.', ['anssi-exercice']),
  g('Incident de sécurité', "Événement qui porte atteinte, ou menace de porter atteinte, à la disponibilité, à l'intégrité ou à la confidentialité du système d'information ou des données.", ['nist-800-61']),
  g('Main courante', 'Journal horodaté des faits, décisions et actions d\'un incident ou d\'une crise, tenu dès la première minute.', ['anssi-crise']),
  g('Moyens hors bande', "Moyens de communication et de travail qui ne dépendent pas du système d'information attaqué."),
  g('Ordre de volatilité', 'Ordre de collecte des traces, de la plus fragile (la mémoire vive) à la plus durable (les archives).', ['rfc3227']),
  g('Patient zéro', "La première machine compromise lors d'une attaque."),
  g("Plan de continuité d'activité", "Organisation prévue à l'avance pour faire fonctionner les activités essentielles malgré l'indisponibilité de tout ou partie du système d'information."),
  g('PRIS', "Prestataire de réponse aux incidents de sécurité, qualifié par l'ANSSI.", ['anssi-pris']),
  g('Rançongiciel', 'Logiciel malveillant qui chiffre les données et réclame une rançon ; souvent précédé d\'un vol de données (double extorsion).', ['anssi-rancongiciel']),
  g("Retour d'expérience", "Analyse menée après un incident, sans chercher de coupable, pour comprendre ce qui s'est passé et décider des améliorations."),
];

const modules = [m1, m2, m3, m4, m5].map((m) => ({
  id: m.id, titre: m.titre, resume: m.resume, objectifs: m.objectifs,
  dureeEstimeeMinutes: m.activites.reduce((s, a) => s + (a.dureeEstimeeMinutes ?? 0), 0),
  activites: m.activites,
}));

const formation = {
  format: '3s-formation',
  formatVersion: '1.1',
  id: 'cyber-incidents',
  version: '1.0.0',
  langue: 'fr',
  titre: 'Réponse aux incidents et gestion de crise',
  sousTitre: 'Cursus Cybersécurité, étape 4',
  theme: 'Cybersécurité',
  resume: "Qualifier, contenir, éradiquer, communiquer : la conduite d'un incident, jusqu'au retour d'expérience. Cinq modules pour se préparer à la réponse, qualifier et confiner un incident, enquêter et éradiquer l'attaquant, gérer la crise avec la direction et tenir les obligations de notification, puis rétablir l'activité, apprendre et s'exercer. Trois travaux pratiques : qualifier et confiner la première heure d'un rançongiciel, préparer le jour de l'éradication, tenir les délais et informer les personnes concernées. Le fil rouge : Logivia, le transporteur fictif du cursus, frappé par un rançongiciel une nuit de janvier.",
  public: "Équipes d'exploitation et de sécurité, référents sécurité, membres de la direction, juristes, responsables de la communication et des ressources humaines appelés à siéger dans une cellule de crise",
  prerequis: "La formation « Détection et supervision » est conseillée : la formation suppose de savoir ce que sont un SIEM, un EDR et une alerte, et de lire une chronologie. Pour les travaux pratiques : un éditeur de texte.",
  objectifs: [
    "Préparer l'organisation, les outils et les appuis extérieurs avant un incident",
    'Qualifier un incident et le confiner sans détruire les preuves',
    "Collecter les preuves, comprendre l'attaque et planifier une éradication complète",
    'Piloter une crise avec la direction et communiquer',
    'Tenir les obligations de notification et de plainte et leurs délais',
    "Rétablir l'activité, mener un retour d'expérience et organiser des exercices",
  ],
  dureeEstimeeMinutes: modules.reduce((s, m) => s + m.dureeEstimeeMinutes, 0),
  niveau: 'intermediaire',
  motsCles: ['cybersécurité', 'réponse aux incidents', 'gestion de crise', 'rançongiciel', 'confinement', 'éradication', 'preuves', 'krbtgt', 'cellule de crise', 'communication de crise', 'CNIL', 'NIS 2', 'plainte', "retour d'expérience", 'exercice de crise'],
  auteurs: [{ nom: '3S - Pro Learning', role: 'Conception pédagogique' }],
  dateRevision: '2026-12-12',
  prochaineRevision: '2027-06-12',
  droits: "Formation interne 3S - Pro Learning, rédigée avec ses propres mots à partir des publications officielles (ANSSI, CNIL, NIST, IETF, Microsoft, textes européens et français) citées en référence. Logivia, ses salariés, ses clients, ses journaux et la crise décrite sont fictifs ; les adresses utilisées sont celles réservées à la documentation, et le numéro de téléphone est fictif. Les noms de produits et d'organismes cités appartiennent à leurs détenteurs.",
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
writeFileSync(process.argv[2] ?? fileURLToPath(new URL('../cyber-incidents.formation.json', import.meta.url)), JSON.stringify(formation, null, 2) + '\n');
console.log('durée', formation.dureeEstimeeMinutes, modules.map((m) => m.dureeEstimeeMinutes));
