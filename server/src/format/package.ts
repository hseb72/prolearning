import { createHash } from 'node:crypto';
import { DOMParser, XMLSerializer, type Element, type Node } from '@xmldom/xmldom';
import yauzl from 'yauzl';
import {
  MAX_ASSET_BYTES,
  MAX_PACKAGE_BYTES,
  type ReportItem,
  type ValidationReport,
} from '../../../shared/format.js';
import { validateFormation } from './validate.js';

/**
 * Paquet d'une formation (§ 1 du format) : un `.formation.json`, ou une archive
 * `.formation.zip` avec `formation.json` à la racine et ses fichiers joints dans
 * `assets/`. Ce module lit et contrôle le paquet ; il n'enregistre rien.
 */
export interface PackageFile {
  /** Chemin dans l'archive, tel que la formation le référence : `assets/m1/schema.svg`. */
  path: string;
  /** Octets servis au lecteur (les SVG : nettoyés). */
  data: Buffer;
  sha256: string;
  contentType: string;
}

export interface FormationPackage {
  kind: 'json' | 'zip';
  /** Le dépôt tel quel : l'export le restitue octet pour octet. */
  raw: Buffer;
  rawSha256: string;
  /** Texte exact de `formation.json`. */
  source: string;
  document: Record<string, unknown>;
  /** Fichiers joints référencés par la formation (les autres ne sont pas gardés). */
  files: PackageFile[];
}

export interface PackageReport {
  rapport: ValidationReport;
  /** Renseigné si le paquet est valide. */
  paquet?: FormationPackage;
}

const CONTENT_TYPES: Record<string, string> = {
  png: 'image/png',
  jpg: 'image/jpeg',
  jpeg: 'image/jpeg',
  webp: 'image/webp',
  svg: 'image/svg+xml',
  pdf: 'application/pdf',
};

/** Même règle que `chemin` dans le schéma du format. */
const ASSET_PATH = /^assets\/[A-Za-z0-9_./-]+\.(png|jpe?g|webp|svg|pdf)$/;

/** Garde-fou contre les archives truffées de petits fichiers. */
const MAX_ENTRIES = 5000;

export function sha256(data: Buffer | string): string {
  return createHash('sha256').update(data).digest('hex');
}

/** Archive zip : signature d'en-tête local (PK\3\4) ou archive vide (PK\5\6). */
export function isZip(bytes: Buffer): boolean {
  return (
    bytes.length >= 4 &&
    bytes[0] === 0x50 &&
    bytes[1] === 0x4b &&
    ((bytes[2] === 0x03 && bytes[3] === 0x04) || (bytes[2] === 0x05 && bytes[3] === 0x06))
  );
}

/** Lit et contrôle un dépôt : `.formation.json` ou `.formation.zip`. */
export async function readPackage(raw: Buffer): Promise<PackageReport> {
  if (!isZip(raw)) return readJson(raw);
  return readZip(raw);
}

function readJson(raw: Buffer): PackageReport {
  const rapport = validateFormation(raw);
  if (!rapport.ok) return { rapport };
  const source = raw.toString('utf8');
  const document = JSON.parse(source) as Record<string, unknown>;
  // Un simple .formation.json ne transporte aucun fichier : on le signale, sans bloquer
  // (le lecteur affiche le texte de remplacement à la place de l'image).
  for (const ref of fileReferences(document)) {
    rapport.avertissements.push({
      chemin: ref.chemin,
      message: `Fichier joint « ${ref.path} » : il n'est pas transmis par un .formation.json. Déposez une archive .formation.zip pour l'afficher.`,
    });
  }
  return {
    rapport,
    paquet: { kind: 'json', raw, rawSha256: sha256(raw), source, document, files: [] },
  };
}

interface Entry {
  name: string;
  data: Buffer;
}

