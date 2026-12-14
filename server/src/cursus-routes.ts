import type { FastifyInstance, FastifyReply } from 'fastify';
import type pg from 'pg';
import { z } from 'zod';
import {
  CURSUS_ID_PATTERN,
  MAX_CURSUS_STEPS,
  MAX_CURSUS_TEXT,
  MAX_CURSUS_TITLE,
  cursusProblems,
  cursusView,
  toCursusFile,
  type CursusCard,
  type CursusImportReport,
  type CursusDefinition,
  type CursusStepInput,
  type CursusView,
  type FormationFacts,
} from '../../shared/cursus.js';
import { hasRole } from '../../shared/roles.js';
import { audit } from './audit.js';
import { requireAuth, requireRole, type RequestContext } from './context.js';
import { parseCursusFile } from './cursus-file.js';
import { auditLabel } from './formation-routes.js';
import { allCurrentFormations } from './learning/content.js';
import { formationProgress } from './learning/progress.js';

const slug = z.string().regex(CURSUS_ID_PATTERN).max(64);
const cursusParam = z.object({ id: slug });

const stepBody = z.object({
  formation: slug,
  titre: z.string().trim().min(1).max(MAX_CURSUS_TITLE),
  resume: z.string().trim().max(MAX_CURSUS_TEXT).default(''),
  prerequis: z.array(slug).max(MAX_CURSUS_STEPS).default([]),
});
const cursusBody = z.object({
  titre: z.string().trim().min(1).max(MAX_CURSUS_TITLE),
  resume: z.string().trim().max(MAX_CURSUS_TEXT).default(''),
  public: z.string().trim().max(MAX_CURSUS_TEXT).default(''),
  publie: z.boolean().default(false),
  etapes: z.array(stepBody).min(1).max(MAX_CURSUS_STEPS),
});

const importBody = z.object({ contenu: z.string(), appliquer: z.boolean().default(false) });

const invalid = (reply: FastifyReply, message: string, problemes: string[] = []) =>
  reply.code(400).send({ error: 'invalid', message, problemes });
const notFound = (reply: FastifyReply) =>
  reply.code(404).send({ error: 'not_found', message: 'Cursus introuvable.' });

const isTeam = (ctx: RequestContext) => hasRole(ctx.actor.role, 'training');
const actor = (ctx: RequestContext) => ({ actorId: ctx.actor.id, actorLabel: auditLabel(ctx) });

interface CursusRow {
  id: string;
  title: string;
  summary: string;
  audience: string;
  published: boolean;
  steps: CursusStepInput[];
}

const toDefinition = (row: CursusRow): CursusDefinition => ({
  id: row.id,
  titre: row.title,
  resume: row.summary,
  public: row.audience,
  publie: row.published,
  etapes: row.steps,
});

async function readCursus(db: pg.Pool, id?: string): Promise<CursusDefinition[]> {
  const res = await db.query<CursusRow>(
    `SELECT id, title, summary, audience, published, steps FROM pl_cursus
      ${id ? 'WHERE id = $1' : ''} ORDER BY title`,
    id ? [id] : [],
  );
  return res.rows.map(toDefinition);
}

/**
 * Ce que l'apprenant a fait des formations publiées de l'espace qu'un cursus cite. Une
 * formation absente de la carte n'est pas publiée : l'étape est « bientôt disponible ».
 */
async function formationFacts(
  db: pg.Pool,
  userId: number,
  wanted: ReadonlySet<string>,
): Promise<Map<string, FormationFacts>> {
  const facts = new Map<string, FormationFacts>();
  for (const formation of await allCurrentFormations(db)) {
    if (!wanted.has(formation.id)) continue;
    const progress = await formationProgress(db, userId, formation);
    const modules = Object.values(progress.modules);
    const started =
      progress.points > 0 ||
      Object.values(progress.activites).some((byActivity) =>
        Object.values(byActivity).some((a) => a.statut !== 'a-faire'),
      );
    facts.set(formation.id, {
      titre: formation['titre'],
      modulesTotal: modules.length,
      modulesTermines: modules.filter((m) => m.termine).length,
      commencee: started,
      terminee: progress.terminee,
      dureeEstimeeMinutes: formation['dureeEstimeeMinutes'],
    });
  }
  return facts;
}

/**
 * Cursus : lecture pour tout compte connecté (cursus publiés, avec sa progression) ;
 * création, modification et suppression par l'équipe formation, dans l'espace actif.
 */
