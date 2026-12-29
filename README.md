# Playwright + TypeScript POM framework

A small framework for learning, using public practice sites (SauceDemo, Restful-Booker).

```bash
npm install && npx playwright install
npm run test:ui       # chromium only
npm run test:api      # API only
npm test              # every project
npm run lint          # blocks page/context/browser in specs
npm run ui-mode       # best way to learn: watch each step
npm run report        # last HTML report
```

## How it fits together

```
tests/        what to check (assertions live here)
  setup/      logs in once, saves the session
src/fixtures/ builds page objects and test data, hands them to tests
src/pages/    how to use each page (locators + actions)
src/api/      the same idea for API endpoints
src/data/     users, products
src/config/   environment settings
```

A test asks for `inventoryPage` -> the fixture builds it -> the page object drives the browser.

## Read the code in this order

1. `tests/ui/login-page/login.spec.ts` then `src/pages/LoginPage.ts`: the POM basics
2. `src/fixtures/ui.ts`: how page objects reach tests
3. `playwright.config.ts` and `tests/setup/auth.setup.ts`: projects and login reuse
4. `src/pages/InventoryPage.ts`: locator filtering
5. `src/fixtures/api.ts`: worker scope, test data and cleanup
6. `tests/ui/network.spec.ts`, `tests/ui/browser-features.spec.ts`
7. `.github/workflows/playwright.yml`: sharding

## Where each concept lives

| Concept | File |
|---|---|
| POM, inheritance, component objects | `src/pages/` |
| Custom, auto and worker fixtures | `src/fixtures/` |
| Custom matcher | `src/fixtures/ui.ts` |
| Login once (storageState, project dependencies) | `tests/setup/auth.setup.ts`, config |
| Locator filtering, strict mode, soft assertions, `expect.poll` | `tests/ui/inventory.spec.ts` |
| Data-driven tests (`test.each`), `test.use` | `src/fixtures/ui.ts`, `tests/ui/login-page/login.spec.ts` |
| Tags, `test.step` | `tests/ui/checkout.spec.ts` |
| Mocking, changing and awaiting responses | `tests/ui/network.spec.ts` |
| Tabs, iframes, dialogs, upload, download, contexts | `tests/ui/browser-features.spec.ts` |
| Reusable helpers (tabs, frames, screenshots, API) | `src/utils/uiUtils.ts`, `src/utils/apiUtils.ts` |
| API testing, `Partial<T>` | `src/api/`, `tests/api/` |
| Parallelism, retries, traces, devices | `playwright.config.ts` |
| Sharding and merged reports | `.github/workflows/playwright.yml` |

## Senior interview questions

**Why fixtures instead of `beforeEach`?**
They are created only when a test asks for them, can depend on each other, are reusable across files, and keep setup and cleanup together. Cleanup runs even when the test fails.

**Test scope or worker scope?**
Test scope is the default and gives isolation. Use worker scope for costly, read-only things such as an API token. Shared mutable state in worker scope makes tests depend on each other.

**How does auto-waiting work?**
Before a click, Playwright checks that the locator matches exactly one element that is visible, stable, enabled and not covered. Web-first assertions such as `toHaveText` retry until the timeout. `isVisible()` and `allTextContents()` do not wait.

**Locator or ElementHandle?**
A locator is a recipe that is resolved again at each action, so re-renders do not break it. An ElementHandle points to one DOM node and can go stale.

**How do you handle login across hundreds of tests?**
A setup project logs in once and saves `storageState`; other projects depend on it. If tests change server-side data for the account, use one account per worker. For roles, save one file per role.

**How do parallel tests work?**
Workers are separate OS processes, and each test gets a new browser context. Files run in parallel by default; `fullyParallel` also does so within a file. Sharding splits the run across machines. Unique test data is what makes it safe.

**What happens to a worker when a test fails?**
It is discarded and a new one starts, so worker fixtures and `beforeAll` run again.

**How do you deal with a flaky test?**
Read the trace, reproduce with `--repeat-each=20`, then fix the cause: usually a non-waiting check, shared data, or a listener registered too late. Retries reveal flakiness; they do not fix it. Avoid `waitForTimeout`.

**When do you mock?**
For error states, edge cases and third parties. Keep some real end-to-end tests, because mocks can hide a broken API contract.

**Should page objects contain assertions?**
Reusable checks such as `inventoryPage.expectLoaded()` can live in the page. Checks specific to one test stay in the test. Some teams keep all assertions in tests; be ready to defend either.

**How do you keep raw `page` and `context` out of specs?**
An ESLint rule (`eslint.config.mjs`) that runs in CI, with exceptions for tests that need browser-level control.

**Why no `clickElement()` wrappers in BasePage?**
Playwright already waits and logs. Wrappers hide its options and add nothing.

**Playwright or Selenium?**
Playwright keeps a persistent connection to the browser, with auto-waiting, contexts, network control and tracing built in. Selenium uses the W3C WebDriver standard and has wider language, browser and grid support.

## Exercises

1. Add a `ProductDetailsPage` and test it.
2. Add a second user role with its own storage state.
3. Mock a 500 response in `network.spec.ts` and see how the page behaves.
4. Add a `cartWithItems` fixture and use it in the checkout test.
5. Break a locator on purpose, then find the problem using only the trace.

## Interview notes

Interactive version: open `docs/index.html` (quick answers, flashcards, animations). After editing the notes, run `npm run site` to update it.

Questions and answers by topic: [notes/README.md](notes/README.md)
