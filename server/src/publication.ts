import type { FastifyInstance, FastifyReply } from 'fastify';
import type pg from 'pg';
import type { DemoCopyResult, PublishResult, SpaceFormations } from '../../shared/format.js';
import { audit } from './audit.js';
import type { Databases } from './databases.js';
import { requireFormationAdmin, versionParams } from './formation-routes.js';
import { withDemoLock } from './demo.js';
import { importPackage, packageBytes } from './format/import.js';
import {
  listFormations,
  markCopiedToDemo,
  removeVersion,
  type StoreDecision,
} from './format/store.js';
import type { SpaceFiles, Storage } from './storage.js';

/**
 * Sorties de l'évaluation, comme le prévoit CLAUDE.md (décision 3) : le texte exact est
 * exporté de la base d'évaluation, puis importé dans la base cible avec la validation et
 * les règles de version du § 11. Aucune requête ne joint deux bases.
 *
 * - Publication → production : jamais de remplacement d'une version déjà publiée.
 * - Copie → démonstration : pour montrer la formation ; la copie disparaît à la
 *   réinitialisation de la démo, l'original reste en évaluation.
 * - Une version publiée quitte l'évaluation.
 */
export function registerPublicationRoutes(
  app: FastifyInstance,
  databases: Databases,
  storage: Storage | null,
): void {
  const admin = { preHandler: requireFormationAdmin };
  const files = storage?.spaces ?? null;

  /** Relit la version en évaluation et l'importe dans `target`. Répond aux erreurs. */
  async function transfer(
    reply: FastifyReply,
    params: unknown,
    target: pg.Pool,
    targetFiles: SpaceFiles | null,
    options: { allowReplace: boolean; origin: 'publication' | 'copie'; by: string },
  ): Promise<{ id: string; version: string; decision: StoreDecision } | null> {
    const p = versionParams.safeParse(params);
    if (!p.success) {
      await reply.code(400).send({ error: 'invalid', message: 'Version invalide.' });
      return null;
    }
    const pkg = await packageBytes(
      databases.evaluation,
      files?.evaluation ?? null,
      p.data.id,
      p.data.version,
    );
    if (!pkg) {
      await reply
        .code(404)
        .send({ error: 'not_found', message: 'Version introuvable en évaluation.' });
      return null;
    }
    // Même chemin qu'un dépôt : contrôle, fichiers vers le stockage de la cible, § 11.
    const { decision } = await importPackage(target, targetFiles, pkg.bytes, {
      allowReplace: options.allowReplace,
      origin: options.origin,
      importedBy: null,
      importedByLabel: options.by,
    });
    if (!decision) {
      await reply.code(422).send({ error: 'invalid', refus: 'La version n’est plus valide.' });
      return null;
    }
    return { id: p.data.id, version: p.data.version, decision };
  }

  // Ce que contiennent la démonstration et la production, lu dans leurs propres bases.
  app.get('/api/formations/espaces', admin, async (): Promise<SpaceFormations> => ({
    demonstration: await listFormations(databases.demo),
    production: await listFormations(databases.production),
  }));

  app.post('/api/formations/:id/versions/:version/publication', admin, async (request, reply) => {
    const ctx = request.auth!;
    const done = await transfer(
      reply,
      request.params,
      databases.production,
      files?.production ?? null,
      {
        allowReplace: false, // jamais en production (§ 11)
        origin: 'publication',
        by: ctx.user.email,
      },
    );
    if (!done) return reply;
    if ('refus' in done.decision) {
      const result: PublishResult = { publiee: false, refus: done.decision.refus };
      return reply.code(409).send(result);
    }
    // Publiée, la version n'a plus rien à faire en évaluation : elle vit en production.
    await removeVersion(databases.evaluation, done.id, done.version);
    await audit(databases.production, {
      actorId: ctx.user.id,
      actorLabel: ctx.user.email,
      action: 'formation.publish',
      details: { id: done.id, version: done.version, action: done.decision.action },
    });
    const result: PublishResult = {
      publiee: true,
      action: done.decision.action as PublishResult['action'],
    };
    return reply.code(201).send(result);
  });

  app.post('/api/formations/:id/versions/:version/copie-demo', admin, async (request, reply) => {
    const ctx = request.auth!;
    // Sous le verrou de la démonstration : une réinitialisation simultanée ne peut pas
    // vider ses fichiers entre leur envoi et l'enregistrement de la copie.
    const done = await withDemoLock(databases.demo, () =>
      transfer(reply, request.params, databases.demo, files?.demo ?? null, {
        // La démonstration sert à montrer : on peut y recopier une version corrigée.
        allowReplace: true,
        origin: 'copie',
        by: ctx.user.email,
      }),
    );
    if (!done) return reply;
    if ('refus' in done.decision) {
      const result: DemoCopyResult = { copiee: false, refus: done.decision.refus };
      return reply.code(409).send(result);
    }
    await markCopiedToDemo(databases.evaluation, done.id, done.version);
    await audit(databases.production, {
      actorId: ctx.user.id,
      actorLabel: ctx.user.email,
      action: 'formation.copy_demo',
      details: { id: done.id, version: done.version, action: done.decision.action },
    });
    const result: DemoCopyResult = { copiee: true };
    return reply.code(201).send(result);
  });
}
