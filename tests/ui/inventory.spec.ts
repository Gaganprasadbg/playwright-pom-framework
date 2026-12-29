import { test, expect } from '@fixtures/ui';
import { products } from '@data/products';

// No login step anywhere: storageState already did it
test.describe('Inventory', () => {
  test.beforeEach(async ({ inventoryPage }) => {
    await inventoryPage.goto();
  });

  test('shows product details', async ({ inventoryPage }) => {
    const card = inventoryPage.item(products.backpack);
    await expect(inventoryPage.items).toHaveCount(6);
    // soft: records a failure but keeps going, so one run reports every problem
    await expect.soft(card.getByTestId('inventory-item-price')).toHavePrice(29.99);
    // The name matters: the card's links also have role="button", so without it
    // this locator matches 3 elements and fails with a strict mode violation
    await expect.soft(card.getByRole('button', { name: 'Add to cart' })).toBeEnabled();
    await expect.soft(card.getByRole('img')).toBeVisible();
  });

  test('sorts by price, low to high', async ({ inventoryPage }) => {
    const expected = (await inventoryPage.prices()).sort((a, b) => a - b);
    await inventoryPage.sortBy('lohi');
    // poll: retries any async function until the assertion passes
    await expect.poll(() => inventoryPage.prices()).toEqual(expected);
  });

  test('cart badge follows add and remove', async ({ inventoryPage }) => {
    await inventoryPage.addToCart(products.backpack);
    await inventoryPage.addToCart(products.bikeLight);
    await expect(inventoryPage.header.cartBadge).toHaveText('2');

    await inventoryPage.removeFromCart(products.backpack);
    await expect(inventoryPage.header.cartBadge).toHaveText('1');
  });

  test('user can log out', async ({ inventoryPage, loginPage }) => {
    await inventoryPage.header.logout();
    await expect(loginPage.loginButton).toBeVisible();
  });
});
