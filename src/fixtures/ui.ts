import { test as base, expect as baseExpect, type Locator } from '@playwright/test';
import { LoginPage } from '@pages/LoginPage';
import { InventoryPage } from '@pages/InventoryPage';
import { CartPage } from '@pages/CartPage';
import { CheckoutPage } from '@pages/CheckoutPage';
import { UiUtils } from '@utils/uiUtils';

type UiFixtures = {
  loginPage: LoginPage;
  inventoryPage: InventoryPage;
  cartPage: CartPage;
  checkoutPage: CheckoutPage;
  uiUtils: UiUtils;
  consoleErrors: void;
};

export const test = base.extend<UiFixtures>({
  // Lazy: a page object is built only when a test asks for it by name
  loginPage: async ({ page }, use) => use(new LoginPage(page)),
  inventoryPage: async ({ page }, use) => use(new InventoryPage(page)),
  cartPage: async ({ page }, use) => use(new CartPage(page)),
  checkoutPage: async ({ page }, use) => use(new CheckoutPage(page)),

  // Helpers for the test's main tab
  uiUtils: async ({ page }, use) => {
    await use(new UiUtils(page));
  },

  // auto: runs for every test. Before use() = setup, after use() = teardown.
  consoleErrors: [
    async ({ page }, use, testInfo) => {
      const errors: string[] = [];
      page.on('console', (msg) => {
        if (msg.type() === 'error') errors.push(msg.text());
      });

      await use();

      if (testInfo.status !== testInfo.expectedStatus && errors.length > 0) {
        await testInfo.attach('console-errors', { body: errors.join('\n'), contentType: 'text/plain' });
      }
    },
    { auto: true },
  ],
});

/** Custom matcher: await expect(locator).toHavePrice(29.99) */
export const expect = baseExpect.extend({
  async toHavePrice(locator: Locator, price: number) {
    const expected = `$${price.toFixed(2)}`;
    let pass = true;
    try {
      // Delegating to a built-in web-first assertion gives us auto-retry for free
      const assertion = baseExpect(locator);
      await (this.isNot ? assertion.not : assertion).toHaveText(expected, { timeout: this.timeout });
      pass = !this.isNot;
    } catch {
      pass = this.isNot;
    }
    return {
      pass,
      name: 'toHavePrice',
      expected,
      message: () => `Expected ${locator} ${this.isNot ? 'not ' : ''}to have price ${expected}`,
    };
  },
});
