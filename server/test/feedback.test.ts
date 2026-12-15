import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import type { FastifyInstance } from 'fastify';
import type { Databases } from '../src/databases.js';
import { storeFormation } from '../src/format/store.js';
import { DELETED_ACTOR, exportUserData, purgeExpiredData } from '../src/privacy.js';
import {
  BOOTSTRAP_ADMIN,
  closeTestDatabases,
  databasesAvailable,
  login,
  openTestDatabases,
  promote,
  resetDatabases,
  testApp,
} from './helpers.js';

type Json = Record<string, any>;

/** La formation exemple réduite à un module d'une leçon. */
function formation(): Json {
  const f = JSON.parse(
    readFileSync(
      join(import.meta.dirname, '..', '..', 'fixtures', 'formations', 'togaf10-m1.formation.json'),
      'utf8',
    ),
  );
  f.modules = [
    {
      ...f.modules[0],
      activites: [
        {
          id: 'l1',
          type: 'lecon',
          titre: 'Leçon 1',
          blocs: [{ type: 'texte', markdown: 'Texte.' }],
        },
      ],
    },
  ];
  return f;
}

describe.skipIf(!databasesAvailable)('avis et signalements', () => {
  let databases: Databases;
  let app: FastifyInstance;
  let lea: string;
  let tom: string;
  let equipe: string;
  let admin: string;
  let f: Json;

  beforeAll(() => {
    databases = openTestDatabases();
  });
  afterAll(() => closeTestDatabases(databases));

  const db = () => databases.production;
  const userId = async (name: string) =>
    Number(
      (await db().query('SELECT id FROM pl_users WHERE email = $1', [`${name}@soredi.example`]))
        .rows[0].id,
    );
  const call = (
    method: 'GET' | 'PUT' | 'POST' | 'DELETE',
    url: string,
    cookie: string,
    payload?: object,
  ) => app.inject({ method, url, headers: { cookie }, ...(payload ? { payload } : {}) });
  const rate = (cookie: string, etoiles: number, commentaire = '') =>
    call('PUT', `/api/parcours/${f['id']}/avis`, cookie, { etoiles, commentaire });
  const report = (cookie: string, payload: object) =>
    call('POST', `/api/parcours/${f['id']}/signalements`, cookie, payload);
  /** Ce que l'API enregistre quand le seul module est terminé. */
  const finish = async (name: string) => {
    const id = await userId(name);
    await db().query(
      `INSERT INTO pl_activity_results (user_id, formation_id, module_id, activite_id, activite_type, status, points, attempts)
       VALUES ($1, $2, $3, 'l1', 'lecon', 'faite', 10, 1)`,
      [id, f['id'], f['modules'][0].id],
    );
    await db().query(
      'INSERT INTO pl_module_completions (user_id, formation_id, module_id, bonus) VALUES ($1, $2, $3, 50)',
      [id, f['id'], f['modules'][0].id],
    );
  };

  beforeEach(async () => {
    await resetDatabases(databases);
    app = testApp(databases);
    f = formation();
    await storeFormation(
      db(),
      {
        id: f['id'],
        version: f['version'],
        formatVersion: '1.0',
        titre: f['titre'],
        theme: f['theme'],
        source: JSON.stringify(f),
      },
      { allowReplace: false, origin: 'publication', importedBy: null, importedByLabel: 'test' },
    );
    admin = await login(app, BOOTSTRAP_ADMIN);
    for (const name of ['lea', 'tom', 'equipe']) await login(app, `${name}@soredi.example`);
    await promote(databases, 'equipe@soredi.example', 'training');
    [lea, tom, equipe] = await Promise.all(
      ['lea', 'tom', 'equipe'].map((n) => login(app, `${n}@soredi.example`)),
    );
  });

  it('note un parcours terminé, une fois par personne, modifiable', async () => {
    const before = (await call('GET', `/api/parcours/${f['id']}/avis`, lea)).json();
    expect(before).toEqual({ peutNoter: false, avis: null });
    expect((await rate(lea, 4)).statusCode).toBe(409);

    await finish('lea');
    const first = await rate(lea, 4, '  Clair et concret.  ');
    expect(first.statusCode).toBe(200);
    expect(first.json()).toMatchObject({
      etoiles: 4,
      commentaire: 'Clair et concret.',
      version: f['version'],
    });
    await rate(lea, 2, 'Finalement trop court.');
    const mine = (await call('GET', `/api/parcours/${f['id']}/avis`, lea)).json();
    expect(mine).toMatchObject({ peutNoter: true, avis: { etoiles: 2 } });
    expect(
      (await db().query('SELECT count(*)::int AS n FROM pl_formation_ratings')).rows[0].n,
    ).toBe(1);

    // Bornes : de 1 à 5 étoiles, nombres entiers.
    expect((await rate(lea, 6)).statusCode).toBe(400);
    expect((await rate(lea, 2.5)).statusCode).toBe(400);
    expect((await rate(lea, 0)).statusCode).toBe(400);
    expect((await rate(lea, 1)).statusCode).toBe(200);

    expect((await call('DELETE', `/api/parcours/${f['id']}/avis`, lea)).statusCode).toBe(204);
    expect((await call('GET', `/api/parcours/${f['id']}/avis`, lea)).json().avis).toBeNull();
  });

  it('l’équipe formation lit les avis sans leurs auteurs ; la moyenne s’affiche à partir de 5 avis', async () => {
    const names = ['lea', 'tom', 'a1', 'a2', 'a3'];
    for (const n of names.slice(2)) await login(app, `${n}@soredi.example`);
    const cookies = await Promise.all(names.map((n) => login(app, `${n}@soredi.example`)));
    for (const n of names) await finish(n);
    const stars = [5, 4, 4, 3, 5];
    for (let i = 0; i < 4; i++) await rate(cookies[i]!, stars[i]!, i === 0 ? 'Très bien.' : '');
    expect((await call('GET', '/api/parcours', lea)).json()[0].avis).toBeUndefined();
    await rate(cookies[4]!, stars[4]!);
    expect((await call('GET', '/api/parcours', lea)).json()[0].avis).toEqual({
      moyenne: 4.2,
      nombre: 5,
    });

    expect((await call('GET', '/api/avis', lea)).statusCode).toBe(403);
    const list = (await call('GET', '/api/avis', equipe)).json();
    expect(list).toEqual([
      expect.objectContaining({
        formationId: f['id'],
        nombre: 5,
        moyenne: 4.2,
        repartition: [0, 0, 1, 2, 2],
      }),
    ]);
    const detail = (await call('GET', `/api/avis/${f['id']}`, equipe)).json();
    expect(detail.avis).toHaveLength(5);
    expect(JSON.stringify(detail)).not.toMatch(/lea|tom|soredi/);
  });

  it('signale un problème, que l’équipe formation traite et dont l’auteur suit la réponse', async () => {
    const moduleId = f['modules'][0].id;
    const sent = await report(lea, {
      module: moduleId,
      activite: 'l1',
      categorie: 'erreur',
      description: 'La date citée est fausse.',
      contexte: { navigateur: 'Firefox 140', ecran: '390×844', theme: 'sombre' },
    });
    expect(sent.statusCode).toBe(201);
    expect(sent.json()).toMatchObject({
      formationTitre: f['titre'],
      activiteTitre: 'Leçon 1',
      statut: 'nouveau',
    });
    expect(sent.json().auteur).toBeUndefined();

    // Activité inconnue, catégorie inconnue, description vide, contexte inattendu.
    expect(
      (
        await report(lea, {
          activite: 'zz',
          module: moduleId,
          categorie: 'erreur',
          description: 'x',
        })
      ).statusCode,
    ).toBe(404);
    expect((await report(lea, { categorie: 'bug', description: 'x' })).statusCode).toBe(400);
    expect((await report(lea, { categorie: 'autre', description: '   ' })).statusCode).toBe(400);
    expect(
      (await report(lea, { categorie: 'autre', description: 'x', contexte: { ip: '1' } }))
        .statusCode,
    ).toBe(400);

    expect((await call('GET', '/api/signalements', lea)).statusCode).toBe(403);
    const queue = (await call('GET', '/api/signalements', equipe)).json();
    expect(queue.compteurs).toEqual({ nouveau: 1, en_cours: 0, corrige: 0, rejete: 0 });
    expect(queue.signalements[0]).toMatchObject({
      auteur: 'lea',
      contexte: { navigateur: 'Firefox 140' },
    });
    const id = queue.signalements[0].id;

    // Une décision s'explique.
    expect(
      (await call('PUT', `/api/signalements/${id}`, equipe, { statut: 'corrige' })).statusCode,
    ).toBe(400);
    const done = await call('PUT', `/api/signalements/${id}`, equipe, {
      statut: 'corrige',
      reponse: 'Date corrigée dans la version 1.0.1.',
    });
    expect(done.json()).toMatchObject({ statut: 'corrige', traitePar: 'equipe' });
    const mine = (await call('GET', '/api/signalements/mes', lea)).json();
    expect(mine).toMatchObject([
      { statut: 'corrige', reponse: 'Date corrigée dans la version 1.0.1.' },
    ]);
    expect((await call('GET', '/api/signalements/mes', tom)).json()).toEqual([]);
    expect(
      (await call('GET', '/api/signalements?statut=nouveau', equipe)).json().signalements,
    ).toEqual([]);

    const log = await db().query(
      "SELECT action, details FROM pl_audit_log WHERE action = 'report.update'",
    );
    expect(log.rows).toEqual([
      {
        action: 'report.update',
        details: { signalement: id, formation: f['id'], statut: 'corrige' },
      },
    ]);
  });

  it('exporte, anonymise et purge avec les données personnelles', async () => {
    await finish('lea');
    await rate(lea, 5, 'Parfait.');
    await report(lea, { categorie: 'autre', description: 'Une faute de frappe.' });
    const data = await exportUserData(db(), await userId('lea'));
    expect(data!['avis']).toMatchObject([{ etoiles: 5, commentaire: 'Parfait.' }]);
    expect(data!['signalements']).toMatchObject([{ categorie: 'autre', statut: 'nouveau' }]);

    expect((await call('DELETE', `/api/users/${await userId('lea')}`, admin)).statusCode).toBe(204);
    expect(
      (await db().query('SELECT count(*)::int AS n FROM pl_formation_ratings')).rows[0].n,
    ).toBe(0);
    const queue = (await call('GET', '/api/signalements', equipe)).json();
    expect(queue.signalements[0].auteur).toBe(DELETED_ACTOR);

    // Un signalement traité suit la durée de conservation des demandes (36 mois par défaut).
    await db().query(
      "UPDATE pl_issue_reports SET status = 'rejete', updated_at = now() - interval '37 months'",
    );
    expect((await purgeExpiredData(db())).signalements).toBe(1);
  });
});
