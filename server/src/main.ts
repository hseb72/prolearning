import { buildApp } from './app.js';
import { OidcLogin } from './auth/oidc.js';
import { purgeExpired } from './auth/sessions.js';
import { loadConfig } from './config.js';
import { closeDatabases, createDatabases } from './databases.js';
import { loadDemo } from './demo.js';
import { migrateAll } from './migrate.js';
import { audit } from './audit.js';
import { purgeExpiredData } from './privacy.js';
import { sweepFiles } from './format/import.js';
import { createStorage } from './storage.js';
import { DATABASE_NAMES } from '../../shared/spaces.js';

const config = loadConfig();
const databases = createDatabases(config);
const storage = createStorage(config);
if (storage) {
  try {
    await storage.ping();
    console.log(`Fichiers des formations : ${storage.description}`);
  } catch (err) {
    // Le lecteur et le reste de l'application fonctionnent sans : on le signale seulement.
    console.error(`Fichiers des formations : ${storage.description} injoignable`, err);
  }
} else {
  console.warn(
    'Fichiers des formations : aucun stockage, les archives .formation.zip sont refusées',
  );
}

const applied = await migrateAll(databases);
for (const [space, names] of Object.entries(applied)) {
  console.log(
    names.length
      ? `Base ${space} : migrations appliquées — ${names.join(', ')}`
      : `Base ${space} : aucune migration à appliquer`,
  );
}
// Base démo vide (premier démarrage) : chargement du jeu de démonstration.
const loaded = await loadDemo(databases.demo, {
  onlyIfEmpty: true,
  files: storage?.spaces.demo ?? null,
});
if (loaded) {
  console.log(
    `Base demo : jeu chargé — ${loaded.comptes} comptes, ${loaded.formations} formations, ${loaded.fiches} fiches, ${loaded.sessions} sessions, ${loaded.demandes} demandes`,
  );
}

const app = buildApp({
  databases,
  storage,
  logLevel: config.LOG_LEVEL,
  auth: {
    appUrl: config.APP_URL,
    sessionDays: config.SESSION_DAYS,
    devLogin: config.AUTH_DEV_LOGIN,
    bootstrapAdmins: config.BOOTSTRAP_ADMIN_EMAILS,
    allowedEmailDomains: config.ALLOWED_EMAIL_DOMAINS,
    oidc: config.oidc
      ? new OidcLogin(config.oidc, new URL('/api/auth/callback', config.APP_URL).href, {
          allowInsecureIssuer: config.NODE_ENV !== 'production',
        })
      : null,
  },
});

// Sessions et connexions expirées : purgées toutes les heures (minimisation des données).
const purge = setInterval(
  () =>
    void purgeExpired(databases.production).catch((err) => app.log.warn({ err }, 'Purge en échec')),
  3600_000,
);
purge.unref();

// Durées de conservation (données personnelles) : chaque espace applique ses propres
// réglages, une fois par jour et au démarrage. L'évaluation n'a ni comptes ni demandes.
async function purgePersonalData(): Promise<void> {
  for (const [space, db] of [
    ['production', databases.production],
    ['demo', databases.demo],
  ] as const) {
    try {
      const done = await purgeExpiredData(db);
      if (done.inscriptions || done.surMesure || done.signalements || done.journal) {
        await audit(db, {
          actorId: null,
          actorLabel: null,
          action: 'privacy.purge',
          details: { ...done },
        });
        app.log.info({ space, ...done }, 'Données arrivées à échéance supprimées');
      }
    } catch (err) {
      app.log.warn({ err, space }, 'Purge des données personnelles en échec');
    }
  }
  // Fichiers des formations que plus aucune version ne référence, espace par espace.
  if (storage) {
    for (const space of DATABASE_NAMES) {
      try {
        const removed = await sweepFiles(databases[space], storage.spaces[space]);
        if (removed) app.log.info({ space, removed }, 'Fichiers de formation orphelins supprimés');
      } catch (err) {
        app.log.warn({ err, space }, 'Ramassage des fichiers de formation en échec');
      }
    }
  }
}
const retention = setInterval(() => void purgePersonalData(), 24 * 3600_000);
retention.unref();
void purgePersonalData();

async function shutdown(signal: string): Promise<void> {
  app.log.info(`${signal} reçu : arrêt en cours`);
  clearInterval(purge);
  clearInterval(retention);
  await app.close();
  await closeDatabases(databases);
  process.exit(0);
}
process.once('SIGTERM', () => void shutdown('SIGTERM'));
process.once('SIGINT', () => void shutdown('SIGINT'));

await app.listen({ host: config.HOST, port: config.PORT });
