import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { expect, test, type Page, type TestInfo } from '@playwright/test';
import { ADMIN, expectNoHorizontalOverflow, login, uniqueEmail, tab } from './support';

// Tests lancés depuis la racine du dépôt (npm run e2e).
const FIXTURE = join(process.cwd(), 'fixtures', 'formations', 'togaf10-m1.formation.json');

interface Question {
  id: string;
  bonnes: string[];
}
interface Activity {
  id: string;
  type: string;
  titre: string;
  obligatoire?: boolean;
  questions?: Question[];
  paires?: { gauche: string; droite: string }[];
}
interface Formation {
  id: string;
  titre: string;
  version: string;
  modules: { id: string; titre: string; activites: Activity[] }[];
}

/**
 * Publie la formation exemple en production, sous un identifiant propre au test, par l'API
 * (le parcours d'import et de publication à l'écran est couvert par formations.spec.ts).
 */
async function publishExample(page: Page, info: TestInfo): Promise<Formation> {
  const formation = JSON.parse(readFileSync(FIXTURE, 'utf8')) as Formation;
  formation.id = `e2e-parcours-${info.project.name}-${Date.now()}`;
  formation.titre = `${formation.titre} (parcours, ${info.project.name})`;

  await login(page, ADMIN);
  const api = page.request;
  const imported = await api.post('/api/formations/import', {
    headers: { 'content-type': 'application/octet-stream' },
    data: Buffer.from(JSON.stringify(formation, null, 2), 'utf8'),
  });
  expect(imported.status()).toBe(201);
  const published = await api.post(
    `/api/formations/${formation.id}/versions/${formation.version}/publication`,
    { data: {} },
  );
  expect(published.ok()).toBe(true);
  await page.context().clearCookies();
  return formation;
}

/** L'activité courante est marquée « Faite » ou « Réussie » dans la navigation du module. */
async function expectStatus(page: Page, titre: string, statut: string): Promise<void> {
  const nav = page.getByRole('navigation', { name: 'Activités du module' });
  await expect(nav.getByRole('link', { name: titre })).toContainText(`(${statut})`);
}

async function next(page: Page): Promise<void> {
  await page.getByRole('link', { name: 'Activité suivante' }).click();
}

