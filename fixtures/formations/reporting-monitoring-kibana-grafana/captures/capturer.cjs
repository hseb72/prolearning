// Captures d'écran des guides en images, prises sur le laboratoire en marche.
//
//   node capturer.cjs grafana <dossier-de-sortie> [filtre]
//   node capturer.cjs kibana  <dossier-de-sortie> [filtre]
//
// Pour chaque écran : <id>.png (1280 x 800, densité 2) et <id>.json (repères et
// zone utile, en pixels CSS). `annoter.py` en tire les images de `assets/`.
// Les écrans qui demandent un incident en cours sont marqués `scenario` :
// lancez le scénario indiqué avant de les capturer (voir README.md).
const { chromium } = require('playwright');
const fs = require('fs');
const path = require('path');
const ecrans = require('./ecrans.cjs');

const [app, out, filtre] = process.argv.slice(2);
const USER = process.env.LAB_USER || 'formation';
const PASS = process.env.LAB_PASSWORD || 'formation-lab';

async function boite(loc) {
  await loc.first().waitFor({ state: 'visible', timeout: 20000 });
  const b = await loc.first().boundingBox();
  if (!b) throw new Error('boîte introuvable');
  return { x: b.x, y: b.y, w: b.width, h: b.height };
}

(async () => {
  fs.mkdirSync(out, { recursive: true });
  const b = await chromium.launch(process.env.PLAYWRIGHT_CHROMIUM_PATH ? { executablePath: process.env.PLAYWRIGHT_CHROMIUM_PATH } : {});
  const base = app === 'grafana' ? 'http://localhost:3000' : 'http://localhost:5601';
  const connecter = async (p) => {
    if (app === 'grafana') {
      await p.goto(base + '/login');
      await p.fill('input[name="user"]', USER);
      await p.fill('input[name="password"]', PASS);
      await p.click('button[type="submit"]');
    } else {
      await p.goto(base + '/login');
      await p.fill('input[name="username"]', USER);
      await p.fill('input[name="password"]', PASS);
      await p.click('button[type="submit"]');
    }
    await p.waitForURL(u => !u.pathname.startsWith('/login'), { timeout: 60000 });
  };
  let echecs = 0;
  for (const e of ecrans[app]) {
    if (filtre && !e.id.includes(filtre)) continue;
    const taille = e.taille || { width: 1280, height: 800 };
    const c = await b.newContext({ viewport: taille, deviceScaleFactor: 2, colorScheme: 'dark', locale: 'en-US', timezoneId: 'Europe/Paris' });
    const p = await c.newPage();
    try {
      if (!e.deconnecte) await connecter(p);
      await capturer(p, e);
      console.log('ok   ', e.id);
    } catch (err) {
      echecs++;
      console.log('ÉCHEC', e.id, String(err.message).split('\n')[0]);
      await p.screenshot({ path: path.join(out, e.id + '.echec.png') }).catch(() => {});
    }
    await c.close();
  }
  await b.close();
  process.exit(echecs ? 1 : 0);

  async function capturer(page, e) {
    await page.goto(base + e.url);
    await page.waitForTimeout(e.attente ?? 5000);
    if (e.menuFerme) await page.getByRole('button', { name: 'Close menu' }).click().catch(() => {});
    if (e.action) await e.action(page);
    const reperes = [];
    const vue = page.viewportSize();
    for (const [i, m] of e.reperes.entries()) {
      const r = await boite(m(page));
      if (r.x < 0 || r.y < 0 || r.x + r.w > vue.width || r.y + r.h > vue.height) throw new Error(`repère ${i + 1} hors de l'écran`);
      reperes.push({ n: i + 1, ...r });
    }
    let zone = null;
    if (typeof e.zone === 'function') zone = await boite(e.zone(page));
    else if (e.zone) zone = e.zone;
    await page.mouse.move(0, (e.taille || { height: 800 }).height - 1);
    await page.waitForTimeout(400);
    await page.screenshot({ path: path.join(out, e.id + '.png') });
    fs.writeFileSync(path.join(out, e.id + '.json'), JSON.stringify({ reperes, zone, marge: e.marge ?? 24 }, null, 1));
  }
})();
