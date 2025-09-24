import { test, expect } from '@playwright/test';

test('login démo → dashboard → factures → edit statut livraison', async ({ page }) => {
  await page.goto('/login');
  await page.getByRole('button', { name: 'Connexion démo' }).click();
  await page.waitForURL('**/dashboard');
  await expect(page.getByRole('heading', { name: 'Dashboard' })).toBeVisible();

  await page.getByRole('link', { name: 'Factures' }).click();
  await expect(page.getByRole('heading', { name: 'Factures Stripe' })).toBeVisible();
  await page
    .getByRole('link', { name: /F-2025|in_/ })
    .first()
    .click();
  await expect(page.getByRole('heading', { name: /Facture/ })).toBeVisible();

  await page.goBack();
  await page.getByRole('link', { name: 'Livraisons' }).click();
  await expect(page.getByRole('heading', { name: 'Livraisons' })).toBeVisible();
  // Ouvrir première livraison
  const firstLink = page.getByRole('link', { name: /LIV-2025/ }).first();
  await firstLink.click();
  await expect(page.getByRole('heading', { name: /LIV-2025/ })).toBeVisible();
  // Changer le stock du premier item
  const select = page.locator('select').first();
  await select.selectOption('out_of_stock');
  await expect(select).toHaveValue('out_of_stock');
});
