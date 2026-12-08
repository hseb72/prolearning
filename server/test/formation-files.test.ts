import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import type { FastifyInstance } from 'fastify';
import type { Databases } from '../src/databases.js';
import { loadDemo } from '../src/demo.js';
import { NO_STORAGE, sweepFiles, SWEEP_GRACE_MS } from '../src/format/import.js';
import type { Storage } from '../src/storage.js';
import {
  BOOTSTRAP_ADMIN,
  closeTestDatabases,
  databasesAvailable,
  login,
  openTestDatabases,
  resetDatabases,
  testApp,
  testStorage,
} from './helpers.js';
import { makeZip, PNG } from './zip.js';

const FIXTURE = join(
  import.meta.dirname,
  '..',
  '..',
  'fixtures',
  'formations',
  'togaf10-m1.formation.json',
);
const IMAGE = 'assets/m1/schema.png';
const SVG_PATH = 'assets/m1/cycle.svg';
const SVG =
  '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 10 10"><rect width="10" height="10"/></svg>';

/** Archive de la formation exemple, avec une image et un SVG dans sa première leçon. */
function archive(version = '0.1.0'): Buffer {
  const f = JSON.parse(readFileSync(FIXTURE, 'utf8'));
  f.version = version;
  const lesson = f.modules[0].activites.find((a: { type: string }) => a.type === 'lecon');
  lesson.blocs.push({ type: 'image', fichier: IMAGE, alt: 'Schéma' });
  lesson.blocs.push({ type: 'image', fichier: SVG_PATH, alt: 'Cycle' });
  return makeZip([
    { name: 'formation.json', data: JSON.stringify(f, null, 2), deflate: true },
    { name: IMAGE, data: PNG },
    { name: SVG_PATH, data: SVG },
  ]);
}

