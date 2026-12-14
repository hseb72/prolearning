import AxeBuilder from '@axe-core/playwright';
import { expect, test, type Page } from '@playwright/test';
import { ADMIN, expectNoHorizontalOverflow, login } from './support';

// Définitions du glossaire dans le lecteur : bulle sur chaque terme balisé `[[terme]]`,
// glossaire complet dans un panneau, au clavier, à la souris et au toucher.

const LESSON = '/parcours/cyber-reseaux/r1-ce-qui-circule/couches-et-adresses';
const TAGS = ['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa'];

async function demoAs(page: Page, persona: string): Promise<void> {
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

async function expectNoViolation(page: Page, what: string): Promise<void> {
  const { violations } = await new AxeBuilder({ page }).withTags(TAGS).analyze();
  expect(
    violations.map((v) => `${v.id} : ${v.nodes.map((n) => n.target.join(' ')).join(', ')}`),
    what,
  ).toEqual([]);
}

test.describe('glossaire dans le lecteur', () => {
  test.beforeEach(async ({ page }) => {
    await demoAs(page, 'Emma Petit');
    await page.goto(LESSON);
    await expect(page.getByRole('heading', { level: 1 })).toBeVisible();
  });

  test('un terme ouvre sa définition au survol ou au toucher, sans déborder', async ({
    page,
  }, info) => {
    const nat = page.getByRole('button', { name: 'NAT', exact: true });
    const tip = page.locator('#glossary-tip');
    await nat.scrollIntoViewIfNeeded();
    if (info.project.name === 'mobile-375') {
      await nat.click();
      await expect(nat).toHaveAttribute('aria-expanded', 'true');
    } else {
      await nat.hover();
      await expect(nat).toHaveAttribute('aria-expanded', 'false');
    }
    await expect(tip).toBeVisible();
    await expect(tip).toContainText('NAT');
    await expect(tip).toContainText(/Traduction d.adresses/);
    const box = (await tip.boundingBox())!;
    const width = page.viewportSize()!.width;
    expect(box.x).toBeGreaterThanOrEqual(0);
    expect(box.x + box.width).toBeLessThanOrEqual(width);
    await expectNoHorizontalOverflow(page);
    await expectNoViolation(page, 'bulle ouverte');

    // Un appui ou un clic ailleurs la ferme.
    await page.getByRole('heading', { level: 1 }).click();
    await expect(tip).toBeHidden();
  });

  test('au clavier : bulle, glossaire complet, recherche, retour au terme', async ({ page }) => {
    const nat = page.getByRole('button', { name: 'NAT', exact: true });
    await nat.focus();
    const tip = page.locator('#glossary-tip');
    await expect(tip).toBeVisible();
    await page.keyboard.press('Enter');
    await expect(nat).toHaveAttribute('aria-expanded', 'true');

    // Tab passe du terme au bouton de la bulle.
    await page.keyboard.press('Tab');
    const more = tip.getByRole('button', { name: 'Tout le glossaire' });
    await expect(more).toBeFocused();
    await page.keyboard.press('Enter');

    const panel = page.getByRole('dialog', { name: 'Glossaire' });
    await expect(panel).toBeVisible();
    await expect(tip).toBeHidden();
    await expect(panel.locator('dt', { hasText: /^NAT$/ })).toBeFocused();
    await expect(panel.locator('.gp-entry.on')).toContainText('NAT');
    await expectNoHorizontalOverflow(page);
    await expectNoViolation(page, 'panneau ouvert');

    await panel.getByRole('searchbox', { name: 'Rechercher un terme' }).fill('dmz');
    await expect(panel.locator('dt')).toHaveText(['DMZ']);
    await panel.getByRole('searchbox').fill('aucun-terme');
    await expect(panel.getByText('Aucun terme ne correspond.')).toBeVisible();

    // Échap vide d'abord la recherche (comportement du champ), puis ferme le panneau.
    await page.keyboard.press('Escape');
    await expect(panel.getByRole('searchbox')).toHaveValue('');
    await page.keyboard.press('Escape');
    await expect(panel).toBeHidden();
    await expect(nat).toBeFocused();
  });

  test('le bouton « Glossaire » ouvre le panneau sur la recherche', async ({ page }) => {
    await page.getByRole('button', { name: 'Ouvrir le glossaire' }).click();
    const panel = page.getByRole('dialog', { name: 'Glossaire' });
    await expect(panel.getByRole('searchbox', { name: 'Rechercher un terme' })).toBeFocused();
    await expect(panel.locator('dt').first()).toHaveText('Adresse MAC');
    await panel.getByRole('button', { name: 'Fermer' }).click();
    await expect(panel).toBeHidden();
  });
});
