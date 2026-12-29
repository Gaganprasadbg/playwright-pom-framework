# 4. Browser, context and page

**The idea:** the three fit inside each other, like a building, a flat and a room.

```
browser                 the Chrome app
 └─ context             one user's session, like an incognito window
      ├─ page           one tab
      └─ page           another tab, same login
```

Most tests need only `page`. Playwright creates the other two for you.

## Basics

### 🟢 What is the difference between `test`, `browser`, `context` and `page`?

| Name | Like | Use it for |
|---|---|---|
| `test` | A to-do item | Defining what to check |
| `browser` | The Chrome app | Several users |
| `context` | An incognito window | Cookies, permissions, all of a user's tabs |
| `page` | One tab | Clicking, typing, opening URLs |

**Interview answer:** "`browser` is the running browser, shared within a worker. `context` is an isolated session, and `page` is a tab inside it. I use `page` for most things, `context` for cookies or multiple tabs, and `browser` for multi-user scenarios."

**Quick way to decide:** ask "what am I changing?" The screen: `page`. The user's session: `context`. Several users: `browser`.

### 🟢 What happens if a test never calls `goto()`?

The browser opens but stays on `about:blank`. Actions on site elements wait and then time out. You need `goto()` only for the first page; after that, you can click through.

### 🟡 How long do `browser`, `context` and `page` live?

`browser` lasts for the worker. `context` and `page` are new for every test.

## Going deeper

### 🟡 What is the difference between `browser.newContext()` and `page.context()`?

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

### 🟡 Two tests run in parallel and both use `loginPage`. Do they share `this.page`?

No. `page` is test-scoped, so each test gets a new page in its own context, and `loginPage` is built from it. Server-side data can still be shared.

### 🔴 If the config sets everything up, when do we need the `browser` fixture?

The config gives each test one context. Use `browser` for:
1. **Several users in one test**, such as an admin and a customer
2. **Different settings side by side**, such as two languages
3. **Worker fixtures and `beforeAll`**, where `page` and `context` are not available
4. **Browser details**, such as `browser.version()`

**Interview answer:** "The config defines one context per test. I use `browser` when I need extra contexts, and I wrap that in fixtures such as `adminPage`, so they are always closed."

## Check yourself

Answer aloud, then open the answer.

**1. Check that a link opens in a new tab.**

<details><summary>Answer</summary>

`page.waitForEvent('popup')`, or `context.waitForEvent('page')`.

</details>

**2. An admin approves a request and a customer sees it.**

<details><summary>Answer</summary>

`browser`: create two contexts.

</details>

**3. Delete all cookies in the middle of a test.**

<details><summary>Answer</summary>

`context.clearCookies()`. Cookies belong to the session.

</details>

**4. Allow the site to use the user's location.**

<details><summary>Answer</summary>

`context.grantPermissions(['geolocation'])`, plus `context.setGeolocation(...)`.

</details>

**5. Press the browser's Back button.**

<details><summary>Answer</summary>

`page.goBack()`.

</details>

**6. Compare a logged-in user and a logged-out visitor in one test.**

<details><summary>Answer</summary>

`browser`: two contexts. For the visitor, pass an empty `storageState`, because a new context takes the config's saved login.

</details>

**7. Is `page2.context() === page.context()` true after `const page2 = await page.context().newPage()`?**

<details><summary>Answer</summary>

Yes. Both tabs are in the same context, so they share cookies.

</details>

---

[← Running tests](03-running-tests.md) · [All chapters](README.md) · [Locators, checks and waiting →](05-locators-and-waiting.md)
