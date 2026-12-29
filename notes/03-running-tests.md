# 3. Running tests

**The idea:** you start tests from the terminal with `npx playwright test`. Everything else is about choosing **which** tests to run and **how** to watch them.

| I want to... | Command |
|---|---|
| Run everything | `npx playwright test` |
| Run one file | `npx playwright test tests/ui/checkout.spec.ts` |
| Use one browser | add `--project=chromium` |
| See the browser | add `--headed` |
| Watch step by step | `npm run ui-mode` |
| Run by title | `npx playwright test -g "shows an error"` |
| Run only what failed | `npx playwright test --last-failed` |
| Open the last report | `npm run report` |

## Basics

### 🟢 What happens when I run `npm playwright test tests/ui/network.spec.ts`?

It fails with an unknown command error. Use `npx`, which runs tools from `node_modules`:

```bash
npx playwright test tests/ui/network.spec.ts
```

1. Playwright reads the config.
2. The path filters the tests to that file.
3. The setup project runs first, because the UI projects depend on it.
4. Workers run the tests in parallel.
5. Results appear in the terminal and the HTML report.

It runs 13 tests: 3 tests x 4 browsers + 1 setup.

### 🟢 What does `npm run ui-mode` do, and how does it work?

npm finds `ui-mode` in the `scripts` of `package.json` and runs `playwright test --ui`. A window opens with the list of tests. Nothing runs until you press play.

### 🟢 What is UI Mode used for?

- Running one test or a filtered set
- Seeing the page before and after each step
- Watch mode: rerun a test when you save
- Picking locators
- Checking network calls and the console

### 🟢 How do you run one browser, one test or one tag?

```bash
npx playwright test --project=chromium
npx playwright test tests/ui/login-page/login.spec.ts:13
npx playwright test --grep @smoke
```

### 🟢 Why is there no play button in VS Code?

It comes from the **Playwright Test for VSCode** extension by Microsoft. Install it and open the project folder.

## When tests fail

### 🟢 How do I run only the failed tests?

```bash
npx playwright test --last-failed
```
Playwright saves the failed tests in `test-results/.last-run.json` after each run. It remembers only the most recent run. After your fix, run the full suite again.

| | `--last-failed` | `retries` |
|---|---|---|
| When | A new run that you start | Automatically, in the same run |
| Used for | Checking a fix | Flaky tests |

It replaces Cucumber's `rerun.txt`. On GitHub, **Re-run failed jobs** repeats the whole failed shard.

### 🟡 UI Mode, headed, debug or trace: which one when?

| Tool | Use it for |
|---|---|
| `--ui` | Writing and exploring tests |
| `--headed` | Watching the real browser |
| `--debug` | Pausing and stepping line by line |
| Trace Viewer | A failure that already happened, usually in CI |

### 🟡 Does a CI trace show exactly what ran in CI?

Yes. It is a recording of that run: actions, page snapshots, network, console and errors. Our config keeps traces only for failed tests (`trace: 'retain-on-failure'`). Download the `html-report` artifact, unzip it, and run `npx playwright show-report <folder>`.

## Check yourself

Answer aloud, then open the answer.

**1. A test fails, then passes on a retry. Is it failed?**

<details><summary>Answer</summary>

No, Playwright marks it as flaky. Still find the cause.

</details>

---

[← TypeScript you need](02-typescript-basics.md) · [All chapters](README.md) · [Browser, context and page →](04-browser-context-page.md)
