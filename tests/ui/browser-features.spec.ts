import { readFile } from 'node:fs/promises';
import { test, expect } from '@fixtures/ui';

// Small self-made pages via setContent(), so each browser feature is seen on its own
test.describe('Browser features', () => {
  test('new tab', async ({ page, uiUtils }) => {
    await page.setContent('<a href="about:blank" target="_blank">Open</a>');
    await page.getByRole('link', { name: 'Open' }).click();
    const newTab = await uiUtils.switchToNewTab();
    await expect(newTab.page).toHaveURL('about:blank');
    // Each helper keeps its own tab
    expect(uiUtils.page).toBe(page);
    expect(newTab.page).not.toBe(page);
    expect(page.context().pages()).toHaveLength(2);
  });

  test('two new tabs, one after the other', async ({ page, uiUtils }) => {
    await page.setContent(`
      <a href="about:blank#one" target="_blank">One</a>
      <a href="about:blank#two" target="_blank">Two</a>`);
    await page.getByRole('link', { name: 'One' }).click();
    const one = await uiUtils.switchToNewTab();
    await expect(one.page).toHaveURL(/#one$/);
    await one.page.close(); // so the next "last tab" can only be the new one

    await page.getByRole('link', { name: 'Two' }).click();
    const two = await uiUtils.switchToNewTab();
    await expect(two.page).toHaveURL(/#two$/);
  });

  test('switch between open tabs', async ({ page, uiUtils }) => {
    await page.setContent('<a href="about:blank#help" target="_blank">Help</a>');
    await page.getByRole('link', { name: 'Help' }).click();
    const help = await uiUtils.switchToTab('#help');
    await expect(help.page).toHaveURL(/#help$/);
  });

  test('screenshot', async ({ page, uiUtils }) => {
    await page.setContent('<h1>Hello</h1>');
    const path = await uiUtils.captureScreenshot('hello');
    expect((await readFile(path)).length).toBeGreaterThan(0);
  });

  test('iframe', async ({ page, uiUtils }) => {
    await page.setContent(`<iframe id="pay" srcdoc="<label>Card <input></label>"></iframe>`);
    const card = uiUtils.getFrame('#pay').getByLabel('Card');
    await card.fill('4242');
    await expect(card).toHaveValue('4242');
  });

  test('accept a dialog', async ({ page, uiUtils }) => {
    await page.setContent(
      `<button onclick="this.textContent = confirm('Sure?') ? 'Deleted' : 'Kept'">Delete</button>`,
    );
    // Without a handler Playwright auto-dismisses dialogs
    const message = await uiUtils.handleDialog(() => page.getByRole('button').click());
    expect(message).toBe('Sure?');
    await expect(page.getByRole('button')).toHaveText('Deleted');
  });

  test('dismiss a dialog', async ({ page, uiUtils }) => {
    await page.setContent(
      `<button onclick="this.textContent = confirm('Sure?') ? 'Deleted' : 'Kept'">Delete</button>`,
    );
    await uiUtils.handleDialog(() => page.getByRole('button').click(), 'dismiss');
    await expect(page.getByRole('button')).toHaveText('Kept');
  });

  test('file upload', async ({ page }) => {
    await page.setContent('<label>File <input type="file"></label>');
    const input = page.getByLabel('File');
    await input.setInputFiles({ name: 'a.txt', mimeType: 'text/plain', buffer: Buffer.from('hello') });
    await expect(input).toHaveValue(/a\.txt$/);
  });

  test('file download', async ({ page, uiUtils }) => {
    await page.setContent('<a download="report.csv" href="data:text/csv,id,name">Export</a>');
    const file = await uiUtils.downloadFile(() => page.getByRole('link', { name: 'Export' }).click());
    expect(file.name).toBe('report.csv');
    expect(await readFile(file.path, 'utf8')).toBe('id,name');
  });

  test('two users at once', async ({ browser }) => {
    // Each context is an isolated profile: separate cookies and storage
    const alice = await browser.newContext({ storageState: undefined });
    const bob = await browser.newContext({ storageState: undefined });
    await alice.addCookies([{ name: 'user', value: 'alice', url: 'https://example.com' }]);
    expect(await alice.cookies()).toHaveLength(1);
    expect(await bob.cookies()).toHaveLength(0);
    await alice.close();
    await bob.close();
  });
});
