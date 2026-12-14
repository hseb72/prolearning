import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import type { FastifyInstance } from 'fastify';
import type { Databases } from '../src/databases.js';
import { storeFormation } from '../src/format/store.js';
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

/** Une formation d'un module d'une leçon, sous l'identifiant demandé. */
function formation(id: string, titre: string): Json {
  const f = JSON.parse(
    readFileSync(
      join(import.meta.dirname, '..', '..', 'fixtures', 'formations', 'togaf10-m1.formation.json'),
      'utf8',
    ),
  );
  f.id = id;
  f.titre = titre;
  f.modules = [
    {
      ...f.modules[0],
      activites: [
        { id: 'l1', type: 'lecon', titre: 'Leçon', blocs: [{ type: 'texte', markdown: 'Texte.' }] },
      ],
    },
  ];
  return f;
}

const step = (formation: string, prerequis: string[] = []) => ({
  formation,
  titre: `Prévu : ${formation}`,
  resume: '',
  prerequis,
});

const cyber = {
  titre: 'Cybersécurité',
  resume: 'Du socle à la réponse aux incidents.',
  public: 'Équipes techniques',
  publie: true,
  etapes: [
    step('cyber-fondamentaux'),
    step('cyber-reseaux', ['cyber-fondamentaux']),
    step('cyber-identites', ['cyber-fondamentaux']),
    step('cyber-applications', ['cyber-reseaux', 'cyber-identites']),
  ],
};

