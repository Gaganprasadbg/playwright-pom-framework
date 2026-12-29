# 1. Start here

**The idea:** a test is a small program that uses a website the way a person would, and checks that it works. Playwright is the tool that opens the browser and does the clicking.

## Your first test

```ts
test('user can log in', async ({ page }) => {
  await page.goto('https://www.saucedemo.com');                 // open the site
  await page.getByPlaceholder('Username').fill('standard_user'); // type
  await page.getByPlaceholder('Password').fill('secret_sauce');
  await page.getByRole('button', { name: 'Login' }).click();     // click
  await expect(page).toHaveURL(/inventory/);                     // check
});
```

Every test has the same three parts: **open, act, check**.

This shows the idea. In our project, the same steps live in `LoginPage`, and chapter 6 explains why.

## Set up the project

You need [Node.js](https://nodejs.org) 24 and VS Code.

```bash
npm install              # download the libraries
npx playwright install   # download the browsers
npm run test:ui          # run the tests in Chromium
npm run ui-mode          # watch the tests step by step
```

## What is in the project?

| Folder or file | What it holds | Chapter |
|---|---|---|
| `tests/` | The tests: what to check | 3 |
| `src/pages/` | One class for each web page: how to use it | 6 |
| `src/fixtures/` | Prepares things for the tests | 7 |
| `playwright.config.ts` | Settings for all tests | 8 |
| `tests/setup/` | Logs in once for everyone | 8 |
| `src/data/` | Test data | 9 |
| `src/utils/` | Small helpers | 10 |
| `.github/workflows/` | Runs the tests on GitHub | 11 |

## How the pieces work together

```
test asks for loginPage
   -> the fixture creates it
      -> the page object finds and clicks things
         -> Playwright controls the browser
```

## Words you will see everywhere

| Word | Simple meaning |
|---|---|
| Test | One thing to check |
| Spec file | A file of tests (`login.spec.ts`) |
| Locator | How to find something on the page |
| Assertion | A check: `expect(...)` |
| Page object | A class that knows how to use one web page |
| Fixture | Something prepared for your test |
| Config | Settings for all tests |
| Project | One way to run the tests, such as in Firefox |
| Worker | A process that runs tests; several run at once |
| CI | A computer, such as on GitHub, that runs the tests when you push |
| Flaky | Sometimes passes, sometimes fails |

---

[All chapters](README.md) · [TypeScript you need →](02-typescript-basics.md)
