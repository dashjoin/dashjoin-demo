import { expect, test } from '@dashjoin/test';

// writes to the real database: everything created here is tracked and deleted after the test

test('the before-create trigger of ORDERS fills in the order date', async ({ dj }) => {
  await dj.login();
  const id = await dj.freeId('northwind', 'ORDERS', 20000, 32000); // ORDER_ID is a smallint
  await dj.create('northwind', 'ORDERS', id, { ORDER_ID: id, CUSTOMER_ID: 'ALFKI' });
  const today = await dj.expression('$substring($now(), 0, 10)');
  expect((await dj.read('northwind', 'ORDERS', id)).ORDER_DATE).toBe(today);
});
