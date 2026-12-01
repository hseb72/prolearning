import { unwatchFile, watchFile } from 'node:fs';
import pg from 'pg';
import { DATABASE_NAMES, type DatabaseName } from '../../shared/spaces.js';
import { DATABASE_URL_KEYS, readDatabaseUrl, type Config } from './config.js';

/**
 * Une connexion (pool) par base : production, démonstration, évaluation. C'est le SEUL
 * module qui ouvre une connexion : le code métier reçoit le pool de l'espace de la
 * requête, jamais les autres.
 */
export type Databases = Readonly<Record<DatabaseName, pg.Pool>>;

/** Fréquence de lecture des fichiers d'identifiants rendus par l'agent Vault. */
const WATCH_INTERVAL_MS = 5_000;

function openPool(space: DatabaseName, connectionString: string): pg.Pool {
  const pool = new pg.Pool({ connectionString, application_name: `prolearning-${space}`, max: 10 });
  // Une connexion inactive qui tombe (redémarrage de PostgreSQL) ne doit pas arrêter l'API.
  pool.on('error', (err) => console.error(`Base ${space} : connexion perdue`, err.message));
  return pool;
}

/**
 * Pool dont les identifiants peuvent changer (Vault) : le reste du code garde la même
 * référence, chaque appel est servi par le pool courant. À chaque changement, un nouveau
 * pool prend le relais et l'ancien se ferme quand ses connexions en cours sont rendues.
 */
class RenewablePool {
  readonly proxy: pg.Pool;
  private current: pg.Pool;
  private url: string;

  constructor(
    private readonly space: DatabaseName,
    url: string,
  ) {
    this.url = url;
    this.current = openPool(space, url);
    const self = this;
    this.proxy = new Proxy(Object.create(pg.Pool.prototype) as pg.Pool, {
      get(_target, property) {
        const value = Reflect.get(self.current, property, self.current);
        return typeof value === 'function' ? value.bind(self.current) : value;
      },
      set(_target, property, value) {
        return Reflect.set(self.current, property, value, self.current);
      },
    });
  }

  /** Bascule sur une nouvelle adresse ; renvoie faux si elle n'a pas changé. */
  renew(url: string): boolean {
    if (url === this.url) return false;
    const previous = this.current;
    this.url = url;
    this.current = openPool(this.space, url);
    previous
      .end()
      .catch((err) => console.error(`Base ${this.space} : fermeture de l'ancien pool`, err));
    return true;
  }

  end(): Promise<void> {
    return this.current.end();
  }
}

const renewables = new WeakMap<Databases, { pools: RenewablePool[]; files: string[] }>();

export function createDatabases(config: Config): Databases {
  const pools: RenewablePool[] = [];
  const files: string[] = [];
  const entries = DATABASE_NAMES.map((space) => {
    const renewable = new RenewablePool(space, config[DATABASE_URL_KEYS[space]]);
    pools.push(renewable);
    const file = config.databaseFiles[space];
    if (file) {
      files.push(file);
      watchFile(file, { interval: WATCH_INTERVAL_MS, persistent: false }, () =>
        reloadDatabaseFile(space, file, renewable),
      );
    }
    return [space, renewable.proxy] as const;
  });
  const databases = Object.freeze(Object.fromEntries(entries) as Record<DatabaseName, pg.Pool>);
  renewables.set(databases, { pools, files });
  return databases;
}

function reloadDatabaseFile(space: DatabaseName, file: string, pool: RenewablePool): void {
  let url: string | null;
  try {
    url = readDatabaseUrl(file);
  } catch (err) {
    // Rendu en cours ou fichier retiré : on garde les identifiants actuels.
    console.error(`Base ${space} : ${file} illisible`, (err as Error).message);
    return;
  }
  if (!url) {
    console.error(`Base ${space} : ${file} ne contient aucune adresse, identifiants conservés`);
    return;
  }
  if (pool.renew(url)) console.log(`Base ${space} : nouveaux identifiants, connexions renouvelées`);
}

/**
 * Relit tout de suite les fichiers d'identifiants (sans attendre la surveillance) ;
 * sert aux tests et à un éventuel signal d'exploitation.
 */
export function reloadDatabaseFiles(databases: Databases, config: Config): void {
  const state = renewables.get(databases);
  if (!state) return;
  DATABASE_NAMES.forEach((space, index) => {
    const file = config.databaseFiles[space];
    if (file) reloadDatabaseFile(space, file, state.pools[index]!);
  });
}

export async function closeDatabases(databases: Databases): Promise<void> {
  const state = renewables.get(databases);
  if (!state) {
    await Promise.all(DATABASE_NAMES.map((space) => databases[space].end()));
    return;
  }
  for (const file of state.files) unwatchFile(file);
  await Promise.all(state.pools.map((pool) => pool.end()));
}
