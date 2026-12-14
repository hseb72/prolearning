// Construit fixtures/formations/cyber-cloud-conteneurs.formation.json à partir des modules m1 à m5.
// Usage : node fixtures/formations/cyber-cloud-conteneurs/build.mjs [fichier de sortie]
// Puis : npm run valider -- fixtures/formations/cyber-cloud-conteneurs.formation.json
import { writeFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import m1 from './m1.mjs';
import m2 from './m2.mjs';
import m3 from './m3.mjs';
import m4 from './m4.mjs';
import m5 from './m5.mjs';

const ref = (id, titre, source, url, type, acces, langue, note) => ({ id, titre, source, ...(url ? { url } : {}), type, acces, langue, note, consulteLe: '2026-12-12' });
const references = [
  ref('anssi-secnumcloud', 'SecNumCloud', 'ANSSI', 'https://cyber.gouv.fr/secnumcloud', 'officiel', 'libre', 'fr', 'La qualification des offres de cloud et son référentiel d\'exigences.'),
  ref('csa-ccm', 'Cloud Controls Matrix', 'Cloud Security Alliance', 'https://cloudsecurityalliance.org/research/cloud-controls-matrix', 'officiel', 'inscription', 'en', 'Mesures de sécurité du cloud et leur répartition entre fournisseur et client.'),
  ref('cis-benchmarks', 'CIS Benchmarks', 'Center for Internet Security', 'https://www.cisecurity.org/cis-benchmarks', 'officiel', 'inscription', 'en', 'Référentiels de configuration des comptes cloud, de Kubernetes et des systèmes.'),
  ref('anssi-docker', 'Recommandations de sécurité relatives au déploiement de conteneurs Docker', 'ANSSI', 'https://cyber.gouv.fr/publications/recommandations-de-securite-relatives-au-deploiement-de-conteneurs-docker', 'officiel', 'libre', 'fr', 'Isolation, privilèges, images et configuration des conteneurs.'),
  ref('nist-800-190', 'SP 800-190 : Application Container Security Guide', 'NIST', 'https://csrc.nist.gov/pubs/sp/800/190/final', 'officiel', 'libre', 'en', 'Les risques propres aux conteneurs, de l\'image à l\'hôte, et leurs parades.'),
  ref('trivy', 'Trivy', 'Aqua Security', 'https://trivy.dev/', 'officiel', 'libre', 'en', 'Outil libre d\'analyse des images, des dépendances, des secrets et des fichiers de configuration.'),
  ref('sigstore', 'Sigstore', 'Open Source Security Foundation', 'https://www.sigstore.dev/', 'officiel', 'libre', 'en', 'Signature et vérification des images et des artefacts, dont cosign.'),
  ref('slsa', 'SLSA : Supply-chain Levels for Software Artifacts', 'Open Source Security Foundation', 'https://slsa.dev/', 'norme', 'libre', 'en', 'Niveaux d\'exigence pour la provenance et l\'intégrité des artefacts logiciels.'),
  ref('nsa-kubernetes', 'Kubernetes Hardening Guide', 'NSA et CISA', 'https://media.defense.gov/2022/Aug/29/2003066362/-1/-1/0/CTR_KUBERNETES_HARDENING_GUIDANCE_1.2_20220829.PDF', 'officiel', 'libre', 'en', 'Guide de durcissement de Kubernetes : pods, réseau, authentification, journaux.'),
  ref('k8s-rbac', 'Role Based Access Control Good Practices', 'Projet Kubernetes', 'https://kubernetes.io/docs/concepts/security/rbac-good-practices/', 'officiel', 'libre', 'en', 'Bonnes pratiques RBAC et droits qui permettent une élévation de privilèges.'),
  ref('k8s-pss', 'Pod Security Standards', 'Projet Kubernetes', 'https://kubernetes.io/docs/concepts/security/pod-security-standards/', 'officiel', 'libre', 'en', 'Les normes privileged, baseline et restricted, contrôle par contrôle.'),
  ref('k8s-network-policies', 'Network Policies', 'Projet Kubernetes', 'https://kubernetes.io/docs/concepts/services-networking/network-policies/', 'officiel', 'libre', 'en', 'Le fonctionnement et la syntaxe des NetworkPolicy.'),
  ref('k8s-secrets', 'Good practices for Kubernetes Secrets', 'Projet Kubernetes', 'https://kubernetes.io/docs/concepts/security/secrets-good-practices/', 'officiel', 'libre', 'en', 'Chiffrement, droits et usage des Secrets dans un cluster.'),
  ref('falco', 'Falco', 'Cloud Native Computing Foundation', 'https://falco.org/', 'officiel', 'libre', 'en', 'Outil libre de détection à l\'exécution pour les conteneurs et Kubernetes.'),
  ref('kyverno', 'Kyverno', 'Cloud Native Computing Foundation', 'https://kyverno.io/', 'officiel', 'libre', 'en', 'Moteur de politiques pour Kubernetes : validation, mutation, vérification des images.'),
];

const g = (terme, definition, refs) => ({ terme, definition, ...(refs ? { references: refs } : {}) });
const glossaire = [
  g('Compte de service', 'Identité Kubernetes attribuée à un pod pour parler au serveur d\'API ; son jeton est monté dans le pod par défaut.', ['k8s-rbac']),
  g('Conteneur', "Processus isolé par le noyau (espaces de noms, groupes de contrôle, capacités) ; tous les conteneurs d'une machine partagent le même noyau.", ['nist-800-190']),
  g('CSPM', 'Cloud Security Posture Management : outil qui compare en continu la configuration des comptes cloud à un référentiel et signale les écarts.', ['cis-benchmarks']),
  g('Évasion de conteneur', "Sortie d'un conteneur vers l'hôte, par une faille du noyau ou des réglages trop permissifs (mode privilégié, dossiers de l'hôte montés).", ['anssi-docker']),
  g('GitOps', 'Méthode où un agent du cluster applique en continu les manifestes décrits dans un dépôt Git, qui devient la seule voie de modification.'),
  g('IAM', "Identity and Access Management : le service du fournisseur de cloud qui décide qui peut faire quelle action sur quelle ressource."),
  g('Identité de charge de travail', "Mécanisme par lequel une application (pod, pipeline) obtient des identifiants temporaires auprès d'un service, sans clé stockée."),
  g('Infrastructure en code', 'Description des réseaux, comptes, stockages et clusters dans des fichiers versionnés, relus et appliqués par un pipeline.'),
  g('Modèle de responsabilité partagée', 'Répartition de la sécurité entre le fournisseur de cloud (le cloud lui-même) et le client (ce qu\'il y met), qui varie selon le type de service.', ['csa-ccm']),
  g('NetworkPolicy', 'Objet Kubernetes qui définit les flux réseau acceptés et émis par un groupe de pods.', ['k8s-network-policies']),
  g('Normes de sécurité des pods', 'Trois niveaux définis par Kubernetes (privileged, baseline, restricted), appliqués par namespace par le contrôleur Pod Security.', ['k8s-pss']),
  g('RBAC', "Role-Based Access Control : dans Kubernetes, les rôles et liaisons qui décident des actions permises sur le serveur d'API.", ['k8s-rbac']),
  g('SBOM', "Software Bill of Materials : nomenclature des composants d'une image ou d'un logiciel, dans un format standard."),
  g("Scanner d'images", "Outil qui compare les paquets d'une image de conteneur aux bases de vulnérabilités, et repère secrets et mauvaises configurations.", ['trivy']),
  g('SecNumCloud', "Qualification de l'ANSSI pour les offres de cloud qui répondent à son référentiel d'exigences le plus élevé.", ['anssi-secnumcloud']),
];

const modules = [m1, m2, m3, m4, m5].map((m) => ({
  id: m.id, titre: m.titre, resume: m.resume, objectifs: m.objectifs,
  dureeEstimeeMinutes: m.activites.reduce((s, a) => s + (a.dureeEstimeeMinutes ?? 0), 0),
  activites: m.activites,
}));

const formation = {
  format: '3s-formation',
  formatVersion: '1.1',
  id: 'cyber-cloud-conteneurs',
  version: '1.0.0',
  langue: 'fr',
  titre: 'Sécurité du cloud et des conteneurs',
  sousTitre: 'Cursus Cybersécurité, étape 3',
  theme: 'Cybersécurité',
  resume: "Images, droits, réseau et secrets dans un cluster ; responsabilités partagées avec le fournisseur. Cinq modules pour répartir la sécurité avec un fournisseur de cloud et ramener les droits au moindre privilège, construire des images sûres et vérifier leur origine, durcir un cluster Kubernetes (RBAC, pods, normes de sécurité), segmenter son réseau, protéger ses secrets et le surveiller, puis tout décrire en code et préparer la reprise. Trois travaux pratiques : relire les politiques d'accès d'un compte cloud, durcir un Dockerfile, auditer les manifestes d'une application. Le fil rouge : Logivia, le transporteur fictif du cursus, qui migre son portail de suivi des colis vers un cluster Kubernetes géré.",
  public: "Équipes d'exploitation, de développement et d'architecture qui déploient sur un cloud public ou sur Kubernetes, et référents sécurité",
  prerequis: "Les formations « Durcir les systèmes (Linux, Windows) », « Identités et accès » et « Kubernetes : les fondamentaux » sont conseillées : la formation suppose de savoir ce que sont un pod, un déploiement et un namespace, et de lire un manifeste YAML. Pour les travaux pratiques : un éditeur de texte ; Docker et un cluster de test (kind, minikube) sont facultatifs.",
  objectifs: [
    'Répartir les responsabilités avec un fournisseur de cloud et ramener les droits au moindre privilège',
    "Remplacer les clés d'accès permanentes par des identités temporaires",
    "Construire des images de conteneurs sûres et vérifier leur origine jusqu'au cluster",
    'Durcir un cluster Kubernetes : droits RBAC, pods, normes de sécurité, réseau et secrets',
    "Surveiller un cluster et réagir à un conteneur détourné",
    "Tout décrire en code, et organiser une reprise d'activité qui résiste à la perte d'un compte",
  ],
  dureeEstimeeMinutes: modules.reduce((s, m) => s + m.dureeEstimeeMinutes, 0),
  niveau: 'intermediaire',
  motsCles: ['cybersécurité', 'cloud', 'responsabilité partagée', 'IAM', 'conteneurs', 'Docker', 'images', 'Kubernetes', 'RBAC', 'Pod Security', 'NetworkPolicy', 'secrets', 'GitOps', 'infrastructure en code', 'SecNumCloud'],
  auteurs: [{ nom: '3S - Pro Learning', role: 'Conception pédagogique' }],
  dateRevision: '2026-12-12',
  prochaineRevision: '2027-06-12',
  droits: "Formation interne 3S - Pro Learning, rédigée avec ses propres mots à partir des publications officielles (ANSSI, NIST, NSA et CISA, CIS, projet Kubernetes, Cloud Security Alliance) citées en référence. Logivia, ses salariés, ses comptes cloud, son cluster, ses images et les incidents décrits sont fictifs ; les exemples utilisent l'extension réservée `.example` et le numéro de compte d'exemple de la documentation d'AWS. Les noms de protocoles, de produits, de fournisseurs et d'organismes cités appartiennent à leurs détenteurs.",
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
writeFileSync(process.argv[2] ?? fileURLToPath(new URL('../cyber-cloud-conteneurs.formation.json', import.meta.url)), JSON.stringify(formation, null, 2) + '\n');
console.log('durée', formation.dureeEstimeeMinutes, modules.map((m) => m.dureeEstimeeMinutes));