async function readZip(raw: Buffer): Promise<PackageReport> {
  const erreurs: ReportItem[] = [];
  const avertissements: ReportItem[] = [];
  const fail = (message: string, chemin = ''): PackageReport => ({
    rapport: { ok: false, erreurs: [...erreurs, { chemin, message }], avertissements },
  });

  if (raw.length > MAX_PACKAGE_BYTES) {
    return fail('Archive trop volumineuse : 200 Mo au plus (§ 1 du format).');
  }

  let entries: Entry[];
  try {
    entries = await unzip(raw, erreurs);
  } catch (err) {
    return fail(`Archive illisible : ${(err as Error).message}`);
  }

  const formationEntry = entries.find((e) => e.name === 'formation.json');
  if (!formationEntry) {
    return fail(
      'Archive : formation.json doit se trouver à la racine de l’archive (§ 1 du format).',
    );
  }
  const assets = new Map<string, Buffer>();
  for (const entry of entries) {
    if (entry === formationEntry) continue;
    if (!entry.name.startsWith('assets/')) {
      avertissements.push({
        chemin: entry.name,
        message: 'Fichier hors du dossier assets/ : ignoré.',
      });
      continue;
    }
    if (!ASSET_PATH.test(entry.name)) {
      erreurs.push({
        chemin: entry.name,
        message:
          'Fichier non accepté : types png, jpg, jpeg, webp, svg ou pdf, nom en lettres sans accent, chiffres, « - », « _ » et « . ».',
      });
      continue;
    }
    assets.set(entry.name, entry.data);
  }

  const rapport = validateFormation(formationEntry.data);
  rapport.erreurs.unshift(...erreurs);
  rapport.avertissements.unshift(...avertissements);
  if (rapport.erreurs.length) return { rapport: { ...rapport, ok: false } };

  const source = formationEntry.data.toString('utf8');
  const document = JSON.parse(source) as Record<string, unknown>;
  const references = fileReferences(document);
  const referenced = new Set(references.map((r) => r.path));
  for (const ref of references) {
    if (!assets.has(ref.path)) {
      rapport.erreurs.push({
        chemin: ref.chemin,
        message: `Fichier « ${ref.path} » absent de l’archive.`,
      });
    }
  }
  for (const path of assets.keys()) {
    if (!referenced.has(path)) {
      rapport.avertissements.push({
        chemin: path,
        message: 'Fichier joint référencé nulle part dans la formation : il ne sera pas gardé.',
      });
    }
  }

  const files: PackageFile[] = [];
  for (const path of [...referenced].sort()) {
    const data = assets.get(path);
    if (!data) continue;
    const extension = path.slice(path.lastIndexOf('.') + 1);
    const checked = checkContent(path, extension, data);
    if ('erreur' in checked) {
      rapport.erreurs.push({ chemin: path, message: checked.erreur });
      continue;
    }
    if (checked.nettoye) {
      rapport.avertissements.push({
        chemin: path,
        message: 'SVG nettoyé : scripts, gestionnaires d’événements ou liens externes retirés.',
      });
    }
    files.push({
      path,
      data: checked.data,
      sha256: sha256(checked.data),
      contentType: CONTENT_TYPES[extension]!,
    });
  }

  if (rapport.erreurs.length) return { rapport: { ...rapport, ok: false } };
  return {
    rapport: { ...rapport, ok: true },
    paquet: { kind: 'zip', raw, rawSha256: sha256(raw), source, document, files },
  };
}

