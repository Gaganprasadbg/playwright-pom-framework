# 6. Assertions and team rules

### 🙋 Why does `toHaveURL` need `page` and not `loginPage`?
`toHaveURL` checks a Playwright `Page`. `loginPage` is our own class that holds one. `expect(loginPage.error)` works because `error` is a Playwright `Locator`.

### 🙋 Can assertions go in page objects?
Yes, for reusable checks such as `inventoryPage.expectLoaded()`. Checks specific to one test stay in the test.

### 🙋 How do you stop people using `page` or `context` in spec files?
An ESLint rule (`eslint.config.mjs`) that also runs in CI. It blocks `page`, `context` and `browser` in specs, and imports from `@playwright/test`. The network and browser-feature specs are exempt because they need the tab.

### ➕ Which checks wait, and which do not?
| Waits and retries | Checks once |
|---|---|
| `await expect(locator).toHaveText()` | `await locator.textContent()` then `expect()` |
| `await expect(locator).toBeVisible()` | `await locator.isVisible()` |
| `await expect(page).toHaveURL()` | `page.url()` |

### ➕ What are soft assertions?
`expect.soft()` records a failure and continues. The test still fails at the end, but shows every problem in one run.

### 🙋 What does `expect.poll()` do?
It runs a function again and again until the result matches, or time runs out. Like a child asking "are we there yet?"

```ts
await expect.poll(() => inventoryPage.prices()).toEqual(expected);
```

Use `expect(locator)` for elements, and `expect.poll` for anything else: prices, open tabs, an API status. Pass a function, not a value, and do not put clicks inside it.

### 🙋 After how many seconds does it time out?
After the `expect` timeout: 7 seconds in our config, 5 by default. It stops as soon as the check passes. Change it for one call:

```ts
await expect.poll(() => getStatus(), { timeout: 15_000, intervals: [2_000] }).toBe('done');
```

The test timeout (30 seconds here) is still the upper limit.

### ➕ What is `toPass`, and what is the trap?
`await expect(async () => { ... }).toPass()` retries a whole block. It has no timeout of its own by default, so set one: `.toPass({ timeout: 10_000 })`.

### ➕ Does Playwright check TypeScript types when it runs tests?
No. It removes the types and runs the code, so run `tsc --noEmit` in CI.

### ➕ How do you fix a flaky test?
Read the trace, repeat it with `--repeat-each=20`, and fix the cause: a check that does not wait, shared data, or listening too late. Retries only hide it. Avoid `waitForTimeout`.
