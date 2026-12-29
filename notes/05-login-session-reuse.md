# 5. Login once, reuse the session (storageState)

Try to answer each question aloud before reading the answer.

## Main interview question

**Q: You have hundreds of tests that need a logged-in user. How do you avoid logging in through the UI in every test?**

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

## Follow-up questions

**Q: Why is there an `expect` before saving the session?**
Clicking Login does not mean login has finished. Without the check, the file could be saved before the cookie exists, and every other test would start logged out.

**Q: Do all tests share one browser session?**
No. Each test gets its own new context with a copy of the saved login. Adding to the cart or logging out in one test does not affect the others.

**Q: Is that isolation complete?**
Only in the browser. Tests that change server-side data for the same account can still clash. Use a separate account per worker in that case.

**Q: How do you test the login page itself if every test starts logged in?**
Replace the saved session with an empty one in that file (`tests/ui/login.spec.ts`):

```ts
test.use({ storageState: { cookies: [], origins: [] } });
```

**Q: Why does setup run even when I run only `network.spec.ts`, which needs no login?**
Dependencies are set for a whole project, not for each file. Tests that need no login could move to their own project without `dependencies` or `storageState`.

**Q: How would you support several roles, such as admin and customer?**
Save one file per role in setup, then choose the file with `test.use({ storageState: ... })` or one project per role.

**Q: What if the session expires?**
Setup logs in again at the start of each run. A very long run may need a fresh login partway through.

**Q: Should the session file be committed to git?**
No. It can contain real session tokens. `.auth/` is in `.gitignore`.

## The session file

### 🙋 What does `.auth/standard-user.json` contain?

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

### 🙋 Can we create this file without entering a username and password in the browser?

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

### ➕ `storageState` appears in two places. What is the difference?

`context.storageState({ path })` **saves** to the file. `use: { storageState: path }` **loads** from it.

### ➕ One test logs out, and the site ends the session on the server. What happens to the others?

They can be logged out too, because all copies use the same server session. Let the logout test log in fresh with its own session, or use one account per worker.

### ➕ An hour into a long run, tests land on the login page. Why?

The saved session has probably expired. Check `expires` and the server's session limit. Then log in again when the session is old, for example in a worker fixture, or split the run into shorter shards.

## Quick revision

| Piece | Job |
|---|---|
| `auth.setup.ts` | Logs in and saves the session |
| `.auth/standard-user.json` | Saved cookies and local storage |
| `dependencies: ['setup']` | Makes setup run first |
| `use: { storageState }` | Loads the session into each test |
| `test.use({ storageState: { cookies: [], origins: [] } })` | Starts logged out |