/** Entrées de l'archive (fichiers seulement), tailles contrôlées pendant la lecture. */
function unzip(raw: Buffer, erreurs: ReportItem[]): Promise<Entry[]> {
  return new Promise((resolve, reject) => {
    // validateEntrySizes (par défaut) : une entrée qui ment sur sa taille fait échouer
    // la lecture ; on coupe aussi soi-même au-delà de 10 Mo (§ 1).
    // Noms lus en octets et vérifiés ici (rapport lisible), pas rejetés en bloc par yauzl.
    yauzl.fromBuffer(raw, { lazyEntries: true, decodeStrings: false }, (err, zip) => {
      if (err || !zip) return reject(err ?? new Error('archive vide'));
      const entries: Entry[] = [];
      const seen = new Set<string>();
      let count = 0;
      zip.on('error', reject);
      zip.on('end', () => resolve(entries));
      zip.on('entry', (entry: yauzl.Entry) => {
        count += 1;
        if (count > MAX_ENTRIES) {
          zip.close();
          return reject(new Error(`plus de ${MAX_ENTRIES} fichiers`));
        }
        // Noms en UTF-8 (indicateur de l'archive ou outils actuels).
        const name = (entry.fileName as unknown as Buffer).toString('utf8');
        // Répertoires, et métadonnées ajoutées par macOS : rien à lire.
        if (name.endsWith('/') || name.startsWith('__MACOSX/') || name.endsWith('.DS_Store')) {
          zip.readEntry();
          return;
        }
        if (name.includes('\\') || name.startsWith('/') || name.split('/').includes('..')) {
          erreurs.push({ chemin: name, message: 'Chemin non accepté dans l’archive.' });
          zip.readEntry();
          return;
        }
        if (seen.has(name)) {
          erreurs.push({ chemin: name, message: 'Fichier présent deux fois dans l’archive.' });
          zip.readEntry();
          return;
        }
        seen.add(name);
        if (entry.uncompressedSize > MAX_ASSET_BYTES) {
          erreurs.push({
            chemin: name,
            message: 'Fichier trop volumineux : 10 Mo au plus (§ 1).',
          });
          zip.readEntry();
          return;
        }
        zip.openReadStream(entry, (streamErr, stream) => {
          if (streamErr || !stream) return reject(streamErr ?? new Error(name));
          const chunks: Buffer[] = [];
          let size = 0;
          stream.on('data', (chunk: Buffer) => {
            size += chunk.length;
            if (size > MAX_ASSET_BYTES) {
              stream.destroy(new Error(`${name} : plus de 10 Mo une fois décompressé`));
              return;
            }
            chunks.push(chunk);
          });
          stream.on('error', reject);
          stream.on('end', () => {
            entries.push({ name, data: Buffer.concat(chunks) });
            zip.readEntry();
          });
        });
      });
      zip.readEntry();
    });
  });
}

/** Chemins de fichiers joints cités par la formation, avec l'élément qui les cite. */
export function fileReferences(document: unknown): { path: string; chemin: string }[] {
  const refs: { path: string; chemin: string }[] = [];
  const modules = (document as { modules?: unknown })?.modules;
  if (!Array.isArray(modules)) return refs;
  modules.forEach((module: { activites?: unknown }, i) => {
    if (!Array.isArray(module?.activites)) return;
    module.activites.forEach((activity: Record<string, unknown>, j) => {
      const base = `modules[${i}].activites[${j}]`;
      if (Array.isArray(activity?.['blocs'])) {
        (activity['blocs'] as Record<string, unknown>[]).forEach((bloc, k) => {
          if (bloc?.['type'] === 'image' && typeof bloc['fichier'] === 'string') {
            refs.push({ path: bloc['fichier'], chemin: `${base}.blocs[${k}].fichier` });
          }
        });
      }
      if (Array.isArray(activity?.['diapos'])) {
        (activity['diapos'] as Record<string, unknown>[]).forEach((diapo, k) => {
          if (typeof diapo?.['image'] === 'string') {
            refs.push({ path: diapo['image'], chemin: `${base}.diapos[${k}].image` });
          }
        });
      }
    });
  });
  return refs;
}

type Checked = { data: Buffer; nettoye: boolean } | { erreur: string };

