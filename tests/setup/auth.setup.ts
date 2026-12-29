import { test as setup, expect } from '@fixtures/ui';
import { STORAGE_STATE } from '@config/env';
import { users } from '@data/users';

setup('log in and save session', async ({ page, loginPage, inventoryPage }) => {
  await loginPage.goto();
  await loginPage.login(users.standard);
  // Wait until login has really finished before saving the state
  await expect(inventoryPage.header.title).toHaveText('Products');
  await page.context().storageState({ path: STORAGE_STATE });
});
