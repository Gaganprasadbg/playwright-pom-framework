# 5. Locators, checks and waiting

**The idea:** find something, then check it. Websites are slow and tests are fast, so the check must **wait**.

```ts
const button = page.getByRole('button', { name: 'Login' });   // find
await button.click();                                         // act: waits until it is clickable
await expect(page.getByText('Welcome')).toBeVisible();        // check: waits until it appears
```

- A **locator** is a description of how to find something. Playwright searches again each time you use it.
- An **assertion** is a check. With `await expect(locator)`, it keeps trying until it passes or time runs out.
- **Never use a fixed wait** such as `waitForTimeout(3000)`. It is slow, and still fails on a bad day.

## Finding things

### 🟢 Which locators do you prefer?

What users see first: `getByRole`, then `getByLabel` or `getByPlaceholder`, then `getByText`. Use `getByTestId` when nothing visible is reliable. Avoid long CSS and XPath.

### 🟢 What is a strict mode violation?

An action or single-element check matched more than one element. Make the locator more specific, for example by adding the button's name. Avoid `.first()` as a quick fix.

## Checking and waiting

### 🟢 Which checks wait, and which do not?

| Waits and retries | Checks once |
|---|---|
| `await expect(locator).toHaveText()` | `await locator.textContent()` then `expect()` |
| `await expect(locator).toBeVisible()` | `await locator.isVisible()` |
| `await expect(page).toHaveURL()` | `page.url()` |

### 🟡 What does `expect.poll()` do?

It runs a function again and again until the result matches, or time runs out. Like a child asking "are we there yet?"

```ts
await expect.poll(() => inventoryPage.prices()).toEqual(expected);
```

Use `expect(locator)` for elements, and `expect.poll` for anything else: prices, open tabs, an API status. Pass a function, not a value, and do not put clicks inside it.

### 🟡 After how many seconds does `expect.poll()` time out?

After the `expect` timeout: 7 seconds in our config, 5 by default. It stops as soon as the check passes. Change it for one call:

```ts
await expect.poll(() => getStatus(), { timeout: 15_000, intervals: [2_000] }).toBe('done');
```

The test timeout (30 seconds here) is still the upper limit.

### 🟡 What are soft assertions?

`expect.soft()` records a failure and continues. The test still fails at the end, but shows every problem in one run.

### 🔴 What is `toPass`, and what is the trap?

`await expect(async () => { ... }).toPass()` retries a whole block. It has no timeout of its own by default, so set one: `.toPass({ timeout: 10_000 })`.

### 🔴 How do you fix a flaky test?

Read the trace, repeat it with `--repeat-each=20`, and fix the cause: a check that does not wait, shared data, or listening too late. Retries only hide it. Avoid `waitForTimeout`.

## Check yourself

Answer aloud, then open the answer.

**1. An order goes from `pending` to `done` after a few seconds. How do you wait for it?**

<details><summary>Answer</summary>

`await expect.poll(async () => (await getOrder(id)).status, { timeout: 15_000 }).toBe('done');`

</details>

---

[← Browser, context and page](04-browser-context-page.md) · [All chapters](README.md) · [Page objects →](06-page-objects.md)
