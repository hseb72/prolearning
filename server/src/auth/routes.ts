import type { FastifyInstance, FastifyReply, FastifyRequest } from 'fastify';
import { z } from 'zod';
import type { AuthConfig, Me } from '../../../shared/auth.js';
import { audit } from '../audit.js';
import { delegationsTo } from '../delegations.js';
import { requireAuth, type RequestContext } from '../context.js';
import type { Databases } from '../databases.js';
import { setRole, toSummary, upsertDevUser, upsertSsoUser, type UserRecord } from '../users.js';
import { OidcError, type OidcLogin } from './oidc.js';
import { createSession, deleteSession, SESSION_COOKIE } from './sessions.js';

export interface AuthSettings {
  appUrl: string;
  sessionDays: number;
  devLogin: boolean;
  bootstrapAdmins: readonly string[];
  /** Domaines autorisés à créer un compte en s'inscrivant ; vide : tous. */
  allowedEmailDomains?: readonly string[];
  oidc: OidcLogin | null;
}

/** Page de connexion du front, et code d'erreur éventuel. */
const LOGIN_PAGE = '/connexion';
/** Page où revient la personne après le changement de son mot de passe chez Keycloak. */
const PASSWORD_PAGE = '/mes-donnees';
/** Issue d'une action Keycloak (`kc_action_status`), traduite pour le front. */
const PASSWORD_STATUS: Record<string, string> = {
  success: 'modifie',
  cancelled: 'inchange',
  error: 'erreur',
};

/** Ajoute l'issue du changement de mot de passe à l'adresse de retour. */
function withPasswordStatus(returnTo: string, status: string | null): string {
  const value = status ? PASSWORD_STATUS[status] : undefined;
  if (!value) return returnTo;
  return `${returnTo}${returnTo.includes('?') ? '&' : '?'}motdepasse=${value}`;
}

/** N'accepte qu'un chemin interne (« /… », pas « //hôte » ni une URL absolue). */
export function safeReturnTo(value: unknown): string {
  return typeof value === 'string' && /^\/(?![/\\])/.test(value) && value.length <= 512
    ? value
    : '/';
}

export async function toMe(ctx: RequestContext): Promise<Me> {
  const today = new Date().toLocaleDateString('sv-SE', { timeZone: 'Europe/Paris' });
  const delegations = await delegationsTo(ctx.db, ctx.actor.id);
  return {
    user: toSummary(ctx.user),
    space: ctx.space,
    actor: toSummary(ctx.actor),
    canSwitchSpace: ctx.user.role === 'admin',
    sso: ctx.user.oidcSubject !== null,
    suppleant: delegations.some((d) => d.debut <= today),
  };
}

