import { test, expect } from '@fixtures/ui';
import { users } from '@data/users';
import invalidLogins from './login.json';

// These tests need a logged-out browser, so drop the saved session
test.use({ storageState: { cookies: [], origins: [] } });

test.describe('Login', () => {
  test.beforeEach(async ({ loginPage }) => {
    await loginPage.goto();
  });

  test('valid user can log in', { tag: '@smoke' }, async ({ loginPage, inventoryPage }) => {
    await loginPage.login(users.standard);
    await inventoryPage.expectLoaded();
  });

  // Data-driven: one independent test per row in login.json
  test.each('shows an error', {tag:['@smoke']} ,async ({ loginPage, data }) => {
    await loginPage.login(data.user);
    await expect(loginPage.error).toContainText(data.error);
  }, invalidLogins);
});
