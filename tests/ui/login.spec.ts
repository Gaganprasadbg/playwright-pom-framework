import { test, expect } from '@fixtures/ui';
import { users } from '@data/users';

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

  // Data-driven: one independent test per row
  const invalidCases = [
    { name: 'locked user', user: users.locked, error: 'this user has been locked out' },
    { name: 'wrong password', user: { username: 'standard_user', password: 'nope' }, error: 'do not match any user' },
    { name: 'empty username', user: { username: '', password: 'x' }, error: 'Username is required' },
    { name: 'empty password', user: { username: 'standard_user', password: '' }, error: 'Password is required' },
  ];

  for (const { name, user, error } of invalidCases) {
    test(`shows an error for ${name}`, async ({ loginPage }) => {
      await loginPage.login(user);
      await expect(loginPage.error).toContainText(error);
    });
  }

});