export function registerAuthRoutes(
  app: FastifyInstance,
  databases: Databases,
  settings: AuthSettings,
): void {
  const production = databases.production;
  const secure = settings.appUrl.startsWith('https://');

  /** Ouvre la session (toujours en production) et pose le cookie. */
  async function openSession(
    request: FastifyRequest,
    reply: FastifyReply,
    user: UserRecord,
    method: 'sso' | 'dev',
    emailVerified = true,
  ): Promise<void> {
    let current = user;
    // L'amorçage se fait par l'adresse : seulement si Keycloak l'a vérifiée.
    if (
      emailVerified &&
      settings.bootstrapAdmins.includes(user.email.toLowerCase()) &&
      user.role !== 'admin'
    ) {
      await setRole(production, user.id, 'admin');
      current = { ...user, role: 'admin' };
      await audit(production, {
        actorId: user.id,
        actorLabel: user.email,
        action: 'user.bootstrap_admin',
        details: { userId: user.id },
      });
    }
    const token = await createSession(
      production,
      current.id,
      settings.sessionDays,
      request.headers['user-agent'],
    );
    await audit(production, {
      actorId: current.id,
      actorLabel: current.email,
      action: 'login',
      details: { method },
    });
    reply.setCookie(SESSION_COOKIE, token, {
      path: '/',
      httpOnly: true,
      secure,
      sameSite: 'lax',
      maxAge: settings.sessionDays * 24 * 3600,
    });
  }

  app.get('/api/auth/config', async (): Promise<AuthConfig> => ({
    sso: settings.oidc !== null,
    devLogin: settings.devLogin,
  }));

  app.get('/api/auth/login', async (request, reply) => {
    if (!settings.oidc) return reply.redirect(`${LOGIN_PAGE}?erreur=sso-indisponible`);
    const returnTo = safeReturnTo((request.query as Record<string, unknown>)['retour']);
    try {
      const url = await settings.oidc.start(production, returnTo);
      return reply.redirect(url.href);
    } catch (err) {
      request.log.error({ err }, 'Keycloak injoignable');
      return reply.redirect(`${LOGIN_PAGE}?erreur=sso-indisponible`);
    }
  });

  /**
   * Inscription autonome : Keycloak affiche son formulaire de création de compte (domaine,
   * vérification de l'adresse), puis revient comme pour une connexion.
   */
  app.get('/api/auth/inscription', async (request, reply) => {
    if (!settings.oidc) return reply.redirect(`${LOGIN_PAGE}?erreur=sso-indisponible`);
    try {
      const url = await settings.oidc.start(production, '/parcours', { register: true });
      return reply.redirect(url.href);
    } catch (err) {
      request.log.error({ err }, 'Keycloak injoignable');
      return reply.redirect(`${LOGIN_PAGE}?erreur=sso-indisponible`);
    }
  });

  app.get('/api/auth/callback', async (request, reply) => {
    if (!settings.oidc) return reply.redirect(`${LOGIN_PAGE}?erreur=sso-indisponible`);
    // L'adresse de retour enregistrée chez Keycloak est celle du front (qui relaie /api).
    const callbackUrl = new URL(request.url, settings.appUrl);
    try {
      const { identity, returnTo } = await settings.oidc.finish(production, callbackUrl);
      const outcome = await upsertSsoUser(production, identity, {
        allowedDomains: settings.allowedEmailDomains ?? [],
        alwaysAllowed: settings.bootstrapAdmins,
      });
      if ('refus' in outcome) {
        request.log.info({ refus: outcome.refus }, 'Connexion SSO refusée');
        return reply.redirect(`${LOGIN_PAGE}?erreur=${outcome.refus}`);
      }
      const user = outcome.user;
      if (!user.active) return reply.redirect(`${LOGIN_PAGE}?erreur=compte-desactive`);
      // Retour d'une action Keycloak (mot de passe) : la session en cours de la même
      // personne est gardée, avec son espace et son compte joué.
      if (request.auth?.user.id !== user.id) {
        await openSession(request, reply, user, 'sso', identity.emailVerified);
      }
      return reply.redirect(
        withPasswordStatus(returnTo, callbackUrl.searchParams.get('kc_action_status')),
      );
    } catch (err) {
      request.log.warn({ err }, 'Échec de la connexion SSO');
      const code = err instanceof OidcError ? 'sso-refuse' : 'sso-echec';
      return reply.redirect(`${LOGIN_PAGE}?erreur=${code}`);
    }
  });

  /**
   * Changement du mot de passe : il est tenu par Keycloak, qui affiche son propre
   * formulaire puis ramène la personne sur « Mes données personnelles ».
   */
  app.get('/api/auth/mot-de-passe', { preHandler: requireAuth }, async (request, reply) => {
    const ctx = request.auth!;
    if (!settings.oidc || ctx.user.oidcSubject === null) {
      return reply.redirect(`${PASSWORD_PAGE}?motdepasse=indisponible`);
    }
    try {
      const url = await settings.oidc.start(production, PASSWORD_PAGE, {
        action: 'UPDATE_PASSWORD',
      });
      return reply.redirect(url.href);
    } catch (err) {
      request.log.error({ err }, 'Keycloak injoignable');
      return reply.redirect(`${PASSWORD_PAGE}?motdepasse=erreur`);
    }
  });

  const devLoginBody = z.object({
    email: z.string().trim().toLowerCase().email().max(320),
    displayName: z.string().trim().min(1).max(200).optional(),
  });

  app.post('/api/auth/dev-login', async (request, reply) => {
    if (!settings.devLogin) {
      return reply.code(404).send({ error: 'not_found', message: 'Ressource introuvable.' });
    }
    const body = devLoginBody.safeParse(request.body);
    if (!body.success) {
      return reply.code(400).send({ error: 'invalid', message: 'Adresse e-mail invalide.' });
    }
    const email = body.data.email;
    const user = await upsertDevUser(production, {
      email,
      displayName: body.data.displayName ?? email.split('@')[0]!,
    });
    if (!user.active) {
      return reply.code(403).send({ error: 'forbidden', message: 'Ce compte est désactivé.' });
    }
    await openSession(request, reply, user, 'dev');
    return reply.code(204).send();
  });

  app.get('/api/auth/me', { preHandler: requireAuth }, async (request) => toMe(request.auth!));

  app.post('/api/auth/logout', async (request, reply) => {
    const ctx = request.auth;
    if (ctx) {
      await deleteSession(production, ctx.token);
      await audit(production, {
        actorId: ctx.user.id,
        actorLabel: ctx.user.email,
        action: 'logout',
      });
    }
    reply.clearCookie(SESSION_COOKIE, { path: '/' });
    // Fermer aussi la session Keycloak : sinon « se reconnecter » serait immédiat.
    let redirect = LOGIN_PAGE;
    if (settings.oidc) {
      const url = await settings.oidc
        .logoutUrl(new URL(LOGIN_PAGE, settings.appUrl).href)
        .catch(() => null);
      if (url) redirect = url.href;
    }
    return { redirect };
  });
}
