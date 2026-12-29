import { parsePrice } from '@utils/price';
import { BasePage } from './BasePage';

export type Customer = { firstName: string; lastName: string; postalCode: string };

export class CheckoutPage extends BasePage {
  protected readonly path = '/checkout-step-one.html';
  readonly error = this.page.getByTestId('error');
  readonly completeHeader = this.page.getByTestId('complete-header');

  async fillCustomer(customer: Customer): Promise<void> {
    await this.page.getByPlaceholder('First Name').fill(customer.firstName);
    await this.page.getByPlaceholder('Last Name').fill(customer.lastName);
    await this.page.getByPlaceholder('Zip/Postal Code').fill(customer.postalCode);
    await this.page.getByRole('button', { name: 'Continue' }).click();
  }

  async totals(): Promise<{ subtotal: number; tax: number; total: number }> {
    const read = async (id: string) => parsePrice(await this.page.getByTestId(id).innerText());
    return {
      subtotal: await read('subtotal-label'),
      tax: await read('tax-label'),
      total: await read('total-label'),
    };
  }

  async finish(): Promise<void> {
    await this.page.getByRole('button', { name: 'Finish' }).click();
  }
}
