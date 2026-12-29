import { test as base, expect } from '@playwright/test';
import { BookingClient, type Booking } from '@api/BookingClient';
import { env } from '@config/env';
import { readJson, uniqueName } from '@utils/apiUtils';

type TestFixtures = {
  bookingClient: BookingClient;
  booking: { id: number; data: Booking };
};
type WorkerFixtures = { apiToken: string };

export const test = base.extend<TestFixtures, WorkerFixtures>({
  // Worker-scoped: created once per worker process and shared by its tests
  apiToken: [
    async ({ playwright }, use) => {
      const context = await playwright.request.newContext({ baseURL: env.apiBaseUrl });
      // Public demo credentials from the Restful-Booker docs
      const response = await context.post('/auth', {
        data: { username: 'admin', password: 'password123' },
      });
      const { token } = await readJson<{ token?: string }>(response);
      await context.dispose();
      if (!token) throw new Error('Could not get an API token');
      await use(token);
    },
    { scope: 'worker' },
  ],

  // Fixtures can depend on other fixtures
  bookingClient: async ({ request, apiToken }, use) => use(new BookingClient(request, apiToken)),

  // Creates test data and always cleans it up, even when the test fails
  booking: async ({ bookingClient }, use) => {
    const data: Booking = {
      firstname: 'Test',
      lastname: uniqueName('User'), // unique, so parallel tests never collide
      totalprice: 150,
      depositpaid: true,
      bookingdates: { checkin: '2027-01-10', checkout: '2027-01-15' },
    };
    const response = await bookingClient.create(data);
    const { bookingid } = await readJson<{ bookingid: number }>(response);

    await use({ id: bookingid, data });

    await bookingClient.delete(bookingid);
  },
});

export { expect };
