import type pg from 'pg';
import type { ValidationReport } from '../../../shared/format.js';
import type { SpaceFiles } from '../storage.js';
import { readPackage, type FormationPackage } from './package.js';
import {
  formationPackageRef,
  referencedObjects,
  storeFormation,
  type StoreDecision,
} from './store.js';

export interface PackageImport {
  rapport: ValidationReport;
  paquet?: FormationPackage;
  /** Absente si le paquet est invalide. */
  decision?: StoreDecision;
}

/** Message quand une archive arrive sans stockage configuré (S3 ou dossier). */
export const NO_STORAGE =
  'Le stockage des fichiers n’est pas configuré : les archives .formation.zip ne peuvent pas être importées.';

/**
 * Import d'un paquet (`.formation.json` ou `.formation.zip`) dans UNE base et le stockage
 * de son espace : contrôle, envoi des fichiers, puis enregistrement en une transaction
 * (règles de version du § 11). Les fichiers partent AVANT la transaction : adressés par
 * leur contenu, ils ne gênent personne tant que la formation n'est pas enregistrée, et
 * elle n'apparaît qu'une fois tout en place.
 */
export async function importPackage(
  db: pg.Pool,
  files: SpaceFiles | null,
  raw: Buffer,
  options: {
    allowReplace: boolean;
    origin: 'import' | 'publication' | 'copie';
    importedBy: number | null;
    importedByLabel: string;
  },
): Promise<PackageImport> {
  const { rapport, paquet } = await readPackage(raw);
  if (!rapport.ok || !paquet || !rapport.formation) return { rapport };
  if (paquet.kind === 'zip') {
    if (!files) return { rapport, paquet, decision: { refus: NO_STORAGE } };
    for (const file of paquet.files) await files.put(file.sha256, file.data, file.contentType);
    await files.put(paquet.rawSha256, raw, 'application/zip');
  }
  const doc = paquet.document as Record<string, string>;
  const decision = await storeFormation(
    db,
    {
      id: rapport.formation.id,
      version: rapport.formation.version,
      formatVersion: doc['formatVersion']!,
      titre: doc['titre']!,
      theme: doc['theme']!,
      source: paquet.source,
      packageSha256: paquet.kind === 'zip' ? paquet.rawSha256 : null,
      files: paquet.files.map((f) => ({
        path: f.path,
        sha256: f.sha256,
        contentType: f.contentType,
        size: f.data.length,
      })),
    },
    options,
  );
  return { rapport, paquet, decision };
}

/**
 * Le dépôt d'origine d'une version, octet pour octet : c'est l'export, et ce que la
 * publication et la copie réimportent ailleurs. Null si la version (ou son archive) manque.
 */
export async function packageBytes(
  db: pg.Pool,
  files: SpaceFiles | null,
  id: string,
  version: string,
): Promise<{ kind: 'json' | 'zip'; bytes: Buffer } | null> {
  const ref = await formationPackageRef(db, id, version);
  if (!ref) return null;
  if (!ref.packageSha256) return { kind: 'json', bytes: Buffer.from(ref.source, 'utf8') };
  const bytes = files ? await files.get(ref.packageSha256) : null;
  return bytes ? { kind: 'zip', bytes } : null;
}

/** Délai avant qu'un objet non référencé soit ramassé : un import peut être en cours. */
export const SWEEP_GRACE_MS = 24 * 3600_000;

/**
 * Ramasse les objets d'un espace que sa base ne référence plus (version remplacée,
 * publiée hors de l'évaluation, import interrompu). Les objets récents sont épargnés :
 * un import en cours envoie ses fichiers avant d'enregistrer la formation.
 */
export async function sweepFiles(
  db: pg.Pool,
  files: SpaceFiles,
  now: Date = new Date(),
): Promise<number> {
  const objects = await files.list();
  const kept = await referencedObjects(db);
  const orphans = objects
    .filter((o) => !kept.has(o.sha256) && now.getTime() - o.modifiedAt.getTime() > SWEEP_GRACE_MS)
    .map((o) => o.sha256);
  await files.remove(orphans);
  return orphans.length;
}
