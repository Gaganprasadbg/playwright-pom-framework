# 8. Settings and login

**The idea:** settings go in one file, `playwright.config.ts`, and apply to every test. Logging in is slow, so we do it **once** and every test reuses it.

**Login works like a theme park wristband:**

```
setup test logs in once        you show your ticket at the gate
 -> saves .auth/...json        you get a wristband
    -> every test loads it     every ride checks the wristband
```

The three words to know:

| Word | Meaning |
|---|---|
| `use` | Settings such as the site address and language |
| `projects` | Different ways to run the tests: Chromium, Firefox, API |
| `storageState` | The saved login: cookies and local storage |

## Settings

### 🟢 How does `uiBaseUrl` in `env.ts` connect to `path` and the browser?

```
env.ts uiBaseUrl -> config baseURL -> the test's context -> page.goto('/cart.html')
```
Playwright joins `baseURL` and the path. This does not launch the browser: the `browser` fixture does, using the project's device setting.

### 🟢 What is `test.use()` for?

It changes settings for one file or one group, instead of the whole project. The config sets the temperature for the whole building; `test.use()` changes it in one room.

```ts
// login.spec.ts: these tests start logged out
test.use({ storageState: { cookies: [], origins: [] } });
```

- **Top of a file:** every test in that file
- **Inside a `describe`:** only that group
- **Inside a test:** not allowed, because the context already exists

The setting closest to the test wins:

```
config use -> project use -> test.use in the file -> test.use in describe (strongest)
```

### 🟡 Is `test.use()` only for changing the browser setup?

Mostly. It changes fixture settings, and most of those are about the context:

| What | Examples |
|---|---|
| Context (most common) | `storageState`, `locale`, `viewport`, `geolocation` |
| Browser | `headless`, `launchOptions` (top of a file only, not in a `describe`) |
| Your own fixtures | Turning off `consoleErrors` |

**Interview answer:** "`test.use` overrides fixture options for a file or group. I mostly use it for context settings, such as `storageState`, `locale` and `viewport`."

### 🟡 `test.use` or `beforeEach`?

`test.use`: how the browser is set up, before the page exists. `beforeEach`: steps to do once the page is open, such as `goto()`.

### 🟡 Where are project dependencies set, and why does the network test run login first?

In `playwright.config.ts`: `dependencies: ['setup']`. The network tests do not need login. Setup runs because dependencies apply to a whole project, not to one file.

### 🔴 Every test needs a proxy or other setup before the browser opens. Does the framework still work?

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

### 🔴 Why can `goto('/login')` drop part of the base URL?

With `https://site.com/app/`, a path starting with `/` goes to `https://site.com/login`. Keep the trailing `/` on the base URL and use `login` or `./login`.

## Login once

### 🟢 You have hundreds of tests that need a logged-in user. How do you avoid logging in through the UI in every test?

**Short answer (say this first):**
A setup test logs in once and saves the browser's cookies and local storage to a file. Every other test starts with a new browser context that has that file already loaded, so the site treats it as logged in.

**Then explain the steps:**

**1. Setup logs in and saves the session** (`tests/setup/auth.setup.ts`)

```ts
await loginPage.login(users.standard);
await expect(inventoryPage.header.title).toHaveText('Products'); // login finished
await page.context().storageState({ path: STORAGE_STATE });      // save to file
```

This creates `.auth/standard-user.json`, which looks roughly like this:

```json
{
  "cookies": [{ "name": "session-username", "value": "standard_user" }],
  "origins": []
}
```

That cookie is how SauceDemo knows who is logged in. The setup browser then closes, but the file stays.

**2. The other projects wait for setup** (`playwright.config.ts`)

```ts
dependencies: ['setup'],
```

If setup fails, the tests that depend on it don't run.

**3. Each test loads the file** (`playwright.config.ts`)

```ts
use: { storageState: STORAGE_STATE }
```

For every test, Playwright does roughly this behind the scenes:

```ts
const context = await browser.newContext({ storageState: '.auth/standard-user.json' });
const page = await context.newPage(); // this is the `page` your test receives
```

**4. The test goes straight to the page it needs**

`inventoryPage.goto()` opens `/inventory.html`. The browser already has the cookie, so there's no login screen.

### 🟢 Does the setup test run before every test?

No. It runs **once per test run**. 100 tests need only 1 login.

```
setup (login)  -> runs 1 time
test 1         -> new context + saved file
test 100       -> new context + saved file
```

Before each test, Playwright only creates a new context and loads the file. `dependencies: ['setup']` belongs to the **project**, not to each test. It means "finish setup once before this project starts".

| You run | Setup runs |
|---|---|
| All tests, or only one UI file | 1 time |
| Chromium, Firefox and WebKit together | 1 time, shared by all |
| 4 shards on CI | 1 time in each shard that has UI tests |
| `--project=api` | 0 times, because `api` does not depend on it |
| `--no-deps` | 0 times, so it uses the old file |

If setup fails, it can run again as a retry.

**Common mistake:** putting the login in `beforeEach`. That logs in 100 times. In TestNG words, setup is like `@BeforeSuite`, and `beforeEach` is like `@BeforeMethod`.

**Interview answer:** "The setup project runs once per test run, not once per test. Every test then gets a new context loaded with the saved storage state."

### 🟢 Why is there an `expect` before saving the session?

Clicking Login does not mean login has finished. Without the check, the file could be saved before the cookie exists, and every other test would start logged out.

### 🟢 Does the `storageState` line in the setup file apply the login to all browsers?

No. That line only **saves** the login. The line in the config **loads** it.

| Where | Code | Job |
|---|---|---|
| `auth.setup.ts` | `page.context().storageState({ path: STORAGE_STATE })` | **Saves:** browser to file |
| `playwright.config.ts` | `use: { storageState: STORAGE_STATE }` | **Loads:** file to browser |

