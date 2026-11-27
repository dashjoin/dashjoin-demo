import { expect, test } from '@dashjoin/test';

// the login page: a layout from assets/logincfg.json whose button form calls $login(...)

test('a wrong password shows an error and stays on the login page', async ({ page, dj }) => {
  await dj.open('/login');
  await page.getByLabel(/^User/).fill(process.env.DJ_USER!);
  await page.getByLabel(/^Password/).fill('not-the-password');
  await page.getByLabel(/^Password/).press('Enter');
  await expect(dj.toast()).toContainText(/invalid/i);
  await expect(page).toHaveURL(/\/login$/);
});

test('signing in returns to the page that required it', async ({ page, dj }) => {
  await dj.goPage('Home'); // not signed in: the app sends us to the login page
  await expect(page).toHaveURL(/\/login$/);
  await page.getByLabel(/^User/).fill(process.env.DJ_USER!);
  await page.getByLabel(/^Password/).fill(process.env.DJ_PASSWORD!);
  await page.getByRole('button', { name: /sign in/i }).click();
  await expect(page).toHaveURL(/\/page\/Home$/);
  await expect(dj.widget('Revenue by month').locator('canvas')).toBeVisible();
});
