import {
  test as base,
  expect as baseExpect,
  type Locator,
  type TestDetails,
  type TestInfo,
  type TestType,
} from '@playwright/test';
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

const uiTest = base.extend<UiFixtures>({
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

// Every fixture a UI test can ask for: page, loginPage, inventoryPage...
type AllFixtures = typeof uiTest extends TestType<infer T, infer W> ? T & W : never;
type Row = { name: string; locale?: string };

type EachBody<T> = (fixtures: AllFixtures & { data: T }, testInfo: TestInfo) => Promise<void> | void;

// Same shapes as Playwright's test(), with the rows added at the end
type Each = {
  <T extends Row>(title: string, body: EachBody<T>, rows: readonly T[]): void;
  <T extends Row>(title: string, details: TestDetails, body: EachBody<T>, rows: readonly T[]): void;
};

/**
 * Creates one test for each row, like Examples in Cucumber. The test reads its row from `data`.
 * `name` must be unique. Add `locale` to run a row in another browser language.
 * Reports show this file as the test's location, so run these tests with -g "title".
 */
function createEach(mode?: 'only' | 'skip' | 'fixme' | 'fail'): Each {
  return <T extends Row>(
    title: string,
    ...args: [EachBody<T>, readonly T[]] | [TestDetails, EachBody<T>, readonly T[]]
  ) => {
    // Details (tag, annotation) are optional, so there are 2 or 3 more arguments
    const [details, body, rows] = args.length === 3 ? args : [{}, ...args];

    for (const row of rows) {
      const rowTest = uiTest.extend<{ data: T }>({
        data: async ({}, use) => {
          await use(row);
        },
        locale: async ({ locale }, use) => {
          await use(row.locale ?? locale);
        },
      });
      const run = mode ? rowTest[mode] : rowTest; // rowTest.skip, rowTest.only... or plain rowTest
      // body goes to Playwright unchanged, because it reads the { ... } to see which fixtures to create
      run(`${title} [${row.name}]`, details, body);
    }
  };
}

/** Playwright's test + our fixtures + test.each, test.each.only, .skip, .fixme and .fail */
export const test = Object.assign(uiTest, {
  each: Object.assign(createEach(), {
    only: createEach('only'),
    skip: createEach('skip'),
    fixme: createEach('fixme'),
    fail: createEach('fail'),
  }),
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
