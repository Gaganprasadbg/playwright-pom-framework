# 2. test, browser, context and page

### 🙋 What is the difference, and when do we use each?
| Name | Like | Use it for |
|---|---|---|
| `test` | A to-do item | Defining what to check |
| `browser` | The Chrome app | Several users |
| `context` | An incognito window | Cookies, permissions, all of a user's tabs |
| `page` | One tab | Clicking, typing, opening URLs |

**Interview answer:** "`browser` is the running browser, shared within a worker. `context` is an isolated session, and `page` is a tab inside it. I use `page` for most things, `context` for cookies or multiple tabs, and `browser` for multi-user scenarios."

**Quick way to decide:** ask "what am I changing?" The screen: `page`. The user's session: `context`. Several users: `browser`.

### 🙋 Two tests run in parallel and both use `loginPage`. Do they share `this.page`?
No. `page` is test-scoped, so each test gets a new page in its own context, and `loginPage` is built from it. Server-side data can still be shared.

### 🙋 How does `uiBaseUrl` in `env.ts` connect to `path` and the browser?
```
env.ts uiBaseUrl -> config baseURL -> the test's context -> page.goto('/cart.html')
```
Playwright joins `baseURL` and the path. This does not launch the browser: the `browser` fixture does, using the project's device setting.

### 🙋 What happens if a test never calls `goto()`?
The browser opens but stays on `about:blank`. Actions on site elements wait and then time out. You need `goto()` only for the first page; after that, you can click through.

### ➕ How long does each one live?
`browser` lasts for the worker. `context` and `page` are new for every test.

### ➕ How do you handle a link that opens a new tab?
Start waiting before the click:
```ts
const popupPromise = page.waitForEvent('popup');
await page.getByRole('link', { name: 'Open' }).click();
const popup = await popupPromise;
```

### ➕ Why can `goto('/login')` drop part of the base URL?
With `https://site.com/app/`, a path starting with `/` goes to `https://site.com/login`. Keep the trailing `/` on the base URL and use `login` or `./login`.

### 🙋 What is the difference between `browser.newContext()` and `page.context()`?
`browser.newContext()` **creates** a new session. `page.context()` **returns** the session your tab is already in.

| | `browser.newContext()` | `page.context()` |
|---|---|---|
| Creates something | Yes | No |
| Needs `await` | Yes | No |
| Cookies and storage | Separate | Your tab's |
| Who closes it | You | Playwright |
| Use it for | Another user | Cookies, saving `storageState`, listing tabs |

**Trap:** in Playwright Test, `browser.newContext()` also takes the config's `use` settings, including `storageState`. For a logged-out user, pass an empty state:

```ts
await browser.newContext({ storageState: { cookies: [], origins: [] } });
```

### 🙋 Every test needs a proxy or other setup before the browser opens. Does the framework still work?
Yes. Put it in the top-level `use` of `playwright.config.ts`. Page objects and tests do not change:

```ts
use: {
  proxy: {
    server: 'http://proxy.company.com:8080',
    username: process.env.PROXY_USER,
    password: process.env.PROXY_PASSWORD,
  },
  ignoreHTTPSErrors: true,
  extraHTTPHeaders: { 'x-test-run': 'true' },
  locale: 'en-IN',
},
```

New tabs get these settings too, because they join the same context. You cannot set a proxy through `page.context()`: that context already exists.

| Setup | Where |
|---|---|
| Proxy, certificates, headers, language | Config `use` |
| Browser start options | `launchOptions` |
| Cookies, blocking requests | Override the `context` fixture |
| Login, one-time test data | Setup project |
| Values for each environment | `src/config/env.ts` |

Use `context.route()` to block requests in every tab. `page.route()` does not cover new tabs.

### 🙋 If the config can do all this, when do we need the `browser` fixture?
The config gives each test one context. Use `browser` for:
1. **Several users in one test**, such as an admin and a customer
2. **Different settings side by side**, such as two languages
3. **Worker fixtures and `beforeAll`**, where `page` and `context` are not available
4. **Browser details**, such as `browser.version()`

**Interview answer:** "The config defines one context per test. I use `browser` when I need extra contexts, and I wrap that in fixtures such as `adminPage`, so they are always closed."

### ➕ How do you change a setting for one file only?
Put `test.use({ locale: 'fr-FR' })` at the top of that file.
