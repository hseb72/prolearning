import type { FastifyInstance, FastifyReply } from 'fastify';
import type pg from 'pg';
import { z } from 'zod';
import {
  MAX_FEEDBACK_TEXT,
  MAX_REPORTS_PER_DAY,
  MAX_STARS,
  MIN_STARS,
  REPORT_CATEGORIES,
  REPORT_STATUSES,
  type MyRating,
  type MyRatingResponse,
  type RatingDetail,
  type RatingEntry,
  type RatingSummary,
  type ReportCounts,
  type ReportView,
} from '../../shared/feedback.js';
import { audit } from './audit.js';
import { requireAuth, requireRole } from './context.js';
import { allCurrentFormations, currentFormation, type RawFormation } from './learning/content.js';
import { formationProgress } from './learning/progress.js';
import { DELETED_ACTOR } from './privacy.js';

const slug = z
  .string()
  .regex(/^[a-z0-9]+(-[a-z0-9]+)*$/)
  .max(64);
const formationParam = z.object({ formation: slug });
const text = (max: number) => z.string().trim().max(max);

const ratingBody = z.object({
  etoiles: z.number().int().min(MIN_STARS).max(MAX_STARS),
  commentaire: text(MAX_FEEDBACK_TEXT).default(''),
});

const short = z.string().trim().max(200).optional();
const reportBody = z.object({
  module: slug.optional(),
  activite: slug.optional(),
  categorie: z.enum(REPORT_CATEGORIES),
  description: text(MAX_FEEDBACK_TEXT).min(1),
  contexte: z.object({ navigateur: short, ecran: short, theme: short }).strict().default({}),
});

const reportUpdate = z.object({
  statut: z.enum(REPORT_STATUSES),
  reponse: text(MAX_FEEDBACK_TEXT).default(''),
});

const notFound = (reply: FastifyReply, message: string) =>
  reply.code(404).send({ error: 'not_found', message });
const invalid = (reply: FastifyReply, message: string) =>
  reply.code(400).send({ error: 'invalid', message });

interface RatingRow {
  stars: number;
  comment: string;
  formation_version: string;
  updated_at: Date;
}

function toMyRating(row: RatingRow): MyRating {
  return {
    etoiles: row.stars,
    commentaire: row.comment,
    version: row.formation_version,
    misAJourLe: row.updated_at.toISOString(),
  };
}

/** Moyenne et répartition des avis de chaque parcours de l'espace (même ceux sans avis). */
export async function ratingSummaries(
  db: pg.Pool,
  formations: RawFormation[],
): Promise<RatingSummary[]> {
  const res = await db.query<{ formation_id: string; stars: number; n: number; last: Date }>(
    `SELECT formation_id, stars, count(*)::int AS n, max(updated_at) AS last
       FROM pl_formation_ratings GROUP BY formation_id, stars`,
  );
  return formations.map((f) => {
    const repartition = Array.from({ length: MAX_STARS - MIN_STARS + 1 }, () => 0);
    let last: Date | null = null;
    for (const row of res.rows.filter((r) => r.formation_id === f.id)) {
      repartition[row.stars - MIN_STARS] = row.n;
      if (!last || row.last > last) last = row.last;
    }
    const nombre = repartition.reduce((a, b) => a + b, 0);
    const total = repartition.reduce((sum, n, i) => sum + n * (i + MIN_STARS), 0);
    return {
      formationId: f.id,
      formationTitre: f['titre'] as string,
      nombre,
      moyenne: nombre ? Math.round((total / nombre) * 10) / 10 : null,
      repartition,
      dernierAvisLe: last?.toISOString() ?? null,
    };
  });
}

const SELECT_REPORT = `SELECT r.id::int, r.formation_id, r.formation_title, r.formation_version,
    r.module_id, r.module_title, r.activite_id, r.activite_title, r.category, r.description,
    r.context, r.status, r.response, r.created_at, r.updated_at, r.reporter_id,
    a.display_name AS reporter_name, h.display_name AS handler_name
  FROM pl_issue_reports r
  LEFT JOIN pl_users a ON a.id = r.reporter_id
  LEFT JOIN pl_users h ON h.id = r.handled_by`;

interface ReportRow {
  id: number;
  formation_id: string;
  formation_title: string;
  formation_version: string;
  module_id: string | null;
  module_title: string;
  activite_id: string | null;
  activite_title: string;
  category: ReportView['categorie'];
  description: string;
  context: ReportView['contexte'];
  status: ReportView['statut'];
  response: string;
  created_at: Date;
  updated_at: Date;
  reporter_id: string | null;
  reporter_name: string | null;
  handler_name: string | null;
}

function toReport(row: ReportRow, forTeam: boolean): ReportView {
  return {
    id: row.id,
    formationId: row.formation_id,
    formationTitre: row.formation_title,
    version: row.formation_version,
    moduleId: row.module_id,
    moduleTitre: row.module_title,
    activiteId: row.activite_id,
    activiteTitre: row.activite_title,
    categorie: row.category,
    description: row.description,
    statut: row.status,
    reponse: row.response,
    creeLe: row.created_at.toISOString(),
    misAJourLe: row.updated_at.toISOString(),
    ...(forTeam
      ? {
          auteur: row.reporter_name ?? DELETED_ACTOR,
          contexte: row.context ?? {},
          traitePar: row.handler_name,
        }
      : {}),
  };
}