export function registerCursusRoutes(app: FastifyInstance): void {
  const auth = { preHandler: requireAuth };
  const team = { preHandler: requireRole('training') };

  app.get('/api/cursus', auth, async (request): Promise<CursusCard[]> => {
    const ctx = request.auth!;
    const list = (await readCursus(ctx.db)).filter((c) => c.publie || isTeam(ctx));
    const wanted = new Set(list.flatMap((c) => c.etapes.map((s) => s.formation)));
    const facts = await formationFacts(ctx.db, ctx.actor.id, wanted);
    return list.map((c) => {
      const view = cursusView(c, facts);
      return {
        id: c.id,
        titre: c.titre,
        resume: c.resume,
        publie: c.publie,
        total: view.total,
        terminees: view.terminees,
        disponibles: view.etapes.filter((s) => s.disponible).length,
      };
    });
  });

  app.get('/api/cursus/:id', auth, async (request, reply): Promise<CursusView | void> => {
    const ctx = request.auth!;
    const p = cursusParam.safeParse(request.params);
    if (!p.success) return notFound(reply);
    const [def] = await readCursus(ctx.db, p.data.id);
    if (!def || (!def.publie && !isTeam(ctx))) return notFound(reply);
    const wanted = new Set(def.etapes.map((s) => s.formation));
    return cursusView(def, await formationFacts(ctx.db, ctx.actor.id, wanted));
  });

  app.get('/api/cursus/:id/definition', team, async (request, reply) => {
    const ctx = request.auth!;
    const p = cursusParam.safeParse(request.params);
    if (!p.success) return notFound(reply);
    const [def] = await readCursus(ctx.db, p.data.id);
    return def ?? notFound(reply);
  });

  app.get('/api/cursus/:id/export', team, async (request, reply) => {
    const ctx = request.auth!;
    const p = cursusParam.safeParse(request.params);
    if (!p.success) return notFound(reply);
    const [def] = await readCursus(ctx.db, p.data.id);
    if (!def) return notFound(reply);
    return reply
      .header('content-type', 'application/json; charset=utf-8')
      .header('content-disposition', `attachment; filename="${def.id}.cursus.json"`)
      .send(JSON.stringify(toCursusFile(def), null, 2) + '\n');
  });

  /**
   * Import d'un fichier de cursus dans l'espace actif : vérification, puis application.
   * Un nouveau cursus arrive en brouillon ; un cursus existant est remplacé et garde son
   * état de publication.
   */
  app.post('/api/cursus/import', team, async (request, reply) => {
    const ctx = request.auth!;
    const body = importBody.safeParse(request.body);
    if (!body.success) return invalid(reply, 'Requête invalide.');
    const { file, problemes } = parseCursusFile(body.data.contenu);
    const [existing] = file ? await readCursus(ctx.db, file.id) : [];
    const published = new Set((await allCurrentFormations(ctx.db)).map((f) => f.id));
    const report: CursusImportReport = {
      applied: false,
      problemes,
      cursus: file ? { id: file.id, titre: file.titre, etapes: file.etapes.length } : null,
      remplace: existing ? { titre: existing.titre, publie: existing.publie } : null,
      aVenir: file
        ? file.etapes.filter((s) => !published.has(s.formation)).map((s) => s.titre)
        : [],
      publie: existing?.publie ?? false,
    };
    if (!body.data.appliquer) return report;
    if (!file) return reply.code(422).send(report);
    await ctx.db.query(
      `INSERT INTO pl_cursus (id, title, summary, audience, published, steps)
       VALUES ($1, $2, $3, $4, false, $5)
       ON CONFLICT (id) DO UPDATE SET title = $2, summary = $3, audience = $4, steps = $5,
         updated_at = now()`,
      [file.id, file.titre, file.resume, file.public, JSON.stringify(file.etapes)],
    );
    await audit(ctx.db, {
      ...actor(ctx),
      action: 'cursus.import',
      details: { id: file.id, etapes: file.etapes.length, remplace: Boolean(existing) },
    });
    return { ...report, applied: true };
  });

  app.put('/api/cursus/:id', team, async (request, reply) => {
    const ctx = request.auth!;
    const p = cursusParam.safeParse(request.params);
    if (!p.success) return invalid(reply, 'Identifiant de cursus invalide.');
    const body = cursusBody.safeParse(request.body);
    if (!body.success) return invalid(reply, 'Cursus incomplet ou invalide.');
    const problems = cursusProblems(body.data.etapes);
    if (problems.length) return invalid(reply, problems.join(' '), problems);
    const b = body.data;
    const res = await ctx.db.query<{ created: boolean }>(
      `INSERT INTO pl_cursus (id, title, summary, audience, published, steps)
       VALUES ($1, $2, $3, $4, $5, $6)
       ON CONFLICT (id) DO UPDATE SET title = $2, summary = $3, audience = $4, published = $5,
         steps = $6, updated_at = now()
       RETURNING (xmax = 0) AS created`,
      [p.data.id, b.titre, b.resume, b.public, b.publie, JSON.stringify(b.etapes)],
    );
    const created = res.rows[0]!.created;
    await audit(ctx.db, {
      ...actor(ctx),
      action: created ? 'cursus.create' : 'cursus.update',
      details: { id: p.data.id, publie: b.publie, etapes: b.etapes.length },
    });
    const [def] = await readCursus(ctx.db, p.data.id);
    return reply.code(created ? 201 : 200).send(def);
  });

  app.delete('/api/cursus/:id', team, async (request, reply) => {
    const ctx = request.auth!;
    const p = cursusParam.safeParse(request.params);
    if (!p.success) return notFound(reply);
    const res = await ctx.db.query('DELETE FROM pl_cursus WHERE id = $1', [p.data.id]);
    if (!res.rowCount) return notFound(reply);
    await audit(ctx.db, { ...actor(ctx), action: 'cursus.delete', details: { id: p.data.id } });
    return reply.code(204).send();
  });
}