They are connected only because both use the same file path. Setup **makes** the wristband; the config **gives** it to each test.

Only projects with `storageState` in their `use` start logged in. Here that is `chromium`, `firefox`, `webkit` and `mobile-chrome`, but not `setup` or `api`.

| Missing | Result |
|---|---|
| The save line | No file, so tests fail (or use an old file) |
| The load line | Tests start logged out |
| `dependencies: ['setup']` | Setup may not run first, so the file may be missing or old |

**Interview answer:** "The setup file saves the login state to a file. Every project that has `storageState` in its config starts its tests with that login."

### 🟢 Do all tests share one browser session?

No. Each test gets its own new context with a copy of the saved login. Adding to the cart or logging out in one test does not affect the others.

### 🟡 How do you test the login page itself if every test starts logged in?

Replace the saved session with an empty one in that file (`tests/ui/login-page/login.spec.ts`):

```ts
test.use({ storageState: { cookies: [], origins: [] } });
```

### 🟡 How would you support several roles, such as admin and customer?

Save one file per role in setup, then choose the file with `test.use({ storageState: ... })` or one project per role.

## The saved login file

### 🟡 What does `.auth/standard-user.json` contain?

Two parts: cookies, and local storage for each site (`origins`).

```json
{
  "cookies": [{
    "name": "session-username",
    "value": "standard_user",
    "domain": "www.saucedemo.com",
    "path": "/",
    "expires": 1798465965,
    "httpOnly": false,
    "secure": false,
    "sameSite": "Lax"
  }],
  "origins": [{
    "origin": "https://www.saucedemo.com",
    "localStorage": [{ "name": "backtrace-guid", "value": "..." }]
  }]
}
```

| Field | Meaning |
|---|---|
| `name`, `value` | The data; here, who is logged in |
| `domain`, `path` | Where the cookie is sent |
| `expires` | When it stops working |
| `httpOnly` | `true`: the page's JavaScript cannot read it |
| `secure` | `true`: HTTPS only |
| `sameSite` | Limits sending it with requests from other sites |

- The `session-username` cookie is the login. The `backtrace` entries are not needed for it.
- The password is not in the file, but the file still gives access, so never commit it.
- SauceDemo's cookie lasts 10 minutes. An old file with `--no-deps` means the tests start logged out.

### 🟢 Should the session file be committed to git?

No. It can contain real session tokens. `.auth/` is in `.gitignore`.

### 🟡 Can we create the login file without typing a username and password in the browser?

Yes, in two ways.

**1. Log in through the API (best for real projects).** No page opens, so it is faster and more stable. This is an example only, because SauceDemo has no login API:

```ts
setup('log in by API', async ({ request }) => {
  const response = await request.post('/api/login', {
    data: { username: 'user', password: 'secret' },
  });
  await expect(response).toBeOK();
  await request.storageState({ path: STORAGE_STATE }); // saves the cookies
});
```

If the API returns a token instead of a cookie, save the token where the app expects it, usually in local storage.

**2. Write the cookie yourself.** Tested on SauceDemo, and it works:

```ts
test.use({
  storageState: {
    cookies: [{
      name: 'session-username', value: 'standard_user',
      domain: 'www.saucedemo.com', path: '/',
      expires: -1, httpOnly: false, secure: false, sameSite: 'Lax',
    }],
    origins: [],
  },
});
```

It works only because this practice site trusts a plain username. Real sites use a secret session value created by the server.

| Method | When to use it |
|---|---|
| UI login once (ours) | No login API, or a simple project |
| API login | Real projects with a login API |
| Hand-made cookie | Practice sites, or a test token from developers |

**Interview answer:** "`storageState` is JSON with cookies and local storage. I prefer to create it through a login API, because it is faster and less flaky than the UI. I keep a few UI tests for the login page itself, and never commit the file."

### 🔴 Are tests with the same saved login completely separate?

Only in the browser. Tests that change server-side data for the same account can still clash. Use a separate account per worker in that case.

### 🔴 One test logs out, and the site ends the session on the server. What happens to the others?

They can be logged out too, because all copies use the same server session. Let the logout test log in fresh with its own session, or use one account per worker.

### 🔴 An hour into a long run, tests land on the login page. Why?

The saved session has probably expired. Check `expires` and the server's session limit. Then log in again when the session is old, for example in a worker fixture, or split the run into shorter shards.

## Quick revision

| Piece | Job |
|---|---|
| `auth.setup.ts` | Logs in and saves the session |
| `.auth/standard-user.json` | Saved cookies and local storage |
| `dependencies: ['setup']` | Makes setup run first |
| `use: { storageState }` | Loads the session into each test |
| `test.use({ storageState: { cookies: [], origins: [] } })` | Starts logged out |

## Check yourself

Answer aloud, then open the answer.

**1. How do the login tests start logged out when the project loads a saved session?**

<details><summary>Answer</summary>

`test.use({ storageState: { cookies: [], origins: [] } })` replaces it with an empty session.

</details>

**2. The `api` project opens no browser. Which fixture uses its `baseURL`?**

<details><summary>Answer</summary>

The built-in `request` fixture, which `bookingClient` uses. `apiToken` creates its own request context with the same address.

</details>

**3. A file has `test.use({ locale: 'fr-FR' })` at the top, and one `describe` has `test.use({ locale: 'de-DE' })`. Which language does each test use?**

<details><summary>Answer</summary>

German inside that `describe`, French everywhere else. The closest setting wins.

</details>

---

[← Fixtures and hooks](07-fixtures-and-hooks.md) · [All chapters](README.md) · [One test, many sets of data →](09-data-driven-and-languages.md)
