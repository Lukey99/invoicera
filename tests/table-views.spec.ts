import { test, expect } from '@playwright/test';

test.describe('Système de vues de table', () => {
  test.beforeEach(async ({ page }) => {
    // Naviguer vers la page de démonstration des vues
    await page.goto('/demo-table-views');
  });

  test('affiche la page de démonstration des vues', async ({ page }) => {
    await expect(page).toHaveTitle(/Invoicera/);
    await expect(page.locator('h1').filter({ hasText: 'Démo - Vues de table' })).toBeVisible();
  });

  test('affiche le sélecteur de vues', async ({ page }) => {
    // Attendre que le sélecteur de vues soit visible
    const viewSelector = page
      .locator('button')
      .filter({ hasText: /Sélectionner une vue|Vue par défaut/ })
      .first();
    await expect(viewSelector).toBeVisible({ timeout: 10000 });
  });

  test('ouvre le dropdown des vues', async ({ page }) => {
    // Attendre que le sélecteur de vues soit visible
    const viewSelector = page
      .locator('button')
      .filter({ hasText: /Sélectionner une vue|Vue par défaut/ })
      .first();
    await expect(viewSelector).toBeVisible({ timeout: 10000 });

    // Cliquer sur le sélecteur de vues
    await viewSelector.click();

    // Vérifier que le dropdown s'ouvre
    await expect(page.locator('text=Vue par défaut').nth(1)).toBeVisible({ timeout: 5000 }); // Le deuxième (dans le dropdown)
    await expect(page.locator('text=Vue personnalisée')).toBeVisible({ timeout: 5000 });
  });

  test('affiche les métriques', async ({ page }) => {
    // Attendre que les métriques soient visibles
    await expect(page.locator('text=Total éléments')).toBeVisible({ timeout: 10000 });
    await expect(page.locator('text=Actifs').first()).toBeVisible({ timeout: 5000 }); // Le premier (titre de la métrique)
    await expect(page.locator('text=Priorité élevée')).toBeVisible({ timeout: 5000 });
  });

  test('affiche la table de données', async ({ page }) => {
    // Attendre que la table soit visible
    await expect(page.locator('table')).toBeVisible({ timeout: 10000 });
    await expect(page.locator('th').filter({ hasText: 'Nom' })).toBeVisible({ timeout: 5000 });
    await expect(page.locator('th').filter({ hasText: 'Statut' })).toBeVisible({ timeout: 5000 });
  });
});
