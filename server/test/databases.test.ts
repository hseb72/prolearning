import { mkdtempSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import pg from 'pg';
import { loadConfig, readDatabaseUrl } from '../src/config.js';
import { closeDatabases, createDatabases, reloadDatabaseFiles } from '../src/databases.js';
import { databasesAvailable } from './helpers.js';

const dir = mkdtempSync(join(tmpdir(), 'pl-vault-'));
afterAll(() => rmSync(dir, { recursive: true, force: true }));

const file = (name: string, content: string) => {
  const path = join(dir, name);
  writeFileSync(path, content);
  return path;
};

const urls = {
  DATABASE_URL_PRODUCTION: 'postgres://prolearning:x@localhost:5432/prolearning',
  DATABASE_URL_DEMO: 'postgres://prolearning-demo:x@localhost:5432/prolearning_demo',
  DATABASE_URL_EVALUATION: 'postgres://prolearning-eval:x@localhost:5432/prolearning_eval',
};

describe('identifiants de base rendus par l’agent Vault', () => {
  it('lit l’adresse seule ou une ligne NOM=adresse', () => {
    expect(readDatabaseUrl(file('seule', 'postgres://u:p@h:5432/db\n'))).toBe(
      'postgres://u:p@h:5432/db',
    );
    expect(
      readDatabaseUrl(
        file(
          'gabarit',
          '# rendu par Vault\nexport DATABASE_URL="postgresql://v-k8s-abc:s3cr3t@postgres-rw.postgres:5432/prolearning"\n',
        ),
      ),
    ).toBe('postgresql://v-k8s-abc:s3cr3t@postgres-rw.postgres:5432/prolearning');
    expect(readDatabaseUrl(file('vide', '\n'))).toBeNull();
  });

  it('le fichier l’emporte sur la variable et est retenu pour la surveillance', () => {
    const path = file('demo', 'DATABASE_URL=postgres://v-demo:x@localhost:5432/prolearning_demo');
    const config = loadConfig({ ...urls, DATABASE_URL_DEMO_FILE: path, AUTH_DEV_LOGIN: 'true' });
    expect(config.DATABASE_URL_DEMO).toBe('postgres://v-demo:x@localhost:5432/prolearning_demo');
    expect(config.databaseFiles).toEqual({ demo: path });
    // Sans variable d'adresse, le fichier suffit.
    const { DATABASE_URL_DEMO: _demo, ...rest } = urls;
    expect(
      loadConfig({ ...rest, DATABASE_URL_DEMO_FILE: path, AUTH_DEV_LOGIN: 'true' })
        .DATABASE_URL_DEMO,
    ).toBe('postgres://v-demo:x@localhost:5432/prolearning_demo');
  });

  it('refuse un fichier absent ou sans adresse', () => {
    expect(() =>
      loadConfig({
        ...urls,
        DATABASE_URL_EVALUATION_FILE: join(dir, 'absent'),
        AUTH_DEV_LOGIN: 'true',
      }),
    ).toThrow(/DATABASE_URL_EVALUATION_FILE illisible/);
    expect(() =>
      loadConfig({
        ...urls,
        DATABASE_URL_EVALUATION_FILE: file('rien', 'x=1'),
        AUTH_DEV_LOGIN: 'true',
      }),
    ).toThrow(/aucune adresse/);
  });

  it.skipIf(!databasesAvailable)(
    'renouvelle les connexions quand les identifiants changent, sans changer de référence',
    async () => {
      const prod = process.env['TEST_DATABASE_URL_PRODUCTION']!;
      const path = file('production', `DATABASE_URL=${prod}`);
      const config = loadConfig({
        DATABASE_URL_PRODUCTION_FILE: path,
        DATABASE_URL_DEMO: process.env['TEST_DATABASE_URL_DEMO'],
        DATABASE_URL_EVALUATION: process.env['TEST_DATABASE_URL_EVALUATION'],
        AUTH_DEV_LOGIN: 'true',
      });
      const databases = createDatabases(config);
      try {
        const production = databases.production; // référence gardée, comme les routes
        expect(production).toBeInstanceOf(pg.Pool);
        const before = await production.query<{ pid: number }>('SELECT pg_backend_pid() AS pid');

        // L'agent Vault réécrit le fichier avec de nouveaux identifiants.
        const renewed = `${prod}${prod.includes('?') ? '&' : '?'}connect_timeout=5`;
        writeFileSync(path, `DATABASE_URL=${renewed}`);
        reloadDatabaseFiles(databases, config);

        const after = await production.query<{ pid: number }>('SELECT pg_backend_pid() AS pid');
        expect(after.rows[0]!.pid).not.toBe(before.rows[0]!.pid);
        // Un fichier illisible ou vide ne coupe rien.
        writeFileSync(path, '');
        reloadDatabaseFiles(databases, config);
        expect((await production.query('SELECT 1 AS un')).rows[0].un).toBe(1);
      } finally {
        await closeDatabases(databases);
      }
    },
  );
});
