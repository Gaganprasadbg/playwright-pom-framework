import { test, expect } from '@fixtures/ui';
import { products } from '@data/products';

test.describe('Checkout', () => {
  test('user can buy two products', { tag: ['@smoke', '@e2e'] }, async ({
    inventoryPage,
    cartPage,
    checkoutPage,
  }) => {
    // test.step groups actions in the report and trace
    await test.step('add products to the cart', async () => {
      await inventoryPage.goto();
      await inventoryPage.addToCart(products.backpack);
      await inventoryPage.addToCart(products.bikeLight);
      await inventoryPage.header.openCart();
      await expect(cartPage.itemNames).toHaveText([products.backpack, products.bikeLight]);
    });

    await test.step('enter customer details', async () => {
      await cartPage.checkout();
      await checkoutPage.fillCustomer({ firstName: 'Asha', lastName: 'Rao', postalCode: '560001' });
    });

    await test.step('check the totals', async () => {
      const { subtotal, tax, total } = await checkoutPage.totals();
      expect(subtotal).toBeCloseTo(29.99 + 9.99, 2);
      expect(total).toBeCloseTo(subtotal + tax, 2);
    });

    await test.step('place the order', async () => {
      await checkoutPage.finish();
      await expect(checkoutPage.completeHeader).toHaveText('Thank you for your order!');
    });
  });

  test('postal code is required', async ({ checkoutPage }) => {
    await checkoutPage.goto();
    await checkoutPage.fillCustomer({ firstName: 'Asha', lastName: 'Rao', postalCode: '' });
    await expect(checkoutPage.error).toContainText('Postal Code is required');
  });
});
