import { expect, test } from '@dashjoin/test';

// read-only: checks pages against the data they show, without assuming fixed numbers

test.beforeEach(async ({ dj }) => {
  await dj.login();
});

test('the dashboard draws its charts', async ({ dj }) => {
  await dj.goPage('Home');
  for (const title of ['Revenue by month', 'Revenue by category'])
    await expect(dj.widget(title).locator('canvas')).toBeVisible();
});

test('the sales query returns one row per category and month', async ({ dj }) => {
  const rows: { Category: string; Month: string }[] = await dj.query('northwind', 'nw-sales', { year: 1997, country: '' });
  expect(rows.length).toBeGreaterThan(0);
  expect(rows.every((r) => r.Month.startsWith('1997-'))).toBe(true);
  const keys = rows.map((r) => r.Category + r.Month);
  expect(new Set(keys).size).toBe(keys.length);
});

test('the kiosk counts what the database has', async ({ dj }) => {
  const orders = await dj.expression("$count($all('northwind', 'ORDERS'))");
  await dj.goPage('Kiosk');
  await expect(dj.page.locator('section[data-widget="stat"]').filter({ hasText: 'Open orders' }).first()).toBeVisible();
  await expect(dj.page.locator('section[data-widget="stat"]').first()).toContainText(String(orders));
});