/**
 * Avis et signalements sur les parcours en ligne. L'apprenant note un parcours terminé et
 * signale un problème rencontré ; l'équipe formation lit les avis (sans leurs auteurs) et
 * traite les signalements. Tout se passe dans la base de l'espace actif.
 */
export function registerFeedbackRoutes(app: FastifyInstance): void {
  const auth = { preHandler: requireAuth };
  const team = { preHandler: requireRole('training') };

  // ── Avis de l'apprenant ──────────────────────────────────────────────────────
  app.get('/api/parcours/:formation/avis', auth, async (request, reply) => {
    const ctx = request.auth!;
    const params = formationParam.safeParse(request.params);
    const formation = params.success ? await currentFormation(ctx.db, params.data.formation) : null;
    if (!formation) return notFound(reply, 'Parcours introuvable.');
    const progress = await formationProgress(ctx.db, ctx.actor.id, formation);
    const res = await ctx.db.query<RatingRow>(
      `SELECT stars, comment, formation_version, updated_at FROM pl_formation_ratings
        WHERE user_id = $1 AND formation_id = $2`,
      [ctx.actor.id, formation.id],
    );
    const response: MyRatingResponse = {
      peutNoter: progress.terminee,
      avis: res.rows[0] ? toMyRating(res.rows[0]) : null,
    };
    return response;
  });

  app.put('/api/parcours/:formation/avis', auth, async (request, reply) => {
    const ctx = request.auth!;
    const params = formationParam.safeParse(request.params);
    const body = ratingBody.safeParse(request.body);
    if (!params.success || !body.success) {
      return invalid(
        reply,
        `Note de ${MIN_STARS} à ${MAX_STARS} étoiles, commentaire de ${MAX_FEEDBACK_TEXT} caractères au plus.`,
      );
    }
    const formation = await currentFormation(ctx.db, params.data.formation);
    if (!formation) return notFound(reply, 'Parcours introuvable.');
    const progress = await formationProgress(ctx.db, ctx.actor.id, formation);
    if (!progress.terminee) {
      return reply.code(409).send({
        error: 'not_finished',
        message: 'Vous pourrez donner votre avis une fois le parcours terminé.',
      });
    }
    const res = await ctx.db.query<RatingRow>(
      `INSERT INTO pl_formation_ratings (user_id, formation_id, formation_version, stars, comment)
       VALUES ($1, $2, $3, $4, $5)
       ON CONFLICT (user_id, formation_id) DO UPDATE
         SET formation_version = $3, stars = $4, comment = $5, updated_at = now()
       RETURNING stars, comment, formation_version, updated_at`,
      [ctx.actor.id, formation.id, formation.version, body.data.etoiles, body.data.commentaire],
    );
    return toMyRating(res.rows[0]!);
  });

  app.delete('/api/parcours/:formation/avis', auth, async (request, reply) => {
    const ctx = request.auth!;
    const params = formationParam.safeParse(request.params);
    if (!params.success) return notFound(reply, 'Parcours introuvable.');
    await ctx.db.query(
      'DELETE FROM pl_formation_ratings WHERE user_id = $1 AND formation_id = $2',
      [ctx.actor.id, params.data.formation],
    );
    return reply.code(204).send();
  });

  // ── Avis, pour l'équipe formation ────────────────────────────────────────────
  app.get('/api/avis', team, async (request) => {
    const db = request.auth!.db;
    return ratingSummaries(db, await allCurrentFormations(db));
  });

  app.get('/api/avis/:formation', team, async (request, reply) => {
    const db = request.auth!.db;
    const params = formationParam.safeParse(request.params);
    const formation = params.success ? await currentFormation(db, params.data.formation) : null;
    if (!formation) return notFound(reply, 'Parcours introuvable.');
    const [summary] = await ratingSummaries(db, [formation]);
    // Sans nom ni identifiant : l'équipe formation lit ce qui est dit, pas qui le dit.
    const rows = await db.query<RatingRow>(
      `SELECT stars, comment, formation_version, updated_at FROM pl_formation_ratings
        WHERE formation_id = $1 ORDER BY updated_at DESC`,
      [formation.id],
    );
    const avis: RatingEntry[] = rows.rows.map((r) => ({
      etoiles: r.stars,
      commentaire: r.comment,
      version: r.formation_version,
      le: r.updated_at.toISOString(),
    }));
    const detail: RatingDetail = { ...summary!, avis };
    return detail;
  });

  // ── Signalements ────────────────────────────────────────────────────────────
  app.post('/api/parcours/:formation/signalements', auth, async (request, reply) => {
    const ctx = request.auth!;
    const params = formationParam.safeParse(request.params);
    const body = reportBody.safeParse(request.body);
    if (!params.success) return notFound(reply, 'Parcours introuvable.');
    if (!body.success) {
      return invalid(
        reply,
        'Choisissez une catégorie et décrivez le problème (2 000 caractères au plus).',
      );
    }
    const formation = await currentFormation(ctx.db, params.data.formation);
    if (!formation) return notFound(reply, 'Parcours introuvable.');
    const { module: moduleId, activite: activiteId } = body.data;
    const module = moduleId ? formation.modules.find((m) => m.id === moduleId) : undefined;
    const activity = activiteId ? module?.activites.find((a) => a.id === activiteId) : undefined;
    if ((moduleId && !module) || (activiteId && !activity)) {
      return notFound(reply, 'Activité introuvable.');
    }
    const today = await ctx.db.query<{ n: number }>(
      `SELECT count(*)::int AS n FROM pl_issue_reports
        WHERE reporter_id = $1 AND created_at > now() - interval '1 day'`,
      [ctx.actor.id],
    );
    if (today.rows[0]!.n >= MAX_REPORTS_PER_DAY) {
      return reply.code(429).send({
        error: 'too_many',
        message: 'Vous avez envoyé beaucoup de signalements aujourd’hui : réessayez demain.',
      });
    }
    const inserted = await ctx.db.query<{ id: number }>(
      `INSERT INTO pl_issue_reports (reporter_id, formation_id, formation_version, formation_title,
          module_id, module_title, activite_id, activite_title, category, description, context)
       VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11) RETURNING id::int`,
      [
        ctx.actor.id,
        formation.id,
        formation.version,
        formation['titre'],
        module?.id ?? null,
        (module?.['titre'] as string | undefined) ?? '',
        activity?.id ?? null,
        (activity?.['titre'] as string | undefined) ?? '',
        body.data.categorie,
        body.data.description,
        JSON.stringify(body.data.contexte),
      ],
    );
    const row = await ctx.db.query<ReportRow>(`${SELECT_REPORT} WHERE r.id = $1`, [
      inserted.rows[0]!.id,
    ]);
    return reply.code(201).send(toReport(row.rows[0]!, false));
  });

  app.get('/api/signalements/mes', auth, async (request) => {
    const ctx = request.auth!;
    const rows = await ctx.db.query<ReportRow>(
      `${SELECT_REPORT} WHERE r.reporter_id = $1 ORDER BY r.created_at DESC`,
      [ctx.actor.id],
    );
    return rows.rows.map((r) => toReport(r, false));
  });

  app.get('/api/signalements', team, async (request, reply) => {
    const db = request.auth!.db;
    const statut = (request.query as Record<string, unknown>)['statut'];
    const filter =
      statut === undefined || statut === '' ? null : z.enum(REPORT_STATUSES).safeParse(statut);
    if (filter && !filter.success) return invalid(reply, 'Statut inconnu.');
    const rows = await db.query<ReportRow>(
      `${SELECT_REPORT} WHERE ($1::text IS NULL OR r.status = $1)
        ORDER BY (r.status IN ('nouveau', 'en_cours')) DESC, r.created_at DESC LIMIT 500`,
      [filter?.data ?? null],
    );
    const counts = await db.query<{ status: ReportView['statut']; n: number }>(
      'SELECT status, count(*)::int AS n FROM pl_issue_reports GROUP BY status',
    );
    const compteurs = Object.fromEntries(REPORT_STATUSES.map((s) => [s, 0])) as ReportCounts;
    for (const c of counts.rows) compteurs[c.status] = c.n;
    return { signalements: rows.rows.map((r) => toReport(r, true)), compteurs };
  });

  app.put('/api/signalements/:id', team, async (request, reply) => {
    const ctx = request.auth!;
    const id = z.coerce
      .number()
      .int()
      .positive()
      .safeParse((request.params as Record<string, unknown>)['id']);
    const body = reportUpdate.safeParse(request.body);
    if (!id.success) return notFound(reply, 'Signalement introuvable.');
    if (!body.success) return invalid(reply, 'Statut ou réponse invalide.');
    const { statut, reponse } = body.data;
    if ((statut === 'corrige' || statut === 'rejete') && !reponse) {
      return invalid(reply, 'Expliquez votre décision à l’auteur du signalement.');
    }
    const updated = await ctx.db.query(
      `UPDATE pl_issue_reports SET status = $2, response = $3, handled_by = $4, updated_at = now()
        WHERE id = $1 RETURNING formation_id`,
      [id.data, statut, reponse, ctx.actor.id],
    );
    if (!updated.rowCount) return notFound(reply, 'Signalement introuvable.');
    await audit(ctx.db, {
      actorId: ctx.actor.id,
      actorLabel: ctx.actor.email,
      action: 'report.update',
      details: { signalement: id.data, formation: updated.rows[0].formation_id, statut },
    });
    const row = await ctx.db.query<ReportRow>(`${SELECT_REPORT} WHERE r.id = $1`, [id.data]);
    return toReport(row.rows[0]!, true);
  });
}
