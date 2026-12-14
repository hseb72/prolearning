import type pg from 'pg';

export type AuditAction =
  | 'login'
  | 'logout'
  | 'space.switch'
  | 'demo.reset'
  | 'user.role'
  | 'user.manager'
  | 'user.import'
  | 'delegation.set'
  | 'delegation.end'
  | 'user.bootstrap_admin'
  | 'user.delete'
  | 'settings.retention'
  | 'settings.platform'
  | 'privacy.purge'
  | 'formation.import'
  | 'formation.publish'
  | 'formation.copy_demo'
  | 'formation.remove'
  | 'course.create'
  | 'course.update'
  | 'session.create'
  | 'session.update'
  | 'session.cancel'
  | 'report.update'
  | 'cursus.create'
  | 'cursus.update'
  | 'cursus.delete'
  | 'cursus.import';

export interface AuditEntry {
  actorId: number | null;
  actorLabel: string | null;
  action: AuditAction;
  details?: Record<string, unknown>;
}

/** Inscrit une action au journal de la base donnée (celle de l'espace où elle a lieu). */
export async function audit(db: pg.Pool | pg.PoolClient, entry: AuditEntry): Promise<void> {
  await db.query(
    'INSERT INTO pl_audit_log (actor_id, actor_label, action, details) VALUES ($1, $2, $3, $4)',
    [entry.actorId, entry.actorLabel, entry.action, JSON.stringify(entry.details ?? {})],
  );
}
