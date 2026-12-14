import { expect, test, type Page } from '@playwright/test';
import { ADMIN, confirmDialog, expectNoHorizontalOverflow, login, openAdmin } from './support';

/** Démonstration, en jouant le compte fictif donné. */
async function playAs(page: Page, persona: string): Promise<void> {
  await login(page, ADMIN);
  const personas = (await (await page.request.get('/api/space/personas')).json()) as {
    id: number;
    displayName: string;
  }[];
  const id = personas.find((p) => p.displayName === persona)?.id;
  expect(id, persona).toBeTruthy();
  expect(
    (await page.request.post('/api/space', { data: { space: 'demo', personaId: id } })).ok(),
  ).toBe(true);
}

test.describe('cursus', () => {
  test('un apprenant suit le cursus cybersécurité, étape par étape', async ({ page }, info) => {
    await playAs(page, 'Emma Petit');
    await page.goto('/parcours');
    const section = page.getByRole('region', { name: 'Cursus' });
    await expect(section).toContainText('0/10 formations terminées');
    await expect(section).not.toContainText('bientôt disponible');
    await section
      .getByRole('link', {
        name: 'Voir le cursus « Cybersécurité : du socle à la réponse aux incidents »',
      })
      .click();

    await expect(
      page.getByRole('heading', {
        level: 1,
        name: 'Cybersécurité : du socle à la réponse aux incidents',
      }),
    ).toBeVisible();
    await expect(page.locator('.summary')).toContainText('Les prérequis sont conseillés');
    for (const n of [1, 2, 3, 4]) {
      await expect(
        page.getByRole('heading', { level: 3, name: new RegExp(`^Étape ${n}`) }),
      ).toBeVisible();
    }
    // Fondamentaux est prête et conseillée.
    const step = (titre: string) =>
      page
        .locator('li.step')
        .filter({ has: page.getByRole('heading', { level: 4, name: titre, exact: true }) });
    await expect(step('Fondamentaux de la cybersécurité')).toContainText('Prête');
    await expect(page.locator('li.step')).toHaveCount(10);
    // Réseaux, Durcir, Identités et Gouvernance sont publiées, mais leur prérequis n'est pas encore fait.
    for (const titre of [
      'Réseaux et protocoles, vus par la sécurité',
      'Durcir les systèmes (Linux, Windows)',
      'Identités et accès',
      'Gouvernance, risques et conformité',
    ]) {
      await expect(step(titre)).toContainText('Prérequis à faire');
      await expect(step(titre)).toContainText('Conseillé avant : Fondamentaux de la cybersécurité');
    }
    await expect(step('Cryptographie appliquée')).toContainText('Prérequis à faire');
    await expect(step('Cryptographie appliquée')).toContainText(
      'Conseillé avant : Réseaux et protocoles, vus par la sécurité',
    );
    await expect(step('Sécurité des applications web')).toContainText('Prérequis à faire');
    await expect(step('Sécurité des applications web')).toContainText(
      'Conseillé avant : Réseaux et protocoles, vus par la sécurité, Identités et accès',
    );
    await expect(step('Sécurité du cloud et des conteneurs')).toContainText('Prérequis à faire');
    await expect(step('Sécurité du cloud et des conteneurs')).toContainText(
      'Conseillé avant : Durcir les systèmes (Linux, Windows), Identités et accès',
    );
    await expect(step('Détection et supervision')).toContainText('Prérequis à faire');
    await expect(step('Détection et supervision')).toContainText(
      'Conseillé avant : Réseaux et protocoles, vus par la sécurité, Durcir les systèmes (Linux, Windows)',
    );
    await expect(step('Réponse aux incidents et gestion de crise')).toContainText(
      'Conseillé avant : Détection et supervision',
    );
    await expect(page.locator('.summary')).toContainText('Fondamentaux de la cybersécurité');
    await expect(step('Sécurité du cloud et des conteneurs')).toContainText(
      'Après : Durcir les systèmes (Linux, Windows), Identités et accès',
    );
    const graph = page.getByRole('img', { name: /Graphe du cursus/ });
    if (info.project.name === 'mobile-375') await expect(graph).toBeHidden();
    else await expect(graph).toBeVisible();
    await expectNoHorizontalOverflow(page);

    await page.getByRole('link', { name: 'Commencer : Fondamentaux de la cybersécurité' }).click();
    await expect(
      page.getByRole('heading', { level: 1, name: 'Fondamentaux de la cybersécurité' }),
    ).toBeVisible();
  });

  test('l’équipe formation compose un cursus, sans boucle, puis le supprime', async ({
    page,
  }, info) => {
    const id = `essai-${info.project.name}-${info.workerIndex}-${Date.now()}`;
    await playAs(page, 'Bruno Lefèvre');
    await openAdmin(page, 'Cursus');
    await expect(page.getByRole('heading', { level: 1, name: 'Cursus' })).toBeVisible();
    await page.getByRole('link', { name: 'Nouveau cursus' }).click();

    await page.getByLabel('Identifiant', { exact: true }).fill(id);
    await page.getByLabel('Titre', { exact: true }).fill(`Cursus d’essai ${id}`);
    // Une formation publiée : son titre se remplit tout seul.
    const first = page.getByRole('group', { name: 'Formation 1' });
    await first.getByLabel('Identifiant de la formation').fill('togaf10');
    await first.getByLabel('Identifiant de la formation').blur();
    await expect(first.getByLabel('Titre prévu')).toHaveValue(
      "Architecture d'entreprise avec TOGAF 10",
    );

    // Une formation à venir, après la première.
    await page.getByRole('button', { name: 'Ajouter une formation' }).click();
    const second = page.getByRole('group', { name: 'Formation 2' });
    await second.getByLabel('Identifiant de la formation').fill('suite-a-venir');
    await second.getByLabel('Identifiant de la formation').blur();
    await second.getByLabel('Titre prévu').fill('La suite, à venir');
    await second.getByRole('checkbox', { name: "Architecture d'entreprise avec TOGAF 10" }).check();
    await expect(page.getByText('Étapes calculées')).toBeVisible();

    // Une boucle est signalée et bloque l'enregistrement.
    await first.getByRole('checkbox', { name: 'La suite, à venir' }).check();
    await expect(page.getByText('Les prérequis forment une boucle')).toBeVisible();
    await first.getByRole('checkbox', { name: 'La suite, à venir' }).uncheck();
    await expectNoHorizontalOverflow(page);

    await page.getByRole('button', { name: 'Enregistrer' }).click();
    await expect(page).toHaveURL(new RegExp(`/cursus/${id}$`));
    await expect(
      page.getByText('Brouillon : ce cursus n’est visible que de l’équipe formation.'),
    ).toBeVisible();
    await expect(page.locator('li.step').filter({ hasText: 'La suite, à venir' })).toContainText(
      'Bientôt disponible',
    );

    await openAdmin(page, 'Cursus');
    const row = page.locator('li.row').filter({ hasText: `Cursus d’essai ${id}` });
    await expect(row).toContainText('Brouillon · 2 formations · 1 publiée');
    await row.getByRole('button', { name: /^Supprimer/ }).click();
    await confirmDialog(page, 'Supprimer');
    await expect(row).toHaveCount(0);
  });

  test('l’équipe formation exporte un cursus, puis l’importe sous un autre identifiant', async ({
    page,
  }, info) => {
    const id = `import-${info.project.name}-${info.workerIndex}-${Date.now()}`;
    await playAs(page, 'Bruno Lefèvre');
    const exported = await page.request.get('/api/cursus/cybersecurite/export');
    expect(exported.ok()).toBe(true);
    expect(exported.headers()['content-disposition']).toContain('cybersecurite.cursus.json');
    const file = (await exported.json()) as Record<string, unknown>;
    expect(file['format']).toBe('3s-cursus');

    await openAdmin(page, 'Cursus');
    const zone = page.locator('app-cursus-import');
    // Un fichier qui n'est pas un cursus est refusé, avec la raison.
    await zone.getByLabel('Choisir un fichier').setInputFiles({
      name: 'faux.cursus.json',
      mimeType: 'application/json',
      buffer: Buffer.from('{"format":"autre"}'),
    });
    await expect(zone.getByRole('alert')).toContainText("ce fichier n'est pas un cursus");
    await zone.getByRole('button', { name: 'Annuler' }).click();

    await zone.getByLabel('Choisir un fichier').setInputFiles({
      name: `${id}.cursus.json`,
      mimeType: 'application/json',
      buffer: Buffer.from(JSON.stringify({ ...file, id, titre: `Cursus importé ${id}` })),
    });
    await expect(zone).toContainText('10 formations');
    await expect(zone).toContainText('il arrivera en brouillon');
    await zone.getByRole('button', { name: 'Importer', exact: true }).click();

    const row = page.locator('li.row').filter({ hasText: `Cursus importé ${id}` });
    await expect(row).toContainText('Brouillon · 10 formations');
    await expectNoHorizontalOverflow(page);
    await row.getByRole('button', { name: /^Supprimer/ }).click();
    await confirmDialog(page, 'Supprimer');
    await expect(row).toHaveCount(0);
  });

  test('le catalogue présente les cursus publiés', async ({ page }) => {
    await playAs(page, 'Emma Petit');
    await page.goto('/catalogue');
    const section = page.getByRole('region', { name: 'Cursus' });
    await expect(
      section.getByRole('heading', {
        level: 3,
        name: 'Cybersécurité : du socle à la réponse aux incidents',
      }),
    ).toBeVisible();
    await expect(section).toContainText('0/10 formations terminées');
    await expect(section).not.toContainText('Brouillon');
    await expectNoHorizontalOverflow(page);

    // Un cursus est fait de parcours en ligne : le filtre « Sur site » le masque.
    const formats = page.getByRole('group', { name: 'Format' });
    await formats.getByRole('button', { name: 'Sur site' }).click();
    await expect(section).toHaveCount(0);
    await formats.getByRole('button', { name: 'En ligne' }).click();
    await page.getByLabel('Rechercher une formation').fill('cybersecurite');
    await expect(section).toBeVisible();
    await page.getByLabel('Rechercher une formation').fill('togaf');
    await expect(section).toHaveCount(0);
    await page.getByLabel('Rechercher une formation').fill('');

    await section
      .getByRole('link', {
        name: 'Voir le cursus « Cybersécurité : du socle à la réponse aux incidents »',
      })
      .click();
    await expect(
      page.getByRole('heading', {
        level: 1,
        name: 'Cybersécurité : du socle à la réponse aux incidents',
      }),
    ).toBeVisible();
  });
});
