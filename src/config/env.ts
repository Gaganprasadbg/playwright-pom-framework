import { existsSync } from 'node:fs';

// Built into Node, so no dotenv dependency. Real env vars win over .env values.
if (existsSync('.env')) process.loadEnvFile('.env');

export const env = {
  uiBaseUrl: process.env.UI_BASE_URL ?? 'https://www.saucedemo.com',
  apiBaseUrl: process.env.API_BASE_URL ?? 'https://restful-booker.herokuapp.com',
  isCI: !!process.env.CI,
};

export const STORAGE_STATE = '.auth/standard-user.json';
