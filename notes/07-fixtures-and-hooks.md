# 7. Fixtures and hooks

**The idea:** a fixture gets something ready for your test, hands it over, and cleans up afterwards. You ask for it by name.

```ts
test('shows products', async ({ inventoryPage }) => {   // "I need inventoryPage, please"
  await inventoryPage.goto();
});
```

Every fixture has the same shape:

```ts
myFixture: async ({ page }, use) => {
  // 1. get ready
  await use(value);   // 2. the test runs here
  // 3. clean up
},
```

| | Given by | Examples |
|---|---|---|
| Built in | Playwright | `page`, `context`, `browser`, `request` |
| Custom | Us, in `src/fixtures/` | `loginPage`, `uiUtils`, `booking` |

## Basics

### 🟢 What is a fixture, in simple words?

Mum puts out the paints, you paint, and she cleans up. A fixture prepares what a test needs, gives it to the test, and cleans up afterwards.

### 🟢 What are the advantages of fixtures?

- No repeated setup, and one place to change
- Setup and clean-up stay together
- Created only when a test asks for it
- Can use other fixtures
- Test scope for isolation, worker scope for costly things

### 🟢 What is `use` in `({ page }, use)`?

A function, not a keyword. It gives the value to the test and waits for the test to finish. Code before it is setup; code after it is clean-up.

`use: {}` in the config means settings, and `test.use()` changes settings or fixtures for a file or group.

### 🟢 What is Playwright's original `test`?

The `test` from `@playwright/test`, with built-in fixtures such as `page`. It does not know our page objects.

### 🟢 What does `base.extend` do?

It creates a new `test` with everything in the original plus our fixtures. Specs import that one from `@fixtures/ui`.

## Hooks

### 🟢 What are hooks, and why use them?

Code that runs at fixed moments: `beforeAll`, `beforeEach`, `afterEach`, `afterAll`. We use `beforeEach` to open the page every test in a group needs.

### 🟡 Fixture or hook?

Hook: a simple step for every test in one group. Fixture: reused across files, needs clean-up, or needed by only some tests.

### 🟡 In what order do hooks and fixtures run?

When a `beforeEach` uses the fixture:
```
beforeAll -> fixture setup -> beforeEach -> test -> afterEach -> fixture clean-up -> afterAll
```

### 🔴 Does `beforeAll` run exactly once?

No, once per worker. It can run several times with `fullyParallel`, and again when a worker restarts after a failure.

## Going deeper

### 🟡 What does the `loginPage` fixture clean up?

Nothing. It only creates a small object around `page`. Playwright closes the page and context itself.

**Rule:** whoever creates something cleans it up. Write clean-up when your fixture makes something that stays after the test: a server record (`booking` deletes it) or a context from `browser.newContext()`.

### 🟡 What if a fixture never calls `use()`?

The test fails with `use() was not called in fixture "..."`, and the test body never runs.

### 🟡 How do I turn an `{ auto: true }` fixture off, or use it for one test?

- Only when asked: remove `auto: true` and request it by name.
- Off for one file or group:
```ts
test.use({ consoleErrors: async ({}, use) => { await use(); } });
```

### 🟡 When do you use worker scope?

For costly, read-only things, such as our `apiToken`. Avoid it for data that tests change.

### 🟡 Why is the custom matcher in the fixtures file?

For convenience: one import gives both `test` and `expect`. In a bigger project, it could move to `src/matchers`.

### 🔴 Some fixtures have no `await` before `use`. Is that a bug?

```ts
async ({ page }, use) => use(new LoginPage(page))   // fine: the promise is returned
async ({ page }, use) => { use(x); cleanup(); }     // bug: nothing waits for the test
```
The promise must be awaited or returned.

### 🔴 How would you write an `adminPage` fixture?

```ts
adminPage: async ({ browser }, use) => {
  const context = await browser.newContext({ storageState: '.auth/admin.json' }); // create
  await use(await context.newPage());                                             // give
  await context.close();                                                          // clean up
},
```

## Check yourself

Answer aloud, then open the answer.

**1. How many times does the `beforeEach` in `login.spec.ts` run in Chromium? And in all four browsers?**

<details><summary>Answer</summary>

5 in Chromium, one for each test. 20 in all four.

</details>

**2. What does the `booking` fixture do before and after `use`?**

<details><summary>Answer</summary>

Before: creates a booking through the API. After: deletes it.

</details>

**3. Explain what happens from `async ({ loginPage })` until the username is typed.**

<details><summary>Answer</summary>

Playwright creates the context and `page`. The fixture runs `new LoginPage(page)`. `BasePage` saves `this.page`, and the locators are created. `use` hands `loginPage` to the test. `goto()` opens the site, `login()` calls `fill()`, and only then does Playwright find the field.

</details>

---

[← Page objects](06-page-objects.md) · [All chapters](README.md) · [Settings and login →](08-config-and-login.md)