test.describe('parcours en ligne', () => {
  test('un collaborateur suit la formation exemple jusqu’au bout', async ({ page }, info) => {
    test.slow();
    const formation = await publishExample(page, info);
    const module = formation.modules[0]!;

    await login(page, uniqueEmail('apprenant', info));
    await tab(page, 'Mon parcours en ligne').click();
    await expect(
      page.getByRole('heading', { level: 1, name: 'Mon parcours en ligne' }),
    ).toBeVisible();
    await expect(page.getByText('Pas encore de badge')).toBeVisible();
    await page.getByRole('link', { name: `Ouvrir le parcours « ${formation.titre} »` }).click();
    await expect(page.getByRole('heading', { level: 1, name: formation.titre })).toBeVisible();
    await expect(page.locator('app-stat').first()).toContainText('0/1');
    await expectNoHorizontalOverflow(page);
    await page.getByRole('link', { name: `Commencer : ${module.titre}` }).click();

    for (const activity of module.activites) {
      await expect(page.getByRole('heading', { level: 1, name: activity.titre })).toBeVisible();
      await expectNoHorizontalOverflow(page);
      // « J'ai lu, continuer » passe lui-même à l'activité suivante.
      let advanced = false;

      switch (activity.type) {
        case 'lecon': {
          // Les blocs « Approfondir » sont repliés par défaut.
          for (const details of await page.locator('article app-deepen details').all()) {
            await expect(details).not.toHaveAttribute('open');
          }
          await page.getByRole('button', { name: 'J’ai lu, continuer' }).click();
          await expectStatus(page, activity.titre, 'Faite');
          advanced = activity !== module.activites.at(-1);
          if (advanced) {
            // On arrive au début de l'activité suivante, titre visible et focalisé.
            const following = module.activites[module.activites.indexOf(activity) + 1]!;
            const title = page.getByRole('heading', { level: 1, name: following.titre });
            await expect(title).toBeFocused();
            await expect(title).toBeInViewport();
          }
          break;
        }
        case 'association': {
          for (const paire of activity.paires!) {
            await page
              .getByRole('combobox', { name: `Associer « ${paire.gauche} »` })
              .selectOption(paire.droite);
          }
          await page.getByRole('button', { name: 'Vérifier' }).click();
          await expect(page.getByText('Toutes les associations sont justes !')).toBeVisible();
          await expectStatus(page, activity.titre, 'Faite');
          break;
        }
        case 'scenario': {
          // Entièrement au clavier : le meilleur chemin donne trois étoiles.
          await page.getByRole('button', { name: 'Commencer le cas pratique' }).focus();
          await page.keyboard.press('Enter');
          await page.getByRole('button', { name: /Clarifier avec lui/ }).click();
          await expect(page.getByText('Bon réflexe : partir de la vision métier.')).toBeVisible();
          await page.getByRole('button', { name: 'Suite', exact: true }).click();
          await page.getByRole('button', { name: /La vente en magasin et en ligne/ }).focus();
          await page.keyboard.press('Enter');
          await expect(page.getByText('3 étoiles sur 3').first()).toBeVisible();
          await expectStatus(page, activity.titre, 'Faite');
          break;
        }
        case 'fiches':
          // Facultative : on passe.
          expect(activity.obligatoire).toBe(false);
          break;
        case 'quiz': {
          // Une question à la fois ; toutes les réponses partent ensemble à la fin.
          await page.getByRole('button', { name: 'Commencer le quiz' }).click();
          for (let n = 1; n <= 5; n++) {
            const fieldset = page.locator('fieldset.question');
            await expect(page.getByText(`Question ${n} / 5`)).toBeVisible();
            const id = (await fieldset.getAttribute('data-question'))!;
            const question = activity.questions!.find((q) => q.id === id)!;
            for (const bonne of question.bonnes) {
              await fieldset
                .locator('label')
                .filter({ has: page.locator(`input[value="${bonne}"]`) })
                .click();
            }
            await page
              .getByRole('button', { name: n < 5 ? 'Question suivante' : 'Valider mes réponses' })
              .click();
          }
          await expect(page.getByText('Quiz réussi.')).toBeVisible();
          await expect(page.getByText('5 bonnes réponses sur 5.')).toBeVisible();
          await expect(page.getByText('Bravo, module terminé !')).toBeVisible();
          await expectStatus(page, activity.titre, 'Réussie');
          break;
        }
        default:
          throw new Error(`Type d'activité non prévu par le test : ${activity.type}`);
      }
      await expectNoHorizontalOverflow(page);
      if (activity !== module.activites.at(-1) && !advanced) await next(page);
    }

    // Fin du module : le message et le bas de l'activité ramènent aux modules.
    const back = page.getByRole('link', { name: 'Revenir aux modules' });
    await expect(back).toHaveCount(2);
    await back.first().click();
    await expect(page.locator('app-stat').first()).toContainText('1/1');
    await expect(page.getByRole('link', { name: `Revoir : ${module.titre}` })).toBeVisible();
    const profile = page.getByRole('region', { name: 'Votre progression' });
    await expect(profile.locator('.lvl')).toHaveText('Initié');
    await expect(profile).toContainText('240 points d’expérience');
    for (const badge of [
      'Premier pas',
      'Module accompli',
      'Sans faute',
      'Stratège',
      'Parcours terminé',
    ]) {
      await expect(profile.locator('app-badge:not(.off)').filter({ hasText: badge })).toHaveCount(
        1,
      );
    }
    await expectNoHorizontalOverflow(page);

    // Décision 5 : privé par défaut ; l'apprenant choisit de publier sa réussite pour tous.
    const share = page.getByRole('group', { name: 'Qui voit votre progression ?' });
    await expect(share.getByRole('radio', { name: /Moi seulement/ })).toBeChecked();
    await share.getByRole('radio', { name: /Tout le monde/ }).check();
    await expect(page.locator('.toast')).toContainText('Choix enregistré : tout le monde.');
    await page.goto('/reussites');
    const card = page.locator('app-achievement-card').filter({ hasText: formation.titre });
    await expect(card).toContainText('Parcours terminé');
    await expect(card).toContainText('Niveau Initié');
    // Et la retire : elle disparaît des réussites.
    await page.goBack();
    await expect(share.getByRole('radio', { name: /Tout le monde/ })).toBeChecked();
    await share.getByRole('radio', { name: /Moi seulement/ }).check();
    await expect(page.locator('.toast')).toContainText('Choix enregistré : moi seulement.');
    await page.goto('/reussites');
    await expect(
      page.locator('app-achievement-card').filter({ hasText: formation.titre }),
    ).toHaveCount(0);

    // Parcours terminé : l'apprenant donne son avis, au clavier, puis le modifie.
    await page.goBack();
    const rating = page.getByRole('region', { name: 'Votre avis sur ce parcours' });
    await rating.getByRole('radio', { name: '4 étoiles sur 5' }).check();
    await rating.getByRole('radio', { name: '4 étoiles sur 5' }).press('ArrowRight');
    await expect(rating.getByRole('radio', { name: '5 étoiles sur 5' })).toBeChecked();
    await rating.getByLabel('Commentaire (facultatif)').fill('Concret et bien rythmé.');
    await rating.getByRole('button', { name: 'Enregistrer mon avis' }).click();
    await expect(page.locator('.toast')).toContainText('votre avis est enregistré');
    await expect(rating).toContainText('Vous avez donné 5 étoiles');
    await rating.getByRole('radio', { name: '3 étoiles sur 5' }).check();
    await rating.getByRole('button', { name: 'Modifier mon avis' }).click();
    await expect(rating).toContainText('Vous avez donné 3 étoiles');
    await expectNoHorizontalOverflow(page);
  });
});
