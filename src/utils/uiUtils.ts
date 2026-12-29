import { expect, test, type FrameLocator, type Page } from '@playwright/test';

type Action = () => Promise<unknown>;

/** Browser helpers for ONE tab. Methods that reach another tab return a new UiUtils for it. */
export class UiUtils {
  constructor(readonly page: Page) {}

  /**
   * Call after clicking something that opens a new tab. Returns helpers for the last tab.
   * If another extra tab is already open, close it first or use switchToTab(urlPart).
   */
  async switchToNewTab(): Promise<UiUtils> {
    const lastTab = () => this.page.context().pages().at(-1)!;
    // The new tab can take a moment to appear in the list after the click
    await expect.poll(() => lastTab() !== this.page, { message: 'No new tab was opened' }).toBe(true);
    const newTab = lastTab();
    await newTab.bringToFront();
    await newTab.waitForLoadState();
    return new UiUtils(newTab);
  }

  /** Finds an already open tab by part of its URL, and returns helpers for that tab. */
  async switchToTab(urlPart: string): Promise<UiUtils> {
    const find = () => this.page.context().pages().find((tab) => tab.url().includes(urlPart));
    await expect.poll(() => find() !== undefined, { message: `No tab with "${urlPart}" in its URL` }).toBe(true);
    const tab = find()!;
    await tab.bringToFront();
    return new UiUtils(tab);
  }

  /** Returns a frame to work in. There is no "switch back": the main page is still available. */
  getFrame(selector: string): FrameLocator {
    return this.page.frameLocator(selector);
  }

  /** Takes a full-page screenshot, attaches it to the HTML report and returns its path. */
  async captureScreenshot(name: string): Promise<string> {
    const path = test.info().outputPath(`${name}.png`); // separate folder for each test
    await this.page.screenshot({ path, fullPage: true });
    await test.info().attach(name, { path, contentType: 'image/png' });
    return path;
  }

  /** Runs an action that opens an alert/confirm/prompt, answers it and returns its message. */
  async handleDialog(action: Action, answer: 'accept' | 'dismiss' = 'accept'): Promise<string> {
    const answered = this.page.waitForEvent('dialog').then(async (dialog) => {
      const message = dialog.message();
      await dialog[answer]();
      return message;
    });
    const [message] = await Promise.all([answered, action()]);
    return message;
  }

  /** Runs an action that starts a download, saves the file and returns its name and path. */
  async downloadFile(action: Action): Promise<{ name: string; path: string }> {
    const [download] = await Promise.all([this.page.waitForEvent('download'), action()]);
    const name = download.suggestedFilename();
    const path = test.info().outputPath(name);
    await download.saveAs(path);
    return { name, path };
  }
}
