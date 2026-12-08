import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { expect, test, type Page, type TestInfo } from '@playwright/test';
import { ADMIN, expectNoHorizontalOverflow, login, tab, openAdmin, confirmDialog } from './support';
import { makeZip, PNG } from '../server/test/zip';

// Tests lancés depuis la racine du dépôt (npm run e2e).
const FIXTURE = join(process.cwd(), 'fixtures', 'formations', 'togaf10-m1.formation.json');

/** La formation exemple, sous un identifiant propre au test (les deux formats d'écran partagent la base). */
function formationFile(info: TestInfo): { id: string; titre: string; buffer: Buffer } {
  const formation = JSON.parse(readFileSync(FIXTURE, 'utf8'));
  formation.id = `e2e-${info.project.name}-${Date.now()}`;
  formation.titre = `${formation.titre} (${info.project.name})`;
  return {
    id: formation.id,
    titre: formation.titre,
    buffer: Buffer.from(JSON.stringify(formation, null, 2), 'utf8'),
  };
}

async function openFormations(page: Page): Promise<void> {
  await openAdmin(page, 'Formations');
  await expect(page.getByRole('heading', { level: 1, name: 'Formations en ligne' })).toBeVisible();
}

test.describe('formations', () => {
  test('rend un rapport lisible pour un fichier invalide', async ({ page }) => {
    await login(page, ADMIN);
    await openFormations(page);
    await page.getByLabel('Choisir un fichier').setInputFiles({
      name: 'cassee.formation.json',
      mimeType: 'application/json',
      buffer: Buffer.from(
        JSON.stringify({ format: '3s-formation', formatVersion: '1.0', id: 'x' }),
      ),
    });
    const report = page.getByRole('region', { name: 'Rapport de validation' });
    await expect(report).toContainText('cassee.formation.json');
    await expect(report).toContainText(/erreurs? bloquantes?/);
    await expect(report.locator('div.e').first()).toContainText('racine du fichier');
    await expect(report).toContainText('requiert la propriété modules');
    await expectNoHorizontalOverflow(page);
  });

  test('importe une archive .formation.zip et montre ses images dans le lecteur', async ({
    page,
  }, info) => {
    const file = formationFile(info);
    const formation = JSON.parse(file.buffer.toString('utf8'));
    // Titre propre : le test suivant retrouve sa formation par son titre.
    formation.titre = file.titre = file.titre.replace(/\)$/, ', archive)');
    formation.modules[0].activites[0].blocs.unshift({
      type: 'image',
      fichier: 'assets/m1/schema.png',
      alt: 'Schéma de démonstration',
    });
    const zip = makeZip([
      { name: 'formation.json', data: JSON.stringify(formation, null, 2), deflate: true },
      { name: 'assets/m1/schema.png', data: PNG },
    ]);
    await login(page, ADMIN);
    await openFormations(page);
    await page.getByLabel('Choisir un fichier').setInputFiles({
      name: `${file.id}.formation.zip`,
      mimeType: 'application/zip',
      buffer: zip,
    });
    const report = page.getByRole('region', { name: 'Rapport de validation' });
    await expect(report).toContainText('format valide');
    await report.getByRole('button', { name: 'Importer dans l’espace d’évaluation' }).click();
    await expect(page.locator('.toast')).toContainText('Formation importée en évaluation.');
    const card = page.locator('article.formation').filter({ hasText: file.titre });
    await expect(card).toContainText('avec fichiers joints');

    await card.getByRole('link', { name: `Relire « ${file.titre} » dans le lecteur` }).click();
    await page
      .getByRole('link', { name: /^Commencer/ })
      .first()
      .click();
    const image = page.getByRole('img', { name: 'Schéma de démonstration' });
    await expect(image).toBeVisible();
    expect(await image.evaluate((img: HTMLImageElement) => img.naturalWidth)).toBe(1);
    await expectNoHorizontalOverflow(page);

    // Pas satisfait : on la retire de l'évaluation, après confirmation.
    await openFormations(page);
    await card
      .getByRole('button', {
        name: `Retirer « ${file.titre} », version 0.1.0, de l’espace d’évaluation`,
      })
      .click();
    await confirmDialog(page, 'Retirer de l’évaluation');
    await expect(page.locator('.toast')).toContainText('Version 0.1.0 retirée de l’évaluation.');
    await expect(card).toHaveCount(0);
  });

  test('importe en évaluation, relit, copie en démo, exporte, puis publie', async ({
    page,
  }, info) => {
    test.slow();
    const file = formationFile(info);
    // L'import se fait depuis la production : l'évaluation est une zone de l'administration.
    await login(page, ADMIN);
    await openFormations(page);
    await expect(page.locator('.demo[data-space]')).toHaveAttribute('data-space', 'production');

    await page.getByLabel('Choisir un fichier').setInputFiles({
      name: `${file.id}.formation.json`,
      mimeType: 'application/json',
      buffer: file.buffer,
    });
    const report = page.getByRole('region', { name: 'Rapport de validation' });
    await expect(report).toContainText('format valide');
    await expect(report).toContainText(`${file.titre} · version 0.1.0`);

    await report.getByRole('button', { name: 'Importer dans l’espace d’évaluation' }).click();
    await expect(page.locator('.toast')).toContainText('Formation importée en évaluation.');
    const card = page.locator('article.formation').filter({ hasText: file.titre });
    await expect(card).toContainText('0.1.0');
    await expect(card).toContainText('courante');
    await expectNoHorizontalOverflow(page);

    // Relecture dans le lecteur : tout est ouvert, rien n'est enregistré.
    await card.getByRole('link', { name: `Relire « ${file.titre} » dans le lecteur` }).click();
    await expect(page.getByRole('heading', { level: 1, name: file.titre })).toBeVisible();
    await expect(page.getByRole('note')).toContainText('rien n’est enregistré');
    await expect(page.getByRole('heading', { name: 'Votre progression' })).toHaveCount(0);
    await page
      .getByRole('link', { name: /^Commencer/ })
      .first()
      .click();
    await page.getByRole('button', { name: 'J’ai lu, continuer' }).click();
    await expect(
      page.getByRole('navigation', { name: 'Activités du module' }).getByRole('link').first(),
    ).toContainText('(À faire)');
    await expectNoHorizontalOverflow(page);
    await openAdmin(page, 'Formations');

    // Export : le fichier téléchargé est celui déposé, à l'octet près.
    const download = page.waitForEvent('download');
    await card.getByRole('link', { name: `Exporter « ${file.titre} », version 0.1.0` }).click();
    const exported = await download;
    expect(exported.suggestedFilename()).toBe(`${file.id}-0.1.0.formation.json`);
    const content = readFileSync((await exported.path())!);
    expect(content.equals(file.buffer)).toBe(true);

    // Copie en démonstration, pour la montrer.
    await card
      .getByRole('button', { name: `Copier « ${file.titre} », version 0.1.0, en démonstration` })
      .click();
    await expect(page.locator('.toast')).toContainText('Version 0.1.0 copiée en démonstration');
    await expect(card).toContainText('Copiée en démonstration le');

    // Publication, après confirmation.
    await card
      .getByRole('button', { name: `Publier « ${file.titre} », version 0.1.0, en production` })
      .click();
    await confirmDialog(page, 'Publier en production');
    await expect(page.locator('.toast')).toContainText('Version 0.1.0 publiée en production.');
    // Publiée, elle quitte l'évaluation et figure dans la liste de la production.
    await expect(card).toHaveCount(0);
    await expect(page.getByRole('region', { name: 'Espace production' })).toContainText(file.titre);

    // Le catalogue de la production la montre, et mène au parcours.
    await tab(page, 'Catalogue').click();
    const online = page.locator('app-course-card').filter({ hasText: file.titre });
    await expect(online).toContainText('En ligne');
    await online
      .getByRole('link', { name: `Ouvrir le parcours en ligne « ${file.titre} »` })
      .click();
    await expect(page.getByRole('heading', { level: 1, name: file.titre })).toBeVisible();

    // Les collaborateurs la trouvent dans les parcours en ligne de la production.
    await tab(page, 'Mon parcours en ligne').click();
    await expect(page.getByRole('heading', { level: 3, name: file.titre })).toBeVisible();
    // Et la démonstration a sa copie.
    await page.getByRole('button', { name: 'Passer en démonstration' }).click();
    // La bascule ramène au catalogue : on attend d'y être avant de changer d'onglet.
    await expect(page.locator('.demo[data-space]')).toHaveAttribute('data-space', 'demo');
    await expect(page).toHaveURL(/\/catalogue$/);
    await tab(page, 'Mon parcours en ligne').click();
    await expect(page.getByRole('heading', { level: 3, name: file.titre })).toBeVisible();
  });
});
