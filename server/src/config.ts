import { readFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { z } from 'zod';
import type { DatabaseName } from '../../shared/spaces.js';

const flag = z
  .enum(['true', 'false', '1', '0', ''])
  .default('false')
  .transform((value) => value === 'true' || value === '1');

const emailList = z
  .string()
  .default('')
  .transform((value) =>
    value
      .split(',')
      .map((email) => email.trim().toLowerCase())
      .filter(Boolean),
  );

const schema = z.object({
  NODE_ENV: z.enum(['development', 'test', 'production']).default('development'),
  HOST: z.string().default('127.0.0.1'),
  PORT: z.coerce.number().int().min(1).max(65535).default(5080),
  LOG_LEVEL: z.enum(['fatal', 'error', 'warn', 'info', 'debug', 'trace', 'silent']).default('info'),
  // Une base par espace, plus l'évaluation (cf. CLAUDE.md, « Décisions de démarrage », point 3).
  DATABASE_URL_PRODUCTION: z.string().url(),
  DATABASE_URL_DEMO: z.string().url(),
  DATABASE_URL_EVALUATION: z.string().url(),
  // Adresse publique du front : base des redirections OIDC (le front relaie /api).
  APP_URL: z.string().url().default('http://localhost:4200'),
  SESSION_DAYS: z.coerce.number().int().min(1).max(90).default(7),
  // SSO Keycloak. Les trois valeurs vont ensemble ; le secret vient d'un Secret Kubernetes.
  OIDC_ISSUER: z.string().url().optional(),
  OIDC_CLIENT_ID: z.string().min(1).optional(),
  OIDC_CLIENT_SECRET: z.string().min(1).optional(),
  // Connexion de développement par simple e-mail, sans mot de passe. Interdite en production.
  AUTH_DEV_LOGIN: flag,
  // E-mails promus administrateurs à leur connexion : amorçage des premiers comptes.
  BOOTSTRAP_ADMIN_EMAILS: emailList,
  // Domaines dont les adresses peuvent créer un compte en s'inscrivant (vide : tous).
  ALLOWED_EMAIL_DOMAINS: emailList,
  // Fichiers des formations (archives .formation.zip) : MinIO du socle, compatible S3.
  // Les cinq valeurs vont ensemble ; les clés viennent d'un Secret Kubernetes.
  S3_ENDPOINT: z.string().url().optional(),
  S3_BUCKET: z.string().min(3).optional(),
  S3_REGION: z.string().min(1).default('us-east-1'),
  S3_ACCESS_KEY: z.string().min(1).optional(),
  S3_SECRET_KEY: z.string().min(1).optional(),
  // Sans S3 : dossier local (développement, tests). Par défaut hors production, un
  // dossier temporaire ; en production, pas de stockage et les archives sont refusées.
  STORAGE_DIR: z.string().min(1).optional(),
});

export type Config = z.infer<typeof schema> & {
  oidc: OidcConfig | null;
  s3: S3Config | null;
  /** Fichiers d'où viennent les adresses des bases (agent Vault), surveillés par databases.ts. */
  databaseFiles: Partial<Record<DatabaseName, string>>;
};

/** Variable d'adresse de chaque base ; `<variable>_FILE` désigne un fichier qui la contient. */
export const DATABASE_URL_KEYS = {
  production: 'DATABASE_URL_PRODUCTION',
  demo: 'DATABASE_URL_DEMO',
  evaluation: 'DATABASE_URL_EVALUATION',
} as const satisfies Record<DatabaseName, string>;

/**
 * Adresse d'une base lue dans un fichier rendu par l'agent Vault : soit l'adresse seule,
 * soit une ligne `NOM=adresse` (éventuellement précédée de `export` et entre guillemets),
 * comme le gabarit du chart `app`. Renvoie null si le fichier n'en contient pas.
 */
export function readDatabaseUrl(path: string): string | null {
  for (const raw of readFileSync(path, 'utf8').split(/\r?\n/)) {
    const line = raw.trim().replace(/^export\s+/, '');
    if (!line || line.startsWith('#')) continue;
    const assignment = /^[A-Za-z_][A-Za-z0-9_]*=(.*)$/.exec(line);
    const value = (assignment ? assignment[1]! : line).trim().replace(/^(['"])(.*)\1$/, '$2');
    if (/^postgres(ql)?:\/\//.test(value)) return value;
  }
  return null;
}

export interface S3Config {
  endpoint: string;
  bucket: string;
  region: string;
  accessKeyId: string;
  secretAccessKey: string;
}

export interface OidcConfig {
  issuer: string;
  clientId: string;
  clientSecret: string;
}

/** Lit et vérifie la configuration ; s'arrête avec un message explicite si elle est incomplète. */
export function loadConfig(env: NodeJS.ProcessEnv = process.env): Config {
  // Identifiants dynamiques (Vault) : le fichier, s'il est indiqué, l'emporte sur la variable.
  const databaseFiles: Partial<Record<DatabaseName, string>> = {};
  const resolved: NodeJS.ProcessEnv = { ...env };
  for (const [space, key] of Object.entries(DATABASE_URL_KEYS) as [DatabaseName, string][]) {
    const file = env[`${key}_FILE`];
    if (!file) continue;
    let url: string | null;
    try {
      url = readDatabaseUrl(file);
    } catch (err) {
      throw new Error(
        `Configuration invalide : ${key}_FILE illisible (${(err as Error).message}).`,
      );
    }
    if (!url)
      throw new Error(
        `Configuration invalide : ${key}_FILE ne contient aucune adresse postgres://.`,
      );
    resolved[key] = url;
    databaseFiles[space] = file;
  }
  const result = schema.safeParse(resolved);
  if (!result.success) {
    const details = result.error.issues
      .map((issue) => `  - ${issue.path.join('.')} : ${issue.message}`)
      .join('\n');
    throw new Error(`Configuration invalide :\n${details}`);
  }
  const data = result.data;
  const fail = (message: string): never => {
    throw new Error(`Configuration invalide : ${message}`);
  };

  const urls = [data.DATABASE_URL_PRODUCTION, data.DATABASE_URL_DEMO, data.DATABASE_URL_EVALUATION];
  if (new Set(urls).size !== urls.length) {
    fail(
      'DATABASE_URL_PRODUCTION, DATABASE_URL_DEMO et DATABASE_URL_EVALUATION doivent désigner trois bases distinctes.',
    );
  }

  const oidcValues = [data.OIDC_ISSUER, data.OIDC_CLIENT_ID, data.OIDC_CLIENT_SECRET];
  if (oidcValues.some(Boolean) && !oidcValues.every(Boolean)) {
    fail('OIDC_ISSUER, OIDC_CLIENT_ID et OIDC_CLIENT_SECRET vont ensemble.');
  }
  const oidc = data.OIDC_ISSUER
    ? {
        issuer: data.OIDC_ISSUER,
        clientId: data.OIDC_CLIENT_ID!,
        clientSecret: data.OIDC_CLIENT_SECRET!,
      }
    : null;

  if (data.NODE_ENV === 'production') {
    if (data.AUTH_DEV_LOGIN) fail('AUTH_DEV_LOGIN est interdit en production.');
    if (!oidc) fail('le SSO (OIDC_*) est obligatoire en production.');
    if (!data.APP_URL.startsWith('https://')) fail('APP_URL doit être en https en production.');
  }
  const s3Values = [data.S3_ENDPOINT, data.S3_BUCKET, data.S3_ACCESS_KEY, data.S3_SECRET_KEY];
  if (s3Values.some(Boolean) && !s3Values.every(Boolean)) {
    fail('S3_ENDPOINT, S3_BUCKET, S3_ACCESS_KEY et S3_SECRET_KEY vont ensemble.');
  }
  const s3 = data.S3_ENDPOINT
    ? {
        endpoint: data.S3_ENDPOINT,
        bucket: data.S3_BUCKET!,
        region: data.S3_REGION,
        accessKeyId: data.S3_ACCESS_KEY!,
        secretAccessKey: data.S3_SECRET_KEY!,
      }
    : null;
  const storageDir =
    data.STORAGE_DIR ??
    (s3 || data.NODE_ENV === 'production' ? undefined : join(tmpdir(), 'prolearning-fichiers'));

  if (!oidc && !data.AUTH_DEV_LOGIN) {
    fail('aucun mode de connexion : configurer OIDC_* ou AUTH_DEV_LOGIN=true.');
  }

  return { ...data, STORAGE_DIR: storageDir, oidc, s3, databaseFiles };
}
