# 1. Running tests, UI Mode and traces

### 🙋 What does `npm run ui-mode` do, and how does it work?
npm finds `ui-mode` in the `scripts` of `package.json` and runs `playwright test --ui`. A window opens with the list of tests. Nothing runs until you press play.

### 🙋 What is UI Mode used for?
- Running one test or a filtered set
- Seeing the page before and after each step
- Watch mode: rerun a test when you save
- Picking locators
- Checking network calls and the console

### 🙋 What happens when I run `npm playwright test tests/ui/network.spec.ts`?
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

### 🙋 Does a CI trace show exactly what ran in CI?
Yes. It is a recording of that run: actions, page snapshots, network, console and errors. Our config keeps traces only for failed tests (`trace: 'retain-on-failure'`). Download the `html-report` artifact, unzip it, and run `npx playwright show-report <folder>`.

### 🙋 Where are project dependencies set, and why does the network test run login first?
In `playwright.config.ts`: `dependencies: ['setup']`. The network tests do not need login. Setup runs because dependencies apply to a whole project, not to one file.

### ➕ UI Mode, headed, debug or trace: which one when?
| Tool | Use it for |
|---|---|
| `--ui` | Writing and exploring tests |
| `--headed` | Watching the real browser |
| `--debug` | Pausing and stepping line by line |
| Trace Viewer | A failure that already happened, usually in CI |

### ➕ How do you run one browser, one test or one tag?
```bash
npx playwright test --project=chromium
npx playwright test tests/ui/login.spec.ts:12
npx playwright test --grep @smoke
```

### ➕ What is the difference between workers and shards?
Workers are parallel processes on one machine. Shards split the run across several machines.
