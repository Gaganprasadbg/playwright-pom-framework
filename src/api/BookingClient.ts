import type { APIRequestContext, APIResponse } from '@playwright/test';

export type Booking = {
  firstname: string;
  lastname: string;
  totalprice: number;
  depositpaid: boolean;
  bookingdates: { checkin: string; checkout: string };
  additionalneeds?: string;
};

/** POM idea applied to an API. Returns raw responses so tests can assert on status codes. */
export class BookingClient {
  constructor(
    private readonly request: APIRequestContext,
    private readonly token: string,
  ) {}

  create(booking: Booking): Promise<APIResponse> {
    return this.request.post('/booking', { data: booking });
  }

  get(id: number): Promise<APIResponse> {
    return this.request.get(`/booking/${id}`);
  }

  // Partial<Booking>: any subset of the fields
  patch(id: number, changes: Partial<Booking>): Promise<APIResponse> {
    return this.request.patch(`/booking/${id}`, { data: changes, headers: this.auth() });
  }

  delete(id: number): Promise<APIResponse> {
    return this.request.delete(`/booking/${id}`, { headers: this.auth() });
  }

  private auth() {
    return { Cookie: `token=${this.token}` };
  }
}
