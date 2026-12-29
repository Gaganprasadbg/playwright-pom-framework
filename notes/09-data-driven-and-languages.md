# 9. One test, many sets of data

**The idea:** write the test once and keep the data in a list. Each item in the list becomes its own test.

```
login.json: 4 items   ->   1 test in the code   ->   4 tests in the report
```

```ts
test.each('shows an error', async ({ loginPage, data }) => {
  await loginPage.login(data.user);
  await expect(loginPage.error).toContainText(data.error);
}, invalidLogins);
```

`test.each` is **our own** addition in `src/fixtures/ui.ts`. It is not part of Playwright.

## Basics

### 🟢 In Cucumber I use `Examples`. How do I do that in Playwright?

Write **one** test and create it once for each row of data. You do not write a separate block for each row.

| Cucumber | Playwright |
|---|---|
| `Scenario Outline` | A loop, or our `test.each` |
| `Examples` table | A JSON array |
| One row | One object |
| `<welcome>` | `data.welcome` |

Plain Playwright, with no custom code:

```ts
import languages from '@data/languages.json';

for (const { locale, welcome } of languages) {
  test.describe(locale, () => {
    test.use({ locale });
    test('shows the welcome text', async ({ homePage }) => {
      await homePage.goto();
      await expect(homePage.heading).toHaveText(welcome);
    });
  });
}
```

Put the loop **outside** the test. A loop inside makes one test that stops at the first failure.

**Interview answer:** "I keep the data in JSON and create one test per row. Each has its own result, retry and trace, and they run in parallel."

### 🟢 Can I pass the values as an extra parameter to the test?

Not with Playwright's own `test`: it has no `test.each`. We added one:

```ts
test.each('shows an error', async ({ loginPage, data }) => {
  await loginPage.login(data.user);
  await expect(loginPage.error).toContainText(data.error);
}, invalidLogins);
```

It looks like `useEffect(fn, [values])` but works differently. `useEffect` runs again when a value changes; `test.each` runs once for each item.

### 🟢 How does `each` work, in simple English?

A teacher has one worksheet and four students, so she makes four copies with a different name on each. `each` does the same:

1. Take one row from the list.
2. Put it in a fixture called `data`.
3. Create a test called `title [row name]`.
4. Repeat for the next row.

It only **creates** the tests. Playwright runs them afterwards.

### 🟢 Where is the value of `invalidLogins` stored?

In `login.json`. The same data gets a new name at each step:

```
login.json -> invalidLogins (import) -> rows (in each) -> row (loop) -> data (in the test)
```

### 🟢 Where should the JSON file live?

Used by one spec: in the same folder (`tests/ui/login-page/login.json`). Used by many: in `src/data`. Never put real passwords in it.

## Several languages

### 🟡 Can I use the `browser` fixture to run one test in several languages at once?

You can, with one context per language, but it is one test: one failure fails all, and a retry repeats all. One test per language is better. Use `browser` only when users with different languages interact in the same test.

### 🟡 With 20 tests, won't a loop around each one be hard to read?

Yes, so do not do that. Put the language in the config, and the tests contain no language code:

```ts
projects: [
  { name: 'english', use: { locale: 'en-US' } },
  { name: 'french', use: { locale: 'fr-FR' }, grep: /@fr/ },
],
```

### 🟡 What if only one of the 20 tests needs 3 languages?

Use `test.each` or a loop for that one only. List only the combinations you have data for:

```json
[
  { "name": "French", "locale": "fr-FR", "currency": "EUR", "cartTitle": "Votre panier" },
  { "name": "German", "locale": "de-DE", "currency": "CHF", "cartTitle": "Warenkorb" }
]
```

| Situation | Use |
|---|---|
| One or two tests, each with its own data | `test.each` or a loop |
| Many tests, the same languages | Projects + tags |

### 🟡 `locale` is set, but the site stays in English. Why?

`locale` changes the browser's language. If the site uses the URL (`/fr/`), a cookie or an account setting, set that instead.

### 🟡 What happens to text locators in other languages?

`getByRole('button', { name: 'Login' })` will not find "Connexion". Use `getByTestId`, or take the text from a translations file.

## Going deeper

### 🟡 Does `test.each` have the same options as `test`?

Yes, except for its location:

```ts
test.each('title', { tag: '@smoke' }, async ({ data }) => { ... }, rows);
test.each.only(...)    test.each.skip(...)    test.each.fixme(...)    test.each.fail(...)
```

These tests show `ui.ts` as their location, so the play button and `file:line` do not work for them. Use `-g "title"` or `--grep @tag`.

### 🟡 Isn't Cucumber easier to read?

For non-technical people, yes. For engineers, clear method names read almost as well, and there is no step definition layer to maintain. Choose Cucumber or `playwright-bdd` when business people really read or write the scenarios.

### 🔴 Could we use a `Proxy` to change `test` itself?

It works, but Playwright records where `test()` was called. With a proxy, **every** test points to the proxy file, so `file:line` finds nothing, even for normal tests. `test.each` leaves normal tests alone.

### 🔴 Why does a simple `testEach` wrapper fail with "must use the object destructuring pattern"?

Playwright reads the `{ page }` part of your function to know which fixtures to create. A wrapper that passes one `fixtures` object hides it. Ours passes your function on unchanged.

## Check yourself

Answer aloud, then open the answer.

**1. If `login.json` were an empty list, what would happen?**

<details><summary>Answer</summary>

`test.each` would create no tests and show no error. The tests would disappear without anyone noticing.

</details>

**2. What is the difference between `skip`, `fixme` and `fail`? Which one suits a known bug?**

<details><summary>Answer</summary>

`skip`: does not apply, so do not run. `fixme`: should work but needs fixing, so do not run. `fail`: run it and expect a failure. `fail` suits a known bug, because the test tells you when the bug is fixed. Use `fixme` if the test crashes or is very slow.

</details>

---

[← Settings and login](08-config-and-login.md) · [All chapters](README.md) · [New tabs and helper methods →](10-tabs-and-utils.md)
