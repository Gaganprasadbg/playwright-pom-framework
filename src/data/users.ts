// Public demo credentials printed on the SauceDemo login page.
// In a real project these come from env vars / a secret manager.
const password = 'secret_sauce';

export const users = {
  standard: { username: 'standard_user', password },
  locked: { username: 'locked_out_user', password },
} as const;

export type User = { username: string; password: string };
