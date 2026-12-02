import { expect, test } from '@playwright/test';

test.beforeEach(async ({ page }) => {
  await page.goto('/');
});

test('assigns an open visit and persists after reload', async ({ page }) => {
  await page.setViewportSize({ width: 1440, height: 1100 });
  await page.screenshot({ path: 'test-results/cleanops-desktop.png', fullPage: true });
  await page.getByRole('button', { name: 'Demoasiakas D, Avoin', exact: true }).click();
  await page.getByRole('radio', { name: /Sofia Demo/ }).check();
  await page.getByRole('button', { name: 'Vahvista työntekijä' }).click();
  await expect(page.getByRole('status')).toContainText('Sofia Demo vahvistettu');
  await page.reload();
  await expect(page.getByRole('button', { name: 'Demoasiakas D, Vahvistettu', exact: true })).toContainText('Sofia Demo');
});

test('absence flags all visits and supports replacement without double booking', async ({ page }) => {
  await page.getByRole('button', { name: 'Merkitse poissaolevaksi', exact: true }).click();
  await page.getByRole('button', { name: 'Vahvista poissaolo', exact: true }).click();
  await expect(page.getByRole('button', { name: 'Demoasiakas A, Tarvitsee sijaisen', exact: true })).toBeVisible();
  await expect(page.getByRole('button', { name: 'Demoasiakas B, Tarvitsee sijaisen', exact: true })).toBeVisible();
  await expect(page.getByRole('radio', { name: /Anna Demo/ })).toBeDisabled();
  await expect(page.getByRole('radio', { name: /Mikko Demo/ })).toBeDisabled();
  await expect(page.getByText('Päällekkäinen käynti klo 10.00–12.00.')).toBeVisible();
  await page.getByRole('radio', { name: /Laura Demo/ }).check();
  await page.getByRole('button', { name: 'Vahvista työntekijä' }).click();
  await expect(page.getByRole('button', { name: 'Demoasiakas A, Vahvistettu', exact: true })).toContainText('Laura Demo');
  await expect(page.getByRole('button', { name: 'Demoasiakas B, Tarvitsee sijaisen', exact: true })).toBeVisible();
  await page.reload();
  await expect(page.getByRole('radio', { name: /Anna Demo/ })).toBeDisabled();
});

test('evening visit stays unresolved and explains the next step', async ({ page }) => {
  await page.getByRole('button', { name: 'Demoasiakas E, Avoin', exact: true }).click();
  await expect(page.getByText('Ei ajallisesti käytettävissä olevia työntekijöitä.')).toBeVisible();
  await expect(page.getByRole('button', { name: 'Vahvista työntekijä' })).toBeDisabled();
  await expect(page.getByRole('radio', { name: /Sofia Demo/ })).toBeDisabled();
});

test('reset requires confirmation and restores initial data', async ({ page }) => {
  await page.getByRole('button', { name: 'Merkitse poissaolevaksi', exact: true }).click();
  await page.getByRole('button', { name: 'Vahvista poissaolo', exact: true }).click();
  await page.getByRole('button', { name: 'Palauta demotiedot', exact: true }).click();
  await page.getByRole('button', { name: 'Vahvista palautus', exact: true }).click();
  await expect(page.getByRole('button', { name: 'Demoasiakas A, Vahvistettu', exact: true })).toContainText('Anna Demo');
  await page.reload();
  await expect(page.getByRole('button', { name: 'Demoasiakas B, Vahvistettu', exact: true })).toContainText('Anna Demo');
});

test('recovers gracefully from corrupted browser data', async ({ page }) => {
  await page.evaluate(() => localStorage.setItem('cleanops-demo-v1', '{invalid'));
  await page.reload();
  await expect(page.getByRole('alert')).toContainText('Esimerkkitiedot on palautettu');
  await expect(page.getByRole('button', { name: 'Demoasiakas A, Vahvistettu', exact: true })).toBeVisible();
});

test('mobile layout has no horizontal overflow and works with keyboard', async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  const visit = page.getByRole('button', { name: 'Demoasiakas D, Avoin', exact: true });
  await visit.focus();
  await page.keyboard.press('Enter');
  const radio = page.getByRole('radio', { name: /Sofia Demo/ });
  await radio.focus();
  await page.keyboard.press('Space');
  await page.getByRole('button', { name: 'Vahvista työntekijä' }).click();
  await expect(page.getByRole('button', { name: 'Demoasiakas D, Vahvistettu', exact: true })).toBeVisible();
  expect(await page.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth)).toBe(true);
  await page.screenshot({ path: 'test-results/cleanops-mobile.png', fullPage: true });
});
