import { BasePage } from './BasePage';

export class CartPage extends BasePage {
  protected readonly path = '/cart.html';
  readonly itemNames = this.page.getByTestId('inventory-item-name');
  readonly checkoutButton = this.page.getByRole('button', { name: 'Checkout' });

  async checkout(): Promise<void> {
    await this.checkoutButton.click();
  }
}
