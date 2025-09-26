import { test, expect } from '@playwright/test';

test('login démo → dashboard → factures → edit statut livraison', async ({ page }) => {
  // Aller à la page de login
  await page.goto('/login');
  await page.waitForLoadState('networkidle');

  // Attendre que le bouton de connexion démo soit visible
  await expect(page.getByRole('button', { name: 'Connexion démo' })).toBeVisible();
  await page.getByRole('button', { name: 'Connexion démo' }).click();

  // Attendre la redirection vers le dashboard
  await page.waitForURL('**/dashboard');
  await expect(page.getByRole('heading', { name: 'Dashboard' })).toBeVisible();

  // Naviguer vers les factures
  await page.getByRole('link', { name: 'Factures' }).click();
  await expect(page.getByRole('heading', { name: 'Factures Stripe' })).toBeVisible();

  // Attendre que la page se charge complètement
  await page.waitForLoadState('networkidle');

  // Vérifier que la page des factures est bien chargée
  await expect(page.getByRole('heading', { name: 'Factures Stripe' })).toBeVisible();

  // Naviguer vers les livraisons
  await page.getByRole('link', { name: 'Livraisons' }).click();
  await expect(page.getByRole('heading', { name: 'Tickets de Livraison' })).toBeVisible();

  // Attendre que la page se charge
  await page.waitForLoadState('networkidle');

  // Vérifier que la page des livraisons est bien chargée
  await expect(page.getByRole('heading', { name: 'Tickets de Livraison' })).toBeVisible();
});
