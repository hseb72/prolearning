// Construit fixtures/formations/cyber-reseaux.formation.json à partir des modules m1 à m5.
// Usage : node fixtures/formations/cyber-reseaux/build.mjs [fichier de sortie]
// Puis : npm run valider -- fixtures/formations/cyber-reseaux.formation.json
import { writeFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import m1 from './m1.mjs';
import m2 from './m2.mjs';
import m3 from './m3.mjs';
import m4 from './m4.mjs';
import m5 from './m5.mjs';

const ref = (id, titre, source, url, type, acces, langue, note) => ({ id, titre, source, ...(url ? { url } : {}), type, acces, langue, note, consulteLe: '2026-12-11' });
const references = [
  ref('rfc1918', 'RFC 1918 : Address Allocation for Private Internets', 'IETF', 'https://www.rfc-editor.org/rfc/rfc1918', 'norme', 'libre', 'en', 'Les trois plages d\'adresses IPv4 privées.'),
  ref('iana-ports', 'Service Name and Transport Protocol Port Number Registry', 'IANA', 'https://www.iana.org/assignments/service-names-port-numbers/service-names-port-numbers.xhtml', 'officiel', 'libre', 'en', 'Le registre officiel des ports et des services.'),
  ref('rfc8446', 'RFC 8446 : The Transport Layer Security (TLS) Protocol Version 1.3', 'IETF', 'https://www.rfc-editor.org/rfc/rfc8446', 'norme', 'libre', 'en', 'La spécification de TLS 1.3, dont l\'extension SNI et la négociation.'),
  ref('anssi-ad', 'Recommandations de sécurité relatives à Active Directory', 'ANSSI', 'https://cyber.gouv.fr/publications/recommandations-de-securite-relatives-active-directory', 'officiel', 'libre', 'fr', 'Durcissement des environnements Windows, dont la désactivation des protocoles de découverte.'),
  ref('wireshark-doc', 'Documentation de Wireshark et tshark', 'Wireshark Foundation', 'https://www.wireshark.org/docs/', 'officiel', 'libre', 'en', "Guide de l'analyseur de trafic et de sa version en ligne de commande."),
  ref('anssi-interconnexion', "Recommandations relatives à l'interconnexion d'un système d'information à Internet", 'ANSSI', 'https://cyber.gouv.fr/publications/recommandations-relatives-linterconnexion-dun-si-internet', 'officiel', 'libre', 'fr', 'Architecture de passerelle, DMZ, filtrage et exposition maîtrisée.'),
  ref('anssi-hygiene', "Guide d'hygiène informatique", 'ANSSI', 'https://cyber.gouv.fr/publications/guide-dhygiene-informatique', 'officiel', 'libre', 'fr', 'Les 42 mesures de base, dont le cloisonnement et l\'administration.'),
  ref('anssi-admin', "Recommandations relatives à l'administration sécurisée des systèmes d'information", 'ANSSI', 'https://cyber.gouv.fr/publications/recommandations-relatives-ladministration-securisee-des-si', 'officiel', 'libre', 'fr', "Réseau et postes d'administration dédiés, bastions."),
  ref('anssi-openssh', "Recommandations pour un usage sécurisé d'OpenSSH", 'ANSSI', 'https://cyber.gouv.fr/publications/usage-securise-dopenssh', 'officiel', 'libre', 'fr', 'Algorithmes, authentification par clé, configuration du client et du serveur.'),
  ref('openssh-keygen', 'ssh-keygen(1)', 'OpenBSD (projet OpenSSH)', 'https://man.openbsd.org/ssh-keygen', 'officiel', 'libre', 'en', 'Page de manuel de la commande de gestion des clés.'),
  ref('nist-zta', 'SP 800-207 : Zero Trust Architecture', 'NIST', 'https://csrc.nist.gov/pubs/sp/800/207/final', 'norme', 'libre', 'en', "Principes et modèles d'architecture « zéro confiance »."),
  ref('anssi-wifi', 'Recommandations de sécurité relatives aux réseaux Wi-Fi', 'ANSSI', 'https://cyber.gouv.fr/publications/recommandations-de-securite-relatives-aux-reseaux-wifi', 'officiel', 'libre', 'fr', 'Authentification, séparation des réseaux, configuration des postes et des bornes.'),
  ref('anssi-journalisation', "Recommandations de sécurité pour la mise en œuvre d'un système de journalisation", 'ANSSI', 'https://cyber.gouv.fr/publications/recommandations-de-securite-pour-la-mise-en-oeuvre-dun-systeme-de-journalisation', 'officiel', 'libre', 'fr', 'Collecte, horodatage, centralisation, protection et conservation des journaux.'),
];

const g = (terme, definition, refs) => ({ terme, definition, ...(refs ? { references: refs } : {}) });
const glossaire = [
  g('Adresse MAC', "Identifiant d'une interface réseau sur le réseau local (Ethernet, Wi-Fi), par exemple `00:00:5e:00:53:01`."),
  g('ARP', "Protocole qui trouve l'adresse MAC correspondant à une adresse IP sur le réseau local. Il n'authentifie pas les réponses."),
  g('Balisage', "Contact régulier, à intervalle fixe, d'un logiciel malveillant avec son serveur de commande (*beaconing*)."),
  g('Bastion', "Serveur dédié par lequel passent toutes les sessions d'administration ; il authentifie, autorise et journalise.", ['anssi-admin']),
  g('DHCP', "Protocole qui distribue automatiquement leur configuration (adresse IP, passerelle, DNS) aux appareils qui arrivent sur le réseau."),
  g('DMZ', "Zone exposée qui accueille les services joignables depuis Internet, avec des flux minimaux vers l'intérieur.", ['anssi-interconnexion']),
  g('DNS', 'Système qui traduit les noms de domaine en adresses IP.'),
  g('DNSSEC', 'Extension du DNS qui signe les réponses pour en garantir l\'intégrité. Elle ne chiffre pas les requêtes.'),
  g('Exfiltration', "Sortie non autorisée de données vers l'extérieur de l'organisation."),
  g('Matrice des flux', 'Tableau des échanges nécessaires entre zones, avec leur justification et leur responsable ; référence des règles de pare-feu.'),
  g('Mouvement latéral', "Déplacement d'un attaquant d'une machine compromise vers d'autres machines du réseau."),
  g('NAT', "Traduction d'adresses qui permet à des machines d'adresse privée de sortir sur Internet sous une adresse publique."),
  g('Pare-feu', 'Équipement ou logiciel qui autorise ou refuse les connexions selon des règles (source, destination, port, protocole).'),
  g('Port', 'Numéro (de 0 à 65535) qui désigne le service avec lequel on converse sur une machine.', ['iana-ports']),
  g('SNI', "Extension de TLS par laquelle le client indique en clair le nom du site demandé (*Server Name Indication*).", ['rfc8446']),
  g('SSH', 'Protocole d\'administration à distance chiffré, qui authentifie le serveur par sa clé d\'hôte et l\'utilisateur de préférence par une paire de clés.', ['anssi-openssh']),
  g('TLS', "Protocole qui chiffre une connexion et authentifie le serveur par un certificat ; base de HTTPS.", ['rfc8446']),
  g('VLAN', 'Réseau logique créé sur un équipement physique partagé. Il sépare, mais ne filtre pas.'),
  g('VPN', "Tunnel chiffré entre un appareil et le réseau de l'organisation (IPsec, TLS, WireGuard)."),
  g('Zone', 'Ensemble de machines de même sensibilité et de mêmes besoins, séparé des autres par un pare-feu.'),
];

const modules = [m1, m2, m3, m4, m5].map((m) => ({
  id: m.id, titre: m.titre, resume: m.resume, objectifs: m.objectifs,
  dureeEstimeeMinutes: m.activites.reduce((s, a) => s + (a.dureeEstimeeMinutes ?? 0), 0),
  activites: m.activites,
}));

const formation = {
  format: '3s-formation',
  formatVersion: '1.1',
  id: 'cyber-reseaux',
  version: '1.0.0',
  langue: 'fr',
  titre: 'Réseaux et protocoles, vus par la sécurité',
  sousTitre: 'Cursus Cybersécurité, étape 2',
  theme: 'Cybersécurité',
  resume: "Ce qui circule sur un réseau, ce qu'on peut y voir et comment on le cloisonne. Cinq modules pour comprendre les couches, les adresses et les ports, les faiblesses d'ARP, de DHCP et du DNS, ce que TLS protège ou non, comment découper le réseau en zones et écrire des règles de pare-feu, comment accéder à distance sans s'exposer, et quels signaux surveiller. Quatre travaux pratiques sans installation : observer son poste, lire une capture, corriger des règles de pare-feu, créer une paire de clés SSH. Le fil rouge : Logivia, le transporteur fictif du cursus, qui remet son réseau à plat.",
  public: "Équipes techniques (développement, exploitation, architecture) et référents sécurité qui veulent raisonner sur les flux réseau",
  prerequis: "La formation « Fondamentaux de la cybersécurité » est conseillée. Aucune connaissance réseau préalable n'est exigée. Pour les travaux pratiques : un terminal (PowerShell sous Windows, Terminal sous macOS ou Linux), sans droits d'administrateur.",
  objectifs: [
    'Situer protocoles et équipements dans les couches du modèle TCP/IP, et associer les principaux ports à leurs services',
    "Observer les connexions, les services à l'écoute et les résolutions DNS de son poste",
    "Expliquer les faiblesses d'ARP, de DHCP et du DNS, et ce que TLS protège ou laisse visible",
    'Reconnaître les protocoles en clair et lire un extrait de capture réseau',
    'Proposer un découpage en zones et relire des règles de pare-feu',
    'Décrire un accès à distance maîtrisé : VPN, bastion, zéro confiance, clés SSH, Wi-Fi séparé',
    'Reconnaître dans les journaux réseau les signaux de balisage, d\'exfiltration et de mouvement latéral',
  ],
  dureeEstimeeMinutes: modules.reduce((s, m) => s + m.dureeEstimeeMinutes, 0),
  niveau: 'intermediaire',
  motsCles: ['cybersécurité', 'réseau', 'TCP/IP', 'DNS', 'TLS', 'pare-feu', 'cloisonnement', 'VPN', 'bastion', 'SSH', 'Wi-Fi', 'journalisation'],
  auteurs: [{ nom: '3S - Pro Learning', role: 'Conception pédagogique' }],
  dateRevision: '2026-12-11',
  prochaineRevision: '2027-06-11',
  droits: "Formation interne 3S - Pro Learning, rédigée avec ses propres mots à partir des publications officielles (ANSSI, IETF, IANA, NIST) citées en référence. Logivia, ses salariés, ses réseaux et les incidents décrits sont fictifs ; les exemples utilisent l'extension réservée `.example`, les plages d'adresses privées et de documentation, et des adresses MAC de documentation. Les noms de protocoles, de produits et d'organismes cités appartiennent à leurs détenteurs.",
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
writeFileSync(process.argv[2] ?? fileURLToPath(new URL('../cyber-reseaux.formation.json', import.meta.url)), JSON.stringify(formation, null, 2) + '\n');
console.log('durée', formation.dureeEstimeeMinutes, modules.map((m) => m.dureeEstimeeMinutes));