describe.skipIf(!databasesAvailable)('cursus', () => {
  let databases: Databases;
  let app: FastifyInstance;
  let lea: string;
  let equipe: string;

  beforeAll(() => {
    databases = openTestDatabases();
  });
  afterAll(() => closeTestDatabases(databases));

  const db = () => databases.production;
  const call = (
    method: 'GET' | 'PUT' | 'POST' | 'DELETE',
    url: string,
    cookie: string,
    payload?: object,
  ) => app.inject({ method, url, headers: { cookie }, ...(payload ? { payload } : {}) });
  const publish = async (id: string, titre: string) => {
    const f = formation(id, titre);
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
    return f;
  };
  /** Ce que l'API enregistre quand le seul module de la formation est terminé. */
  const finish = async (formationId: string) => {
    const user = (await db().query("SELECT id FROM pl_users WHERE email = 'lea@soredi.example'"))
      .rows[0].id;
    await db().query(
      `INSERT INTO pl_activity_results (user_id, formation_id, module_id, activite_id, activite_type, status, points, attempts)
       VALUES ($1, $2, 'm1-pourquoi-ae', 'l1', 'lecon', 'faite', 10, 1)`,
      [user, formationId],
    );
    await db().query(
      `INSERT INTO pl_module_completions (user_id, formation_id, module_id, bonus)
       VALUES ($1, $2, 'm1-pourquoi-ae', 50)`,
      [user, formationId],
    );
  };

  beforeEach(async () => {
    await resetDatabases(databases);
    app = testApp(databases);
    await login(app, BOOTSTRAP_ADMIN);
    for (const name of ['lea', 'equipe']) await login(app, `${name}@soredi.example`);
    await promote(databases, 'equipe@soredi.example', 'training');
    [lea, equipe] = await Promise.all(
      ['lea', 'equipe'].map((n) => login(app, `${n}@soredi.example`)),
    );
  });

  it('se crée, se modifie et se supprime par l’équipe formation, journalisé', async () => {
    expect((await call('PUT', '/api/cursus/cyber', lea, cyber)).statusCode).toBe(403);
    const created = await call('PUT', '/api/cursus/cyber', equipe, cyber);
    expect(created.statusCode).toBe(201);
    expect(created.json()).toMatchObject({ id: 'cyber', titre: 'Cybersécurité', publie: true });
    const updated = await call('PUT', '/api/cursus/cyber', equipe, { ...cyber, publie: false });
    expect(updated.statusCode).toBe(200);
    expect((await call('GET', '/api/cursus/cyber/definition', equipe)).json().publie).toBe(false);
    expect((await call('GET', '/api/cursus/cyber/definition', lea)).statusCode).toBe(403);
    expect((await call('DELETE', '/api/cursus/cyber', equipe)).statusCode).toBe(204);
    expect((await call('DELETE', '/api/cursus/cyber', equipe)).statusCode).toBe(404);
    const actions = (
      await db().query("SELECT action FROM pl_audit_log WHERE action LIKE 'cursus.%' ORDER BY id")
    ).rows.map((r) => r.action);
    expect(actions).toEqual(['cursus.create', 'cursus.update', 'cursus.delete']);
  });

  const importFile = (cookie: string, file: unknown, appliquer = false) =>
    call('POST', '/api/cursus/import', cookie, {
      contenu: typeof file === 'string' ? file : JSON.stringify(file),
      appliquer,
    });

  it('s’exporte et se réimporte à l’identique ; un nouveau cursus arrive en brouillon', async () => {
    await call('PUT', '/api/cursus/cyber', equipe, cyber);
    await publish('cyber-fondamentaux', 'Fondamentaux de la cybersécurité');
    const exported = await call('GET', '/api/cursus/cyber/export', equipe);
    expect(exported.statusCode).toBe(200);
    expect(exported.headers['content-disposition']).toBe(
      'attachment; filename="cyber.cursus.json"',
    );
    const file = exported.json();
    expect(file).toEqual({
      format: '3s-cursus',
      formatVersion: '1.0',
      id: 'cyber',
      titre: cyber.titre,
      resume: cyber.resume,
      public: cyber.public,
      etapes: cyber.etapes,
    });
    expect((await call('GET', '/api/cursus/cyber/export', lea)).statusCode).toBe(403);
    await call('DELETE', '/api/cursus/cyber', equipe);

    // Vérification : rien n'est enregistré.
    const report = (await importFile(equipe, exported.body)).json();
    expect(report).toEqual({
      applied: false,
      problemes: [],
      cursus: { id: 'cyber', titre: 'Cybersécurité', etapes: 4 },
      remplace: null,
      aVenir: ['Prévu : cyber-reseaux', 'Prévu : cyber-identites', 'Prévu : cyber-applications'],
      publie: false,
    });
    expect((await call('GET', '/api/cursus/cyber/definition', equipe)).statusCode).toBe(404);

    const applied = await importFile(equipe, exported.body, true);
    expect(applied.json()).toMatchObject({ applied: true, publie: false });
    expect((await call('GET', '/api/cursus/cyber/definition', equipe)).json()).toEqual({
      id: 'cyber',
      ...cyber,
      publie: false,
    });
    const audit = await db().query(
      "SELECT details FROM pl_audit_log WHERE action = 'cursus.import'",
    );
    expect(audit.rows.map((r) => r.details)).toEqual([{ id: 'cyber', etapes: 4, remplace: false }]);
  });

  it('remplace un cursus existant à l’import, en gardant son état de publication', async () => {
    await call('PUT', '/api/cursus/cyber', equipe, cyber);
    const file = (await call('GET', '/api/cursus/cyber/export', equipe)).json();
    const changed = { ...file, titre: 'Cybersécurité, édition 2027' };
    expect((await importFile(equipe, changed)).json()).toMatchObject({
      remplace: { titre: 'Cybersécurité', publie: true },
      publie: true,
    });
    expect((await importFile(equipe, changed, true)).statusCode).toBe(200);
    expect((await call('GET', '/api/cursus/cyber/definition', equipe)).json()).toMatchObject({
      titre: 'Cybersécurité, édition 2027',
      publie: true,
    });
  });

  it('refuse un fichier de cursus invalide et dit pourquoi, sans rien enregistrer', async () => {
    const file = {
      format: '3s-cursus',
      formatVersion: '1.0',
      id: 'cyber',
      titre: 'Cybersécurité',
      resume: '',
      public: '',
      etapes: cyber.etapes,
    };
    const problems = async (content: unknown) =>
      (await importFile(equipe, content)).json().problemes;
    expect(await problems('{ pas du json')).toEqual(["Le fichier n'est pas un JSON valide."]);
    expect(await problems({ ...file, format: '3s-formation' })).toEqual([
      "format : « 3s-cursus » attendu ; ce fichier n'est pas un cursus.",
    ]);
    expect(await problems({ ...file, formatVersion: '2.0' })).toEqual([
      'formatVersion : seule la version « 1.0 » est lue.',
    ]);
    const { titre: _titre, ...withoutTitle } = file;
    expect(await problems(withoutTitle)).toEqual(['titre : champ obligatoire absent.']);
    expect(await problems({ ...file, id: 'Pas_Bon' })).toEqual([
      'id : identifiant invalide (lettres minuscules, chiffres et tirets).',
    ]);
    expect(await problems({ ...file, publie: true })).toEqual([
      'le fichier : champ inconnu « publie ».',
    ]);
    expect(await problems({ ...file, etapes: [step('a', ['b']), step('b', ['a'])] })).toEqual([
      'Les prérequis forment une boucle : « a » → « b » → « a ».',
    ]);
    const refused = await importFile(equipe, { ...file, etapes: [] }, true);
    expect(refused.statusCode).toBe(422);
    expect(refused.json()).toMatchObject({
      applied: false,
      problemes: ['etapes : au moins 1 élément attendu.'],
    });
    expect((await importFile(lea, file)).statusCode).toBe(403);
    expect((await db().query('SELECT count(*)::int AS n FROM pl_cursus')).rows[0].n).toBe(0);
  });

  it('lit le cursus Cybersécurité livré dans fixtures/cursus/', async () => {
    const content = readFileSync(
      join(import.meta.dirname, '..', '..', 'fixtures', 'cursus', 'cybersecurite.cursus.json'),
      'utf8',
    );
    const report = (await importFile(equipe, content)).json();
    expect(report.problemes).toEqual([]);
    expect(report.cursus).toMatchObject({ id: 'cybersecurite', etapes: 11 });
  });

  it('refuse un cursus incohérent et dit pourquoi', async () => {
    const loop = {
      ...cyber,
      etapes: [step('a', ['b']), step('b', ['a'])],
    };
    const res = await call('PUT', '/api/cursus/boucle', equipe, loop);
    expect(res.statusCode).toBe(400);
    expect(res.json().problemes).toEqual([
      'Les prérequis forment une boucle : « a » → « b » → « a ».',
    ]);
    const unknown = await call('PUT', '/api/cursus/x', equipe, {
      ...cyber,
      etapes: [step('a', ['inconnue'])],
    });
    expect(unknown.json().message).toContain('« inconnue »');
    expect((await call('PUT', '/api/cursus/x', equipe, { ...cyber, etapes: [] })).statusCode).toBe(
      400,
    );
    expect((await call('PUT', '/api/cursus/Pas_Bon', equipe, cyber)).statusCode).toBe(400);
    expect((await db().query('SELECT count(*)::int AS n FROM pl_cursus')).rows[0].n).toBe(0);
  });

  it('montre à l’apprenant les cursus publiés, avec l’état de chaque étape', async () => {
    await call('PUT', '/api/cursus/cyber', equipe, cyber);
    await call('PUT', '/api/cursus/brouillon', equipe, {
      ...cyber,
      titre: 'Brouillon',
      publie: false,
    });
    await publish('cyber-fondamentaux', 'Fondamentaux de la cybersécurité');
    await publish('cyber-reseaux', 'Réseaux et protocoles');

    expect((await call('GET', '/api/cursus', lea)).json()).toEqual([
      {
        id: 'cyber',
        titre: 'Cybersécurité',
        resume: 'Du socle à la réponse aux incidents.',
        publie: true,
        total: 4,
        terminees: 0,
        disponibles: 2,
      },
    ]);
    expect((await call('GET', '/api/cursus', equipe)).json()).toHaveLength(2);
    expect((await call('GET', '/api/cursus/brouillon', lea)).statusCode).toBe(404);
    expect((await call('GET', '/api/cursus/brouillon', equipe)).statusCode).toBe(200);

    let view = (await call('GET', '/api/cursus/cyber', lea)).json();
    const status = () => view.etapes.map((s: Json) => [s.formation, s.statut, s.titre]);
    expect(status()).toEqual([
      ['cyber-fondamentaux', 'prete', 'Fondamentaux de la cybersécurité'],
      ['cyber-reseaux', 'a-venir', 'Réseaux et protocoles'],
      ['cyber-identites', 'bientot', 'Prévu : cyber-identites'],
      ['cyber-applications', 'bientot', 'Prévu : cyber-applications'],
    ]);
    expect(view.niveaux).toEqual([
      ['cyber-fondamentaux'],
      ['cyber-reseaux', 'cyber-identites'],
      ['cyber-applications'],
    ]);

    await finish('cyber-fondamentaux');
    view = (await call('GET', '/api/cursus/cyber', lea)).json();
    expect(status().map((s: string[]) => s[1])).toEqual([
      'terminee',
      'prete',
      'bientot',
      'bientot',
    ]);
    expect(view.etapes[1].suivante).toBe(true);
    expect(view).toMatchObject({ terminees: 1, total: 4, termine: false });
  });

  it('donne le badge « Cursus terminé » quand toutes ses formations sont finies', async () => {
    await call('PUT', '/api/cursus/court', equipe, {
      ...cyber,
      etapes: [step('cyber-fondamentaux'), step('cyber-reseaux', ['cyber-fondamentaux'])],
    });
    await publish('cyber-fondamentaux', 'Fondamentaux');
    await publish('cyber-reseaux', 'Réseaux');
    await finish('cyber-fondamentaux');
    expect((await call('GET', '/api/parcours/profil', lea)).json().badges).not.toContain(
      'cursus-termine',
    );
    await finish('cyber-reseaux');
    expect((await call('GET', '/api/parcours/profil', lea)).json().badges).toContain(
      'cursus-termine',
    );
    expect((await call('GET', '/api/cursus/court', lea)).json().termine).toBe(true);
  });
});
