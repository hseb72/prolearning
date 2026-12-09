import { expect, test, type Page } from '@playwright/test';
import { ADMIN, expectNoHorizontalOverflow, login } from './support';

/** Démonstration, en jouant le compte fictif donné. */
async function playAs(page: Page, persona: string): Promise<void> {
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

test.describe('avis et signalements', () => {
  test('un apprenant signale un problème, l’équipe formation y répond', async ({ page }, info) => {
    const description = `Le schéma ne s’affiche pas (${info.project.name}, ${Date.now()}).`;
    await login(page, ADMIN);
    await playAs(page, 'Emma Petit');

    // Depuis une activité : nature du problème, description, envoi.
    await page.goto('/parcours/togaf10/m1-pourquoi-ae/probleme');
    await page.getByRole('button', { name: 'Signaler un problème' }).click();
    const dialog = page.getByRole('dialog', { name: 'Signaler un problème' });
    await expect(dialog).toContainText('Module 1 ›');
    await dialog.getByRole('radio', { name: /Contenu inaccessible/ }).check();
    await dialog.getByRole('button', { name: 'Envoyer' }).click();
    await expect(dialog.getByRole('alert')).toHaveText('Décrivez le problème.');
    await dialog.getByLabel('Description').fill(description);
    await dialog.getByRole('button', { name: 'Envoyer' }).click();
    await expect(dialog).toBeHidden();
    await expect(page.locator('.toast')).toContainText('Signalement envoyé.');

    // L'équipe formation le prend en charge, puis le corrige en répondant.
    await playAs(page, 'Bruno Lefèvre');
    await page.goto('/administration/signalements');
    await page.getByRole('button', { name: /^Nouveau/ }).click();
    const item = page.locator('li.report').filter({ hasText: description });
    await expect(item).toContainText('Signalé par Emma Petit');
    await expect(item).toContainText('Contenu inaccessible');
    await item.getByLabel('Nouveau statut').selectOption({ label: 'Corrigé' });
    await item.getByRole('button', { name: 'Enregistrer' }).click();
    await expect(page.locator('.toast')).toContainText('Expliquez votre décision');
    await item.getByLabel('Réponse à l’auteur').fill('Schéma republié en version 1.0.1.');
    await item.getByRole('button', { name: 'Enregistrer' }).click();
    await expect(page.locator('.toast')).toContainText(/Signalement\s:\s+corrigé/);
    await expectNoHorizontalOverflow(page);

    // L'auteur lit la réponse dans « Mes demandes ».
    await playAs(page, 'Emma Petit');
    await page.goto('/demandes');
    const mine = page.getByRole('region', { name: 'Mes signalements' });
    const answered = mine.locator('li').filter({ hasText: description });
    await expect(answered).toContainText('Corrigé');
    await expect(answered).toContainText('Schéma republié en version 1.0.1.');
    await expectNoHorizontalOverflow(page);
  });

  test('l’équipe formation lit les avis, anonymes ; la moyenne s’affiche sur la carte', async ({
    page,
  }) => {
    await login(page, ADMIN);
    await playAs(page, 'David Moreau');
    await page.goto('/parcours');
    await expect(
      page.locator('app-course-card').filter({ hasText: 'TOGAF' }).first(),
    ).toContainText('★ 4,2 sur 5 · 5 avis');

    await playAs(page, 'Bruno Lefèvre');
    await page.goto('/administration/avis');
    const togaf = page.locator('li.summary').filter({ hasText: 'TOGAF' }).first();
    await expect(togaf).toContainText('4,2 sur 5 · 5 avis');
    await togaf.getByRole('button', { name: 'Voir les avis' }).click();
    await expect(togaf).toContainText('Le glossaire aide beaucoup.');
    await expect(togaf).not.toContainText('Chloé');
    await expectNoHorizontalOverflow(page);
  });
});
