import type { FastifyInstance, FastifyReply, FastifyRequest } from 'fastify';
import { z } from 'zod';
import type { ImportResult, ValidationReport } from '../../shared/format.js';
import { audit } from './audit.js';
import { requireRole, type RequestContext } from './context.js';
import type { Databases } from './databases.js';
import { importPackage, packageBytes } from './format/import.js';
import { readPackage } from './format/package.js';
import { listFormations, removeVersion } from './format/store.js';
import { previewBackend, registerReader } from './learning-routes.js';
import type { Storage } from './storage.js';

export const versionParams = z.object({
  id: z
    .string()
    .regex(/^[a-z0-9]+(-[a-z0-9]+)*$/)
    .max(64),
  version: z
    .string()
    .regex(/^\d+\.\d+\.\d+$/)
    .max(32),
});

/** Corps brut d'un dépôt de fichier (application/octet-stream), sinon null. */
function uploadedFile(request: FastifyRequest): Buffer | null {
  return Buffer.isBuffer(request.body) ? request.body : null;
}

/**
 * Libellé du journal : la personne réelle, et le compte joué en démonstration. (Les
 * identifiants des deux bases ne se comparent pas : en démonstration, on joue toujours
 * un compte fictif.)
 */
export function auditLabel(ctx: RequestContext): string {
  return ctx.space === 'demo'
    ? `${ctx.user.email} (en tant que ${ctx.actor.displayName})`
    : ctx.user.email;
}

/**
 * Garde de l'administration des formations : le compte joué ET la personne réelle sont
 * administrateurs (en démonstration, jouer un collaborateur retire l'accès).
 */
export async function requireFormationAdmin(
  request: FastifyRequest,
  reply: FastifyReply,
): Promise<void> {
  await requireRole('admin')(request, reply);
  if (!reply.sent && request.auth!.user.role !== 'admin') {
    await reply.code(403).send({ error: 'forbidden', message: 'Accès non autorisé.' });
  }
}

/**
 * Formations au format d'échange, dans l'espace d'ÉVALUATION (troisième base, jamais
 * réinitialisée) : validation, import, liste et export. La publication en production et
 * la copie en démonstration vivent dans publication.ts.
 */
export function registerFormationRoutes(
  app: FastifyInstance,
  databases: Databases,
  storage: Storage | null,
): void {
  const admin = { preHandler: requireFormationAdmin };
  const evaluation = databases.evaluation;
  const files = storage?.spaces.evaluation ?? null;
  const badFile = (reply: FastifyReply) =>
    reply.code(400).send({
      error: 'invalid',
      message: 'Déposez un fichier .formation.json ou une archive .formation.zip.',
    });

  app.post(
    '/api/formations/validation',
    admin,
    async (request, reply): Promise<ValidationReport> => {
      const file = uploadedFile(request);
      if (!file) return badFile(reply);
      return (await readPackage(file)).rapport;
    },
  );

  // Import atomique (une transaction) : la formation n'apparaît qu'entièrement enregistrée.
  app.post('/api/formations/import', admin, async (request, reply) => {
    const ctx = request.auth!;
    const file = uploadedFile(request);
    if (!file) return badFile(reply);
    const replace = (request.query as Record<string, unknown>)['remplacer'] === 'oui';
    const { rapport, decision } = await importPackage(evaluation, files, file, {
      allowReplace: replace,
      origin: 'import',
      // L'évaluation n'a pas de comptes : la personne est dans le libellé et au journal.
      importedBy: null,
      importedByLabel: ctx.user.email,
    });
    if (!decision || !rapport.formation) {
      const result: ImportResult = { rapport, importee: false };
      return reply.code(422).send(result);
    }
    if ('refus' in decision) {
      const result: ImportResult = { rapport, importee: false, refus: decision.refus };
      return reply.code(409).send(result);
    }
    // Journal permanent : celui de la production, où vit l'identité de l'administrateur.
    await audit(databases.production, {
      actorId: ctx.user.id,
      actorLabel: ctx.user.email,
      action: 'formation.import',
      details: {
        id: rapport.formation.id,
        version: rapport.formation.version,
        action: decision.action,
      },
    });
    const result: ImportResult = { rapport, importee: true, action: decision.action };
    return reply.code(201).send(result);
  });

  app.get('/api/formations', admin, async () => listFormations(evaluation));

  // Relecture dans le lecteur, avant publication : aperçu sans enregistrement.
  registerReader(app, previewBackend(evaluation, files, requireFormationAdmin));

  app.get('/api/formations/:id/versions/:version/export', admin, async (request, reply) => {
    const params = versionParams.safeParse(request.params);
    if (!params.success)
      return reply.code(400).send({ error: 'invalid', message: 'Version invalide.' });
    const pkg = await packageBytes(evaluation, files, params.data.id, params.data.version);
    if (!pkg) {
      return reply.code(404).send({ error: 'not_found', message: 'Version introuvable.' });
    }
    const name = `${params.data.id}-${params.data.version}.formation.${pkg.kind}`;
    return reply
      .header(
        'content-type',
        pkg.kind === 'zip' ? 'application/zip' : 'application/json; charset=utf-8',
      )
      .header('content-disposition', `attachment; filename="${name}"`)
      .send(pkg.bytes);
  });

  // Retrait d'une version qu'on renonce à publier. Rien d'autre à défaire : l'évaluation
  // n'a ni comptes ni progression, et ses fichiers sont ramassés par la purge quotidienne.
  // Les copies en démonstration et la production ne sont pas touchées.
  app.delete('/api/formations/:id/versions/:version', admin, async (request, reply) => {
    const ctx = request.auth!;
    const params = versionParams.safeParse(request.params);
    if (!params.success)
      return reply.code(400).send({ error: 'invalid', message: 'Version invalide.' });
    const { id, version } = params.data;
    if (!(await removeVersion(evaluation, id, version))) {
      return reply.code(404).send({ error: 'not_found', message: 'Version introuvable.' });
    }
    await audit(databases.production, {
      actorId: ctx.user.id,
      actorLabel: ctx.user.email,
      action: 'formation.remove',
      details: { id, version },
    });
    return reply.code(204).send();
  });
}
