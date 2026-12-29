import type { Page } from '@playwright/test';
import { UiUtils } from '@utils/uiUtils';
import { Header } from './components/Header';

/** Only what every page shares. Do not wrap click()/fill() here: Playwright already auto-waits. */
export abstract class BasePage {
  /** Optional: leave it out for pages that can only be reached by clicking. */
  protected readonly path?: string;
  readonly header: Header;
  /** Page objects cannot request fixtures, so they get their helpers here. */
  protected readonly uiUtils: UiUtils;

  constructor(protected readonly page: Page) {
    this.header = new Header(page);
    this.uiUtils = new UiUtils(page);
  }

  async goto(): Promise<void> {
    if (this.path === undefined) {
      throw new Error(`${this.constructor.name} has no path, so it cannot be opened with goto()`);
    }
    await this.page.goto(this.path);
  }
}
