import { test, expect } from '@fixtures/ui';

// SauceDemo has no backend API, so this uses Playwright's own mocking demo page
const PAGE = 'https://demo.playwright.dev/api-mocking/';
const API = '**/api/v1/fruits';

test.describe('Network interception', () => {
  test('replace a response with a mock', async ({ page }) => {
    // Register the route BEFORE the navigation that triggers the request
    await page.route(API, (route) => route.fulfill({ json: [{ name: 'Mocked Mango', id: 1 }] }));
    await page.goto(PAGE);
    await expect(page.getByText('Mocked Mango')).toBeVisible();
    await expect(page.getByText('Strawberry')).toBeHidden();
  });

  test('modify a real response', async ({ page }) => {
    await page.route(API, async (route) => {
      const response = await route.fetch();
      const fruits = await response.json();
      await route.fulfill({ response, json: [...fruits, { name: 'Extra Fruit', id: 999 }] });
    });
    await page.goto(PAGE);
    await expect(page.getByText('Extra Fruit')).toBeVisible();
    await expect(page.getByText('Strawberry')).toBeVisible();
  });

  test('wait for a specific response', async ({ page }) => {
    // Start waiting first, act second: otherwise the response can be missed
    const responsePromise = page.waitForResponse(API);
    await page.goto(PAGE);
    const response = await responsePromise;
    expect(response.ok()).toBe(true);
  });
});