describe.skipIf(!databasesAvailable)('fichiers joints des formations (.formation.zip)', () => {
  let databases: Databases;
  let storage: Storage;
  let app: FastifyInstance;
  let admin: string;

  beforeAll(() => {
    databases = openTestDatabases();
  });
  afterAll(() => closeTestDatabases(databases));
  beforeEach(async () => {
    await resetDatabases(databases);
    storage = testStorage();
    app = testApp(databases, {}, storage);
    admin = await login(app, BOOTSTRAP_ADMIN);
  });

  const request = (
    method: 'GET' | 'POST' | 'DELETE',
    url: string,
    cookie = admin,
    payload?: Buffer,
  ) =>
    app.inject({
      method,
      url,
      headers: payload ? { cookie, 'content-type': 'application/octet-stream' } : { cookie },
      payload,
    });
  const upload = (file: Buffer, query = '') =>
    request('POST', `/api/formations/import${query}`, admin, file);
  const objects = async (space: keyof Databases) =>
    (await storage.spaces[space].list()).map((o) => o.sha256).sort();

  it('importe une archive en évaluation, la montre dans l’aperçu et la réexporte telle quelle', async () => {
    const zip = archive();
    const res = await upload(zip);
    expect(res.statusCode).toBe(201);
    expect(res.json()).toMatchObject({ importee: true, rapport: { ok: true } });
    // Fichiers et archive dans le compartiment de l'évaluation, et nulle part ailleurs.
    expect(await objects('evaluation')).toHaveLength(3);
    expect(await objects('production')).toEqual([]);
    expect(await objects('demo')).toEqual([]);

    const list = (await request('GET', '/api/formations')).json();
    expect(list[0].versions[0]).toMatchObject({ version: '0.1.0', archive: true });

    const image = await request('GET', `/api/evaluation/parcours/togaf10/fichiers/0.1.0/${IMAGE}`);
    expect(image.statusCode).toBe(200);
    expect(image.headers['content-type']).toBe('image/png');
    expect(image.headers['x-content-type-options']).toBe('nosniff');
    expect(image.headers['content-security-policy']).toContain('sandbox');
    expect(image.rawPayload.equals(PNG)).toBe(true);
    const svg = await request('GET', `/api/evaluation/parcours/togaf10/fichiers/0.1.0/${SVG_PATH}`);
    expect(svg.headers['content-type']).toBe('image/svg+xml');
    expect(svg.body).toBe(SVG);
    // Revalidation par l'empreinte.
    const again = await app.inject({
      method: 'GET',
      url: `/api/evaluation/parcours/togaf10/fichiers/0.1.0/${IMAGE}`,
      headers: { cookie: admin, 'if-none-match': image.headers['etag'] as string },
    });
    expect(again.statusCode).toBe(304);

    const exported = await request('GET', '/api/formations/togaf10/versions/0.1.0/export');
    expect(exported.statusCode).toBe(200);
    expect(exported.headers['content-type']).toBe('application/zip');
    expect(exported.headers['content-disposition']).toBe(
      'attachment; filename="togaf10-0.1.0.formation.zip"',
    );
    expect(exported.rawPayload.equals(zip)).toBe(true);
  });

  it('refuse les chemins hors de assets/ et les fichiers inconnus', async () => {
    await upload(archive());
    const base = '/api/evaluation/parcours/togaf10/fichiers/0.1.0';
    expect((await request('GET', `${base}/assets/m1/absent.png`)).statusCode).toBe(404);
    expect((await request('GET', `${base}/formation.json`)).statusCode).toBe(404);
    expect((await request('GET', `${base}/assets/..%2F..%2Fsecret.png`)).statusCode).toBe(404);
  });

  it('réserve l’aperçu aux administrateurs, et chaque espace à ses fichiers', async () => {
    await upload(archive());
    const lea = await login(app, 'lea.dupont@soredi.example');
    const preview = `/api/evaluation/parcours/togaf10/fichiers/0.1.0/${IMAGE}`;
    expect((await request('GET', preview, lea)).statusCode).toBe(403);
    // Pas encore publiée : rien en production, même pour un administrateur.
    const prod = `/api/parcours/togaf10/fichiers/0.1.0/${IMAGE}`;
    expect((await request('GET', prod)).statusCode).toBe(404);
    expect((await request('GET', prod, lea)).statusCode).toBe(404);
  });

  it('publie en production avec ses fichiers, puis ramasse ceux qui ont quitté l’évaluation', async () => {
    await upload(archive());
    const published = await request('POST', '/api/formations/togaf10/versions/0.1.0/publication');
    expect(published.statusCode).toBe(201);
    expect(await objects('production')).toHaveLength(3);

    const lea = await login(app, 'lea.dupont@soredi.example');
    const image = await request('GET', `/api/parcours/togaf10/fichiers/0.1.0/${IMAGE}`, lea);
    expect(image.statusCode).toBe(200);
    expect(image.rawPayload.equals(PNG)).toBe(true);

    // La version a quitté l'évaluation : ses objets y sont orphelins. Épargnés tant qu'ils
    // sont récents (un import pourrait être en cours), ramassés ensuite.
    expect(await sweepFiles(databases.evaluation, storage.spaces.evaluation)).toBe(0);
    const later = new Date(Date.now() + SWEEP_GRACE_MS + 60_000);
    expect(await sweepFiles(databases.evaluation, storage.spaces.evaluation, later)).toBe(3);
    expect(await objects('evaluation')).toEqual([]);
    // La production garde tout ce que sa base référence.
    expect(await sweepFiles(databases.production, storage.spaces.production, later)).toBe(0);
    expect(await objects('production')).toHaveLength(3);
  });

  it('copie en démonstration ; la réinitialisation vide les fichiers de la démo, pas ceux de l’évaluation', async () => {
    await upload(archive());
    const copied = await request('POST', '/api/formations/togaf10/versions/0.1.0/copie-demo');
    expect(copied.statusCode).toBe(201);
    expect(await objects('demo')).toHaveLength(3);
    const evaluation = await objects('evaluation');

    await loadDemo(databases.demo, { accountsOnly: true, files: storage.spaces.demo });
    expect(await objects('demo')).toEqual([]);
    expect(await objects('evaluation')).toEqual(evaluation);
  });

  it('retire une version de l’évaluation, sans toucher à sa copie en démonstration', async () => {
    await upload(archive('0.1.0'));
    await upload(archive('0.2.0'));
    await request('POST', '/api/formations/togaf10/versions/0.2.0/copie-demo');
    const lea = await login(app, 'lea.dupont@soredi.example');
    expect(
      (await request('DELETE', '/api/formations/togaf10/versions/0.2.0', lea)).statusCode,
    ).toBe(403);

    expect((await request('DELETE', '/api/formations/togaf10/versions/0.2.0')).statusCode).toBe(
      204,
    );
    // La version précédente redevient courante ; la retirer aussi fait partir la formation.
    expect((await request('GET', '/api/formations')).json()[0]).toMatchObject({
      versionCourante: '0.1.0',
    });
    expect((await request('DELETE', '/api/formations/togaf10/versions/0.2.0')).statusCode).toBe(
      404,
    );
    expect((await request('DELETE', '/api/formations/togaf10/versions/0.1.0')).statusCode).toBe(
      204,
    );
    expect((await request('GET', '/api/formations')).json()).toEqual([]);

    // Journalisé en production ; la copie en démonstration reste.
    const logged = await databases.production.query(
      "SELECT details FROM pl_audit_log WHERE action = 'formation.remove' ORDER BY id",
    );
    expect(logged.rows.map((r) => r.details.version)).toEqual(['0.2.0', '0.1.0']);
    expect(
      (await databases.demo.query("SELECT 1 FROM pl_formations WHERE id = 'togaf10'")).rowCount,
    ).toBe(1);
    // Ses fichiers, plus référencés, partent à la purge.
    const later = new Date(Date.now() + SWEEP_GRACE_MS + 60_000);
    await sweepFiles(databases.evaluation, storage.spaces.evaluation, later);
    expect(await objects('evaluation')).toEqual([]);
    expect(await objects('demo')).toHaveLength(3);
  });

  it('refuse une archive quand aucun stockage n’est configuré', async () => {
    const bare = testApp(databases, {}, null);
    const cookie = await login(bare, BOOTSTRAP_ADMIN);
    const res = await bare.inject({
      method: 'POST',
      url: '/api/formations/import',
      headers: { cookie, 'content-type': 'application/octet-stream' },
      payload: archive(),
    });
    expect(res.statusCode).toBe(409);
    expect(res.json()).toMatchObject({ importee: false, refus: NO_STORAGE });
    expect((await databases.evaluation.query('SELECT 1 FROM pl_formations')).rowCount).toBe(0);
  });
});
