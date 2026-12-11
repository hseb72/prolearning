// Construit fixtures/formations/cyber-gouvernance.formation.json à partir des modules m1 à m5.
// Usage : node fixtures/formations/cyber-gouvernance/build.mjs [fichier de sortie]
// Puis : npm run valider -- fixtures/formations/cyber-gouvernance.formation.json
import { writeFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import m1 from './m1.mjs';
import m2 from './m2.mjs';
import m3 from './m3.mjs';
import m4 from './m4.mjs';
import m5 from './m5.mjs';

const ref = (id, titre, source, url, type, acces, langue, note) => ({ id, titre, source, ...(url ? { url } : {}), type, acces, langue, note, consulteLe: '2026-12-11' });
const references = [
  ref('ebios-rm', 'La méthode EBIOS Risk Manager', 'ANSSI', 'https://cyber.gouv.fr/la-methode-ebios-risk-manager', 'officiel', 'libre', 'fr', "Guide de la méthode d'analyse de risque, ses cinq ateliers, ses fiches pratiques et un cas d'étude."),
  ref('anssi-hygiene', "Guide d'hygiène informatique", 'ANSSI', 'https://cyber.gouv.fr/publications/guide-dhygiene-informatique', 'officiel', 'libre', 'fr', 'Les 42 mesures de base : un socle de sécurité reconnu, utile pour vérifier le socle d\'une analyse de risque.'),
  ref('iso-27001', "ISO/IEC 27001:2022 - Systèmes de management de la sécurité de l'information", 'ISO', 'https://www.iso.org/fr/standard/27001', 'norme', 'payant', 'fr', 'Page de présentation de la norme ; le texte complet est payant.'),
  ref('iso-27002', "ISO/IEC 27002:2022 - Mesures de sécurité de l'information", 'ISO', 'https://www.iso.org/fr/standard/75652.html', 'norme', 'payant', 'fr', "Page de présentation du guide qui détaille chacune des 93 mesures ; le texte complet est payant."),
  ref('nis2', 'Directive (UE) 2022/2555 (NIS 2)', 'Union européenne (EUR-Lex)', 'https://eur-lex.europa.eu/legal-content/FR/TXT/?uri=CELEX:32022L2555', 'officiel', 'libre', 'fr', 'Texte officiel ; article 20 pour la gouvernance, article 21 pour les mesures, article 23 pour la notification des incidents.'),
  ref('monespacenis2', 'MonEspaceNIS2', 'ANSSI', 'https://monespacenis2.cyber.gouv.fr/', 'officiel', 'libre', 'fr', "Le service de l'ANSSI pour savoir si une organisation est concernée par NIS 2, suivre la transposition et s'enregistrer."),
  ref('rgpd', 'Règlement (UE) 2016/679 (RGPD)', 'Union européenne (EUR-Lex)', 'https://eur-lex.europa.eu/legal-content/FR/TXT/?uri=CELEX:32016R0679', 'officiel', 'libre', 'fr', 'Texte officiel ; articles 25, 28, 30, 32 à 35 et 83 cités dans la formation.'),
  ref('cnil-violation', 'Notifier une violation de données personnelles', 'CNIL', 'https://www.cnil.fr/fr/notifier-une-violation-de-donnees-personnelles', 'officiel', 'libre', 'fr', 'Quand et comment notifier, avec le formulaire en ligne.'),
  ref('cnil-aipd', "L'analyse d'impact relative à la protection des données (AIPD)", 'CNIL', 'https://www.cnil.fr/fr/RGPD-analyse-impact-protection-des-donnees-aipd', 'officiel', 'libre', 'fr', "Quand une AIPD est obligatoire, la méthode, et l'outil gratuit de la CNIL."),
  ref('cnil-securite', 'Guide de la sécurité des données personnelles', 'CNIL', 'https://www.cnil.fr/fr/principes-cles/guide-de-la-securite-des-donnees-personnelles', 'officiel', 'libre', 'fr', 'Les précautions élémentaires de sécurité attendues par la CNIL, fiche par fiche.'),
  ref('anssi-homologation', "L'homologation de sécurité en neuf étapes simples", 'ANSSI', 'https://cyber.gouv.fr/publications/lhomologation-de-securite-en-neuf-etapes-simples', 'officiel', 'libre', 'fr', "La démarche d'homologation, de l'autorité au dossier."),
  ref('monservicesecurise', 'MonServiceSécurisé', 'ANSSI', 'https://monservicesecurise.cyber.gouv.fr/', 'officiel', 'libre', 'fr', 'Service en ligne gratuit pour sécuriser et homologuer un service numérique.'),
];

const g = (terme, definition, refs) => ({ terme, definition, ...(refs ? { references: refs } : {}) });
const glossaire = [
  g("Analyse d'impact", "Analyse des risques d'un traitement pour les droits et libertés des personnes (AIPD), obligatoire au titre du RGPD pour un traitement à risque élevé.", ['cnil-aipd']),
  g("Déclaration d'applicabilité", "Document central d'un SMSI : pour chacune des 93 mesures de l'annexe A d'ISO 27001, applicable ou non, la justification et l'état de mise en œuvre.", ['iso-27001']),
  g('Dérogation', "Exception écrite à une règle de sécurité, accordée par le propriétaire du risque, avec des mesures compensatoires et une date de fin."),
  g('EBIOS RM', "EBIOS Risk Manager : méthode française d'analyse de risque publiée par l'ANSSI, en cinq ateliers.", ['ebios-rm']),
  g('Entité essentielle', "Au sens de NIS 2, entité des secteurs les plus critiques, en général de grande taille, soumise à un contrôle a priori.", ['nis2']),
  g('Entité importante', "Au sens de NIS 2, entité moyenne ou grande d'un secteur visé qui n'est pas essentielle ; mêmes obligations, contrôle a posteriori.", ['nis2']),
  g('Événement redouté', "Atteinte à une valeur métier que l'on redoute (indisponibilité, vol, falsification), notée par sa gravité, sans dire comment elle arrive."),
  g('Homologation de sécurité', "Décision d'une autorité désignée d'accepter les risques résiduels d'un système avant sa mise en service, au vu d'un dossier.", ['anssi-homologation']),
  g('Indicateur de sécurité', "Mesure suivie dans le temps, avec une définition, une source, une fréquence, un responsable et une cible, qui aide à décider : couverture, efficacité ou risque."),
  g('NIS 2', "Directive européenne (UE) 2022/2555 sur la cybersécurité des entités essentielles et importantes : mesures de gestion des risques, responsabilité de la direction, notification des incidents.", ['nis2']),
  g('Non-conformité', "Exigence non remplie, constatée en audit : majeure si elle n'est pas remplie du tout ou remet en cause le système, mineure si elle l'est en partie."),
  g('Partie prenante', "Dans EBIOS RM, tiers de l'écosystème (fournisseur, partenaire, client) qui interagit avec le système et peut servir de chemin d'attaque."),
  g('Propriétaire du risque', "Personne qui répond d'un risque, décide de son traitement et peut l'accepter dans la limite de sa délégation ; en général le responsable métier concerné."),
  g('PSSI', "Politique de sécurité des systèmes d'information : document court, approuvé par la direction, qui fixe les enjeux, l'organisation et les grands principes de sécurité."),
  g('Registre des risques', "Liste tenue à jour des risques de l'entreprise, chacun avec son propriétaire, son niveau, sa décision de traitement et le suivi de ses mesures."),
  g('Revue de direction', "Réunion au moins annuelle où la direction examine les résultats du système de management de la sécurité et décide des objectifs, des ressources et des changements.", ['iso-27001']),
  g('Risque résiduel', 'Risque qui subsiste après les mesures de traitement, et que la direction accepte formellement.'),
  g('SMSI', "Système de management de la sécurité de l'information : démarche organisée pour décider, agir, vérifier et s'améliorer, objet de la norme ISO/IEC 27001.", ['iso-27001']),
  g('Source de risque', "Dans EBIOS RM, personne ou groupe qui pourrait porter atteinte aux valeurs métier, associé à un objectif visé (rançon, fraude, vol de données…)."),
  g('Sous-traitant', "Au sens du RGPD, organisme qui traite des données personnelles pour le compte du responsable de traitement, sous contrat (article 28).", ['rgpd']),
  g('Violation de données personnelles', "Atteinte à la sécurité qui entraîne la destruction, la perte, l'altération, la divulgation ou l'accès non autorisé à des données personnelles.", ['rgpd', 'cnil-violation']),
];

const modules = [m1, m2, m3, m4, m5].map((m) => ({
  id: m.id, titre: m.titre, resume: m.resume, objectifs: m.objectifs,
  dureeEstimeeMinutes: m.activites.reduce((s, a) => s + (a.dureeEstimeeMinutes ?? 0), 0),
  activites: m.activites,
}));

const formation = {
  format: '3s-formation',
  formatVersion: '1.1',
  id: 'cyber-gouvernance',
  version: '1.0.0',
  langue: 'fr',
  titre: 'Gouvernance, risques et conformité',
  sousTitre: 'Cursus Cybersécurité, étape 2',
  theme: 'Cybersécurité',
  resume: "ISO 27001, NIS 2, RGPD et analyse de risque EBIOS RM : le cadre dans lequel s'inscrit la sécurité. Cinq modules pour répartir les rôles et écrire une politique qui s'applique, mener une analyse de risque avec EBIOS Risk Manager, comprendre ce que demande un système de management certifiable ISO 27001, situer les obligations de NIS 2 et du RGPD et maîtriser ses fournisseurs, puis mesurer ce qui compte et faire décider la direction. Trois travaux pratiques sans installation : remettre en ordre un registre des risques, relire une déclaration d'applicabilité et classer les constats d'un audit, qualifier un incident et calculer ses délais de notification. Le fil rouge : Logivia, le transporteur fictif du cursus, qui veut savoir si elle est mieux protégée et en règle.",
  public: "Référents sécurité, responsables d'applications et de projets, managers, équipes techniques (développement, exploitation, architecture) qui veulent comprendre pourquoi et pour qui elles appliquent des mesures de sécurité",
  prerequis: "La formation « Fondamentaux de la cybersécurité » est conseillée (risque, gravité, vraisemblance, panorama du RGPD, de NIS 2 et d'ISO 27001). Aucune connaissance juridique ni technique particulière n'est exigée. Pour les travaux pratiques : un tableur ou un éditeur de texte.",
  objectifs: [
    "Répartir les rôles de la gouvernance de la sécurité et dire qui accepte un risque",
    "Écrire une politique de sécurité qui s'applique et gérer ses dérogations",
    "Mener une analyse de risque avec EBIOS Risk Manager et tenir un registre des risques",
    "Expliquer ce que demande ISO 27001, relire une déclaration d'applicabilité et classer des constats d'audit",
    "Situer les obligations de NIS 2 et du RGPD, et qualifier un incident avec ses délais de notification",
    "Maîtriser la sécurité des fournisseurs et choisir des indicateurs utiles à la direction",
  ],
  dureeEstimeeMinutes: modules.reduce((s, m) => s + m.dureeEstimeeMinutes, 0),
  niveau: 'intermediaire',
  motsCles: ['cybersécurité', 'gouvernance', 'GRC', 'analyse de risque', 'EBIOS RM', 'ISO 27001', 'SMSI', 'NIS 2', 'RGPD', 'PSSI', 'audit', 'homologation', 'fournisseurs', 'indicateurs'],
  auteurs: [{ nom: '3S - Pro Learning', role: 'Conception pédagogique' }],
  dateRevision: '2026-12-11',
  prochaineRevision: '2027-06-11',
  droits: "Formation interne 3S - Pro Learning, rédigée avec ses propres mots à partir des publications officielles (ANSSI, CNIL, Union européenne, ISO) citées en référence ; elle ne remplace ni le texte des normes ni un conseil juridique. Logivia, ses salariés, ses documents, ses risques et les incidents décrits sont fictifs. Les noms de normes, de méthodes et d'organismes cités appartiennent à leurs détenteurs.",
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
writeFileSync(process.argv[2] ?? fileURLToPath(new URL('../cyber-gouvernance.formation.json', import.meta.url)), JSON.stringify(formation, null, 2) + '\n');
console.log('durée', formation.dureeEstimeeMinutes, modules.map((m) => m.dureeEstimeeMinutes));
