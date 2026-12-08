import { mkdir, readdir, readFile, rm, stat, writeFile } from 'node:fs/promises';
import { join } from 'node:path';
import {
  DeleteObjectCommand,
  GetObjectCommand,
  HeadBucketCommand,
  ListObjectsV2Command,
  NoSuchKey,
  PutObjectCommand,
  S3Client,
} from '@aws-sdk/client-s3';
import { DATABASE_NAMES, type DatabaseName } from '../../shared/spaces.js';
import type { Config } from './config.js';

/**
 * Fichiers des formations (images, PDF, archives `.formation.zip`), rangés comme les
 * données : un compartiment par base (production, démonstration, évaluation). C'est le
 * SEUL module qui parle au stockage ; le code métier reçoit les fichiers d'un espace,
 * jamais ceux des autres.
 *
 * Les objets sont adressés par leur contenu (empreinte SHA-256) : un même fichier n'est
 * stocké qu'une fois par espace, un envoi est idempotent, et l'import peut envoyer les
 * fichiers AVANT d'enregistrer la formation en base (la formation n'apparaît qu'une fois
 * tout en place). Ce qui n'est plus référencé est ramassé par `sweep`.
 *
 * En production : le MinIO mutualisé du socle (S3), un seau `prolearning`, un préfixe
 * par espace. En développement et en test : un dossier local.
 */
export interface SpaceFiles {
  put(sha256: string, body: Buffer, contentType: string): Promise<void>;
  get(sha256: string): Promise<Buffer | null>;
  remove(sha256s: string[]): Promise<void>;
  list(): Promise<{ sha256: string; modifiedAt: Date }[]>;
}

export interface Storage {
  /** Où sont rangés les fichiers, pour les journaux de démarrage (sans secret). */
  readonly description: string;
  readonly spaces: Readonly<Record<DatabaseName, SpaceFiles>>;
  /** Vérifie que le stockage répond (seau présent et accessible). */
  ping(): Promise<void>;
}

const SHA256 = /^[0-9a-f]{64}$/;

function checkKey(sha256: string): string {
  if (!SHA256.test(sha256)) throw new Error(`Clé de fichier invalide : ${sha256}`);
  return sha256;
}

/** Stockage S3 (MinIO) : `<seau>/<espace>/<empreinte>`. */
function s3Storage(options: {
  endpoint: string;
  bucket: string;
  region: string;
  accessKeyId: string;
  secretAccessKey: string;
}): Storage {
  const client = new S3Client({
    endpoint: options.endpoint,
    region: options.region,
    // MinIO : chemins `/<seau>/<clé>`, pas de sous-domaine par seau.
    forcePathStyle: true,
    // Sommes de contrôle seulement quand S3 les exige : les versions de MinIO antérieures
    // à 2025 refusent celles que le SDK ajoute d'office.
    requestChecksumCalculation: 'WHEN_REQUIRED',
    responseChecksumValidation: 'WHEN_REQUIRED',
    credentials: { accessKeyId: options.accessKeyId, secretAccessKey: options.secretAccessKey },
  });
  const { bucket } = options;

  const space = (name: DatabaseName): SpaceFiles => {
    const key = (sha256: string) => `${name}/${checkKey(sha256)}`;
    return {
      async put(sha256, body, contentType) {
        await client.send(
          new PutObjectCommand({
            Bucket: bucket,
            Key: key(sha256),
            Body: body,
            ContentType: contentType,
          }),
        );
      },
      async get(sha256) {
        try {
          const res = await client.send(new GetObjectCommand({ Bucket: bucket, Key: key(sha256) }));
          return Buffer.from(await res.Body!.transformToByteArray());
        } catch (err) {
          if (err instanceof NoSuchKey) return null;
          throw err;
        }
      },
      async remove(sha256s) {
        // Un objet à la fois (DeleteObjects exige une somme de contrôle que les anciennes
        // versions de MinIO refusent), dix en parallèle. Supprimer un absent réussit.
        for (let i = 0; i < sha256s.length; i += 10) {
          await Promise.all(
            sha256s
              .slice(i, i + 10)
              .map((sha) =>
                client.send(new DeleteObjectCommand({ Bucket: bucket, Key: key(sha) })),
              ),
          );
        }
      },
      async list() {
        const found: { sha256: string; modifiedAt: Date }[] = [];
        let token: string | undefined;
        do {
          const res = await client.send(
            new ListObjectsV2Command({
              Bucket: bucket,
              Prefix: `${name}/`,
              ContinuationToken: token,
            }),
          );
          for (const object of res.Contents ?? []) {
            const sha256 = object.Key!.slice(name.length + 1);
            if (SHA256.test(sha256)) {
              found.push({ sha256, modifiedAt: object.LastModified ?? new Date(0) });
            }
          }
          token = res.IsTruncated ? res.NextContinuationToken : undefined;
        } while (token);
        return found;
      },
    };
  };

  return {
    description: `S3 ${options.endpoint}, seau ${bucket}`,
    spaces: Object.freeze(
      Object.fromEntries(DATABASE_NAMES.map((name) => [name, space(name)])) as Record<
        DatabaseName,
        SpaceFiles
      >,
    ),
    async ping() {
      await client.send(new HeadBucketCommand({ Bucket: bucket }));
    },
  };
}

/** Stockage dans un dossier local : `<dossier>/<espace>/<empreinte>` (développement, tests). */
export function directoryStorage(root: string): Storage {
  const space = (name: DatabaseName): SpaceFiles => {
    const dir = join(root, name);
    const path = (sha256: string) => join(dir, checkKey(sha256));
    return {
      async put(sha256, body) {
        await mkdir(dir, { recursive: true });
        await writeFile(path(sha256), body);
      },
      async get(sha256) {
        try {
          return await readFile(path(sha256));
        } catch (err) {
          if ((err as NodeJS.ErrnoException).code === 'ENOENT') return null;
          throw err;
        }
      },
      async remove(sha256s) {
        await Promise.all(sha256s.map((sha) => rm(path(sha), { force: true })));
      },
      async list() {
        let names: string[];
        try {
          names = await readdir(dir);
        } catch (err) {
          if ((err as NodeJS.ErrnoException).code === 'ENOENT') return [];
          throw err;
        }
        const files = names.filter((n) => SHA256.test(n));
        return Promise.all(
          files.map(async (sha256) => ({
            sha256,
            modifiedAt: (await stat(join(dir, sha256))).mtime,
          })),
        );
      },
    };
  };
  return {
    description: `dossier ${root}`,
    spaces: Object.freeze(
      Object.fromEntries(DATABASE_NAMES.map((name) => [name, space(name)])) as Record<
        DatabaseName,
        SpaceFiles
      >,
    ),
    async ping() {
      await mkdir(root, { recursive: true });
    },
  };
}

/** Stockage décrit par la configuration ; null s'il n'y en a pas (archives refusées). */
export function createStorage(config: Config): Storage | null {
  if (config.s3) return s3Storage(config.s3);
  if (config.STORAGE_DIR) return directoryStorage(config.STORAGE_DIR);
  return null;
}
