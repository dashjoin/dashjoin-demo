import { expect, test } from '@dashjoin/test';

// writes to the real database: everything created here is tracked and deleted after the test

test.beforeEach(async ({ dj }) => {
  await dj.login();
});

test('create a category in the UI, verify it in the database', async ({ dj, page }) => {
  const id = await dj.freeId('northwind', 'CATEGORIES', 20000, 32000); // CATEGORY_ID is a smallint
  const name = dj.mark('Test category', 15); // CATEGORY_NAME is varchar(15)

  await dj.goTable('northwind', 'CATEGORIES');
  const form = dj.widget('New Record');
  await form.getByLabel(/^CATEGORY_ID/).fill(String(id));
  await form.getByLabel(/^CATEGORY_NAME/).fill(name);
  await form.getByLabel(/^DESCRIPTION/).fill('created by an app test');
  dj.track('northwind', 'CATEGORIES', id); // registered before the click: a failing test still cleans up
  await form.getByRole('button', { name: /create/i }).click();

  await expect(dj.toast()).toContainText(/created/i);
  await expect(page).toHaveURL(new RegExp(`/northwind/CATEGORIES/${id}$`)); // the record page

  // the transaction reached the database
  const stored = await dj.read('northwind', 'CATEGORIES', id);
  expect(stored).toMatchObject({ CATEGORY_ID: id, CATEGORY_NAME: name, DESCRIPTION: 'created by an app test' });
});

test('edit a category in the UI', async ({ dj }) => {
  const id = await dj.freeId('northwind', 'CATEGORIES', 20000, 32000);
  await dj.create('northwind', 'CATEGORIES', id, { CATEGORY_ID: id, CATEGORY_NAME: dj.mark('Before', 15) });

  await dj.goRecord('northwind', 'CATEGORIES', id);
  const name = dj.mark('After', 15);
  const form = dj.widget('edit');
  await form.getByLabel(/^CATEGORY_NAME/).fill(name);
  await form.getByRole('button', { name: /save/i }).click();
  await expect(dj.toast()).toContainText(/saved/i);

  expect((await dj.read('northwind', 'CATEGORIES', id)).CATEGORY_NAME).toBe(name);
});
