import { test, expect } from '@fixtures/api';
import { waitForStatus } from '@utils/apiUtils';

test.describe('Booking API', () => {
  test('returns a created booking', { tag: '@smoke' }, async ({ bookingClient, booking }) => {
    const response = await bookingClient.get(booking.id);
    await expect(response).toBeOK();
    expect(await response.json()).toMatchObject(booking.data);
  });

  test('updates only the fields sent', async ({ bookingClient, booking }) => {
    const response = await bookingClient.patch(booking.id, { totalprice: 999 });
    await expect(response).toBeOK();
    expect(await response.json()).toMatchObject({ ...booking.data, totalprice: 999 });
  });

  test('deleted booking is gone', async ({ bookingClient, booking }) => {
    expect((await bookingClient.delete(booking.id)).status()).toBe(201); // this API's quirk
    await waitForStatus(() => bookingClient.get(booking.id), 404);
  });
});
