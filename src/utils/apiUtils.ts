import { randomUUID } from 'node:crypto';
import { expect, type APIResponse } from '@playwright/test';

/** Returns the typed JSON body, or throws an error showing the status and body. */
export async function readJson<T>(response: APIResponse): Promise<T> {
  if (!response.ok()) {
    throw new Error(`${response.url()} returned ${response.status()}: ${await response.text()}`);
  }
  return (await response.json()) as T;
}

/** Repeats a request until it returns the expected status. Useful when the server is slow to update. */
export async function waitForStatus(send: () => Promise<APIResponse>, status: number): Promise<void> {
  await expect.poll(async () => (await send()).status(), { message: `Waiting for status ${status}` }).toBe(status);
}

/** Unique value, so parallel tests never use the same data. */
export function uniqueName(prefix: string): string {
  return `${prefix}-${randomUUID()}`;
}
