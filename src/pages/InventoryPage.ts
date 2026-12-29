import { expect, type Locator } from '@playwright/test';
import type { ProductName } from '@data/products';
import { parsePrice } from '@utils/price';
import { BasePage } from './BasePage';

export type SortOption = 'az' | 'za' | 'lohi' | 'hilo';

export class InventoryPage extends BasePage {
  protected readonly path = '/inventory.html';
  readonly items = this.page.getByTestId('inventory-item');
  readonly itemPrices = this.page.getByTestId('inventory-item-price');
  readonly sortDropdown = this.page.getByTestId('product-sort-container');

  /** Reusable "the page has loaded" check. Test-specific checks stay in the test. */
  async expectLoaded(): Promise<void> {
    await expect(this.page).toHaveURL(/inventory/);
    await expect(this.header.title).toHaveText('Products');
  }

  /** Locator filtering: find the card by its name, then work inside that card. */
  item(name: ProductName): Locator {
    return this.items.filter({ has: this.page.getByText(name, { exact: true }) });
  }

  async addToCart(name: ProductName): Promise<void> {
    await this.item(name).getByRole('button', { name: 'Add to cart' }).click();
  }

  async removeFromCart(name: ProductName): Promise<void> {
    await this.item(name).getByRole('button', { name: 'Remove' }).click();
  }

  async sortBy(option: SortOption): Promise<void> {
    await this.sortDropdown.selectOption(option);
  }

  /** allTextContents() does NOT wait, so call this inside expect.poll(). */
  async prices(): Promise<number[]> {
    return (await this.itemPrices.allTextContents()).map(parsePrice);
  }
}