/** Le contenu correspond-il à son extension ? Les SVG sont en plus nettoyés. */
function checkContent(path: string, extension: string, data: Buffer): Checked {
  const starts = (...bytes: number[]) => bytes.every((b, i) => data[i] === b);
  const ascii = (offset: number, text: string) =>
    data.subarray(offset, offset + text.length).toString('latin1') === text;
  const mismatch = { erreur: `Le contenu de ${path} ne correspond pas à son extension.` };
  switch (extension) {
    case 'png':
      return starts(0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a)
        ? { data, nettoye: false }
        : mismatch;
    case 'jpg':
    case 'jpeg':
      return starts(0xff, 0xd8, 0xff) ? { data, nettoye: false } : mismatch;
    case 'webp':
      return ascii(0, 'RIFF') && ascii(8, 'WEBP') ? { data, nettoye: false } : mismatch;
    case 'pdf':
      return ascii(0, '%PDF-') ? { data, nettoye: false } : mismatch;
    case 'svg':
      return cleanSvg(data);
    default:
      return mismatch;
  }
}

/** Éléments qui exécutent du code ou embarquent un autre document. */
const FORBIDDEN_ELEMENTS = new Set([
  'script',
  'foreignobject',
  'iframe',
  'object',
  'embed',
  'handler',
  'listener',
  'audio',
  'video',
]);

const LINK_ATTRIBUTES = new Set(['href', 'xlink:href', 'src']);

/** Lien interne au SVG, ou image embarquée en data: (pas de SVG imbriqué). */
function safeLink(value: string): boolean {
  const v = value.trim().toLowerCase();
  return v.startsWith('#') || /^data:image\/(png|jpe?g|gif|webp);/.test(v);
}

/** `url(…)` vers autre chose qu'un élément du document, ou import de feuille de style. */
function externalCss(value: string): boolean {
  const lower = value.toLowerCase();
  if (lower.includes('@import') || lower.includes('expression(')) return true;
  const urls = lower.match(/url\(\s*['"]?[^'")\s]*/g) ?? [];
  return urls.some((u) => !/url\(\s*['"]?#/.test(u));
}

/**
 * Nettoie un SVG (§ 1) en le lisant comme du XML : retire scripts, contenus étrangers,
 * gestionnaires d'événements, liens et styles externes, instructions de traitement et
 * déclaration DOCTYPE. Un SVG illisible est refusé.
 */
export function cleanSvg(data: Buffer): Checked {
  const errors: string[] = [];
  const unreadable = { erreur: 'SVG illisible : le fichier n’est pas un document SVG bien formé.' };
  let doc: ReturnType<DOMParser['parseFromString']>;
  try {
    doc = new DOMParser({
      onError: (level, message) => {
        if (level !== 'warning') errors.push(message);
      },
    }).parseFromString(data.toString('utf8'), 'image/svg+xml');
  } catch {
    return unreadable;
  }
  const root = doc.documentElement;
  if (errors.length || !root || root.localName !== 'svg') {
    return unreadable;
  }
  let removed = 0;
  const walk = (node: Node) => {
    for (const child of Array.from(node.childNodes)) {
      // 7 : instruction de traitement (<?xml-stylesheet …?>, pas la déclaration <?xml?>) ;
      // 10 : DOCTYPE.
      const instruction =
        child.nodeType === 7 && (child as unknown as { target: string }).target !== 'xml';
      if (instruction || child.nodeType === 10) {
        node.removeChild(child);
        removed += 1;
        continue;
      }
      if (child.nodeType !== 1) continue;
      const element = child as Element;
      const name = (element.localName ?? element.nodeName).toLowerCase();
      if (
        FORBIDDEN_ELEMENTS.has(name) ||
        (name === 'style' && externalCss(element.textContent ?? ''))
      ) {
        node.removeChild(element);
        removed += 1;
        continue;
      }
      for (const attr of Array.from(element.attributes)) {
        const attrName = attr.name.toLowerCase();
        const unsafe =
          attrName.startsWith('on') ||
          (LINK_ATTRIBUTES.has(attrName) && !safeLink(attr.value)) ||
          externalCss(attr.value);
        if (unsafe) {
          element.removeAttributeNode(attr);
          removed += 1;
        }
      }
      walk(element);
    }
  };
  walk(doc);
  if (!removed) return { data, nettoye: false };
  return { data: Buffer.from(new XMLSerializer().serializeToString(doc), 'utf8'), nettoye: true };
}
