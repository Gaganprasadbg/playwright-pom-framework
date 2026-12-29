# 13. 45 interview questions

**The idea:** short questions that interviewers often ask, grouped by topic. Say the answer aloud first, then open it.

## Basics

### 🟢 What is Playwright, and how is it different from Selenium?
A browser testing tool from Microsoft with its own test runner.

| | Playwright | Selenium |
|---|---|---|
| Waiting | Built in | You add waits |
| Test runner | Included | JUnit, TestNG or another |
| Connection | One open connection to the browser | A request for each command (WebDriver) |
| Network mocking, traces | Built in | Needs extra tools |
| Languages and browsers | Fewer | More |

**Say:** "Playwright gives me waiting, parallel running, mocking and traces in one tool. I would still choose Selenium for a language or browser that Playwright does not support."

### 🟢 Which languages does Playwright support?
TypeScript, JavaScript, Python, Java and .NET (C#). The full Playwright Test runner, with fixtures and projects, is for TypeScript and JavaScript.

### 🟡 How does Playwright handle browser drivers compared to Selenium?
It has no separate drivers. This command downloads browsers that match your Playwright version:

```bash
npx playwright install
```

Selenium needs a driver such as ChromeDriver. Newer versions download it for you with Selenium Manager.

### 🟢 What browsers does Playwright support out of the box?
Chromium, Firefox and WebKit. It can also use installed Chrome and Edge with `channel: 'chrome'` or `channel: 'msedge'`. WebKit is the engine behind Safari, not the Safari app itself.

### 🟢 Can Playwright run tests in parallel? How?
Yes, with **workers**, which are separate processes.

- Different files run in parallel by default.
- `fullyParallel: true` also runs tests inside one file in parallel.
- `--workers=4` sets how many run at once.
- `--shard=1/2` splits the tests across machines.

## Locators and elements

### 🟢 What are locators, and why are they better than traditional selectors?
A locator describes **how to find** an element. Playwright searches again on every action, so it does not go stale. It also waits, and fails if several elements match when one is expected.

```ts
await page.getByRole('button', { name: 'Login' }).click();
```

### 🟡 What is the difference between `page.locator()` and `page.$()`?
| | `page.locator()` | `page.$()` |
|---|---|---|
| Waits | Yes | No, it looks once |
| Returns | A locator | An element handle, or `null` |
| After the page redraws | Finds the new element | Can point to the old one |
| Use it? | Yes | No, it is discouraged |

### 🟡 How do you handle dynamic elements?
Do not use IDs that change. Find something stable, then narrow it down:

```ts
await page
  .getByRole('listitem')
  .filter({ hasText: 'Backpack' })
  .getByRole('button', { name: 'Add' })
  .click();
```

For part of an ID that stays the same: `page.locator('[id^="user-"]')`.

### 🟢 How do you hover, right-click, and drag and drop?
```ts
await item.hover();
await item.click({ button: 'right' });
await item.dragTo(target);
```

### 🟢 How do you work with dropdowns?
For a real `<select>`:

```ts
await page.getByLabel('Sort').selectOption('lohi');                   // by value
await page.getByLabel('Sort').selectOption({ label: 'Low to high' }); // by text
```

For a custom dropdown, click it and then click the option:

```ts
await page.getByRole('combobox', { name: 'Country' }).click();
await page.getByRole('option', { name: 'India' }).click();
```

## Frames, windows and shadow DOM

### 🟢 How do you handle iframes?
```ts
await page.frameLocator('#pay').getByLabel('Card').fill('4242');
```

There is no switching back. `page` is still the main page.

### 🟡 How do you work with nested frames?
Chain them, from the outside in:

```ts
await page.frameLocator('#outer').frameLocator('#inner').getByLabel('Code').fill('123');
```

### 🟢 How do you handle new tabs or windows?
Start waiting **before** the click:

```ts
const popupPromise = page.waitForEvent('popup');
await page.getByRole('link', { name: 'Help' }).click();
const popup = await popupPromise;
await expect(popup).toHaveURL(/help/);
```

In this project, `uiUtils.switchToNewTab()` does this after a normal click.

### 🟢 How do you handle popups and dialogs?
Add the handler **before** the click. An alert freezes the page until it is answered:

```ts
page.once('dialog', (dialog) => dialog.accept());
await page.getByRole('button', { name: 'Delete' }).click();
```

With no handler, Playwright dismisses the dialog. A popup that is part of the page's HTML is not a dialog; use normal locators.

### 🔴 How do you interact with elements inside a shadow DOM?
As usual. Locators go through **open** shadow roots automatically:

```ts
await page.getByRole('button', { name: 'Inside' }).click();
```

XPath does not go into the shadow DOM, and closed shadow roots are not supported.

## Assertions

### 🟢 How do you check the title and URL of a page?
```ts
await expect(page).toHaveTitle(/Swag Labs/);
await expect(page).toHaveURL(/inventory/);
```

Both keep trying until they pass or time out.

### 🟡 What is the difference between soft and hard assertions?
A hard assertion stops the test when it fails. A soft one records the failure and continues. The test still fails at the end.

```ts
await expect.soft(price).toHaveText('$29.99');
await expect.soft(title).toHaveText('Backpack');
```

Use soft assertions for several independent checks on one page.

### 🟢 How do you wait for an element to be visible before using it?
Usually you do not need to: `click()` and `fill()` wait by themselves. To check that it is visible:

```ts
await expect(page.getByText('Welcome')).toBeVisible();
```

`isVisible()` does not wait. It answers for this moment only.

### 🟡 How do you check that an element does not exist?
```ts
await expect(page.getByText('Error')).toHaveCount(0);   // not in the page at all
await expect(page.getByText('Error')).toBeHidden();     // missing, or there but hidden
```

First check that the page has loaded. Otherwise the check can pass too early.

### 🟡 How do you check an API response inside a UI test?
Start waiting before the action that sends the request:

```ts
const responsePromise = page.waitForResponse('**/api/cart');
await page.getByRole('button', { name: 'Add to cart' }).click();
const response = await responsePromise;
expect(response.status()).toBe(200);
```

## Waiting and timeouts

### 🟢 How does auto-waiting work?
Before a click, Playwright checks that the element is visible, not moving, enabled and not covered by something else. It keeps checking until all are true or time runs out.

### 🔴 What is the difference between `waitForSelector` and `locator.waitFor`?
Both wait for an element to appear or disappear. `page.waitForSelector()` is older and returns an element handle, so it is discouraged. Use `locator.waitFor()`, or better, an assertion:

```ts
await page.getByText('Loading').waitFor({ state: 'hidden' });
await expect(page.getByText('Loading')).toBeHidden();
```

### 🟡 How do you handle slow-loading elements?
Give that one check more time:

```ts
await expect(page.getByText('Report ready')).toBeVisible({ timeout: 15_000 });
```

Do not use `waitForTimeout()`: it always waits the full time, and can still be too short.

### 🟡 How do you wait for navigation after a click?
```ts
await page.getByRole('button', { name: 'Login' }).click();
await expect(page).toHaveURL(/inventory/);
```

`page.waitForURL()` also works. `page.waitForNavigation()` is deprecated.

### 🟡 What are the timeouts, and how do you change them?
| Timeout | Default | In the config | For one case |
|---|---|---|---|
| Test | 30 seconds | `timeout` | `test.setTimeout(60_000)` |
| Assertion | 5 seconds | `expect: { timeout }` | `{ timeout: 10_000 }` |
| Action | No limit of its own | `use: { actionTimeout }` | `click({ timeout: 5_000 })` |
| Navigation | No limit of its own | `use: { navigationTimeout }` | `goto(url, { timeout: 10_000 })` |

"No limit of its own" means the test timeout stops it. Our project uses 7 seconds for assertions.

## Test runner

### 🟡 How is Playwright Test different from Jest or Mocha?
It is made for browser tests, with fixtures, projects, retries, traces and parallel workers built in. Jest and Mocha are general test runners, mostly used for unit tests.

### 🟢 How do you organise tests into suites?
- `test.describe('Login', () => { ... })` groups tests in a file
- Folders group files
- Tags mark tests across files, such as `@smoke`
- Projects run the same tests in different ways

### 🟢 How do you run only the failed tests?
```bash
npx playwright test --last-failed
```

### 🟢 How do you tag and filter tests?
```ts
test('user can pay', { tag: '@smoke' }, async ({ page }) => { /* ... */ });
```

```bash
npx playwright test --grep @smoke          # only these
npx playwright test --grep-invert @slow    # all except these
```

### 🟢 How do you create HTML reports?
Set `reporter: 'html'` in the config, then:

```bash
npx playwright show-report
```

With shards, use the `blob` reporter and join the results with `merge-reports`.

## API testing

### 🟢 How do you send GET and POST requests?
Use the `request` fixture. No browser is opened:

```ts
test('create a booking', async ({ request }) => {
  const list = await request.get('/booking');
  const created = await request.post('/booking', { data: { firstname: 'Asha' } });
});
```

### 🟢 How do you check response codes and bodies?
```ts
await expect(response).toBeOK();                 // any 2xx status
expect(response.status()).toBe(200);             // an exact status
expect(await response.json()).toMatchObject({ firstname: 'Asha' });
```

`toMatchObject` checks only the fields you list.

### 🔴 Can API and UI tests share a login?
Yes. Log in through the API, save the state, and load it in the browser:

```ts
await request.post('/api/login', { data: { username, password } });
await request.storageState({ path: '.auth/user.json' });
```

This works when the login sets a cookie. `page.request` also shares cookies with its page.

### 🟡 How do you mock an API response?
Add the route **before** the page sends the request:

```ts
await page.route('**/api/fruits', (route) => route.fulfill({ json: [{ id: 1, name: 'Mango' }] }));
await page.goto('/');
```

### 🟡 How do you intercept network requests?
`page.route()` catches a request. Then you choose what happens:

| Method | What it does |
|---|---|
| `route.fulfill()` | Sends back a fake response |
| `route.continue()` | Lets it through, with changes if you want |
| `route.abort()` | Blocks it |
| `route.fetch()` | Gets the real response, so you can change it |

Use `context.route()` to cover every tab.

## Login and sessions

### 🟡 How do you handle basic authentication?
This is the login box shown by the browser itself. Set it in the config or with `test.use`:

```ts
test.use({ httpCredentials: { username: 'admin', password: process.env.PASSWORD ?? '' } });
```

### 🟡 How do you manage cookies and session storage?
```ts
await context.addCookies([{ name: 'consent', value: 'yes', url: 'https://example.com' }]);
const cookies = await context.cookies();
await context.clearCookies();

const token = await page.evaluate(() => sessionStorage.getItem('token'));
```

`storageState` does not save session storage. To restore it, set it with `context.addInitScript()` before the page opens.

### 🟢 How do you keep a login across tests?
A setup project logs in once and saves the session. The other projects depend on it and load the file. See [chapter 8](08-config-and-login.md).

### 🔴 How do you handle OAuth or SSO login?
1. Use a test account made for automation.
2. Log in once in the setup project and reuse the saved session.
3. If you can, get a token through an API instead of the login pages.
4. Ask for a test account or environment without multi-factor login. Do not try to get around it.

Do not test the login pages of Google or Microsoft: they are not your application, and they can block automation.

### 🟢 What is storage state?
A JSON file with cookies and local storage.

```ts
await context.storageState({ path: '.auth/user.json' });   // save
test.use({ storageState: '.auth/user.json' });             // load
```

It can hold real sessions, so never commit it.

## Real situations

### 🟢 How do you take screenshots and record videos?
```ts
await page.screenshot({ path: 'page.png', fullPage: true });
await page.getByRole('table').screenshot({ path: 'table.png' });
```

For every test, use the config:

```ts
use: { screenshot: 'only-on-failure', video: 'retain-on-failure', trace: 'retain-on-failure' }
```

A trace is usually more useful than a video, because you can inspect each step.

### 🟡 How do you capture console logs and network requests?
Start listening before the page opens:

```ts
page.on('console', (message) => console.log(message.type(), message.text()));
page.on('response', (response) => console.log(response.status(), response.url()));
page.on('pageerror', (error) => console.log(error.message));
```

Our `consoleErrors` fixture adds console errors to the report when a test fails.

### 🟢 How do you test file upload and download?
```ts
await page.getByLabel('File').setInputFiles('report.pdf');

const downloadPromise = page.waitForEvent('download');
await page.getByRole('link', { name: 'Export' }).click();
const download = await downloadPromise;
await download.saveAs('downloads/' + download.suggestedFilename());
```

### 🟡 How do you run Playwright in CI/CD, such as GitHub Actions or Jenkins?
The steps are the same everywhere:

```bash
npm ci
npx playwright install --with-deps
npx playwright test
```

Then save the report, even when tests fail. On Jenkins, a simple way is to run in Playwright's Docker image, using the same version as in `package.json`. Our GitHub example is `.github/workflows/playwright.yml`.

### 🟢 How do you run headless or headed?
Headless (no window) is the default. To see the browser:

```bash
npx playwright test --headed
```

Or set `use: { headless: false }`. Use headless in CI, and headed or UI Mode while writing tests.

---

[← Interview practice](12-interview-practice.md) · [All chapters](README.md)
