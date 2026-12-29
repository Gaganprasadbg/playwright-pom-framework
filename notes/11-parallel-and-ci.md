# 11. Parallel running, CI and Git

**The idea:** more cashiers in a supermarket means a shorter queue. More **workers** means your tests finish sooner.

```
CI: 2 computers (shards) x 2 workers each = up to 4 tests at once
```

| Word | Meaning |
|---|---|
| Worker | A separate process on one computer; it runs one test at a time |
| Shard | A part of the tests, run on its own computer |
| CI | GitHub runs your tests every time you push |
| Blob report | One shard's results, ready to be joined with the others |

**The golden rule:** a test must never depend on another test.

## Running in parallel

### 🟢 How does parallel execution work? Are there threads?

Playwright uses **workers**, which are separate processes, not threads.

```
Main process (finds tests, hands them out)
 ├─ Worker 1 -> own browser -> test A, then test D
 ├─ Worker 2 -> own browser -> test B, then test E
 └─ Worker 3 -> own browser -> test C, then test F
```

Each worker runs one test at a time. If a test fails, its worker is replaced by a new one.

**Interview answer:** "Playwright uses worker processes, not threads. Each worker has its own browser and runs one test at a time, and each test gets a new context. Files run in parallel by default, and `fullyParallel` extends that to tests within a file. Sharding spreads the run across machines."

### 🟢 What does `fullyParallel` change?

| | Different files | Tests in one file |
|---|---|---|
| `false` (default) | Parallel | One after another |
| `true` (ours) | Parallel | Parallel |

### 🟢 Is `await` parallel execution?

No. It waits for one step before the next. Parallel tests come from having several workers.

### 🟡 What prevents two workers from sharing a context?

The operating system. Processes cannot read each other's memory, so a context in worker 1 cannot be reached from worker 2.

| Layer | Separates |
|---|---|
| Process | Memory and variables between workers |
| Browser | Each worker launches its own |
| Context | Cookies and storage between tests, even in one worker |

To reuse a login, share the saved `storageState` file. Each context loads its own copy.

### 🟡 What can still clash between workers?

- **Server data:** use unique data or one account per worker (`testInfo.parallelIndex`).
- **Files:** use `testInfo.outputPath('report.csv')`, which is separate for each test.

### 🟡 How do you make tests run in order?

`test.describe.configure({ mode: 'serial' })`. If one fails, the rest are skipped. Prefer independent tests.

### 🟡 One file has 10 tests, with `workers: 5` and `fullyParallel: false`. How many run at once?

One. Tests in the same file stay in one worker, so the other workers have nothing to do.

### 🔴 How is parallel running different from TestNG with Selenium?

TestNG uses threads that share memory, so you need `ThreadLocal<WebDriver>`. Workers share no memory, so Playwright does not need it.

## CI and reports

### 🟢 What is the difference between workers and shards?

Workers are parallel processes on one machine. Shards split the run across several machines.

### 🟢 What is a blob report?

A raw results file made for merging. Each shard sees only its own tests and creates one blob. A final job joins them into one HTML report:

```bash
npx playwright merge-reports --reporter html ./all-blobs
```

### 🟢 Is blob from Playwright or an npm library?

It is built into Playwright, like `list`, `line`, `dot`, `html`, `json`, `junit` and `github`. Allure is a separate npm package.

### 🔴 We have 100 tests, but CI shows 101 with two shards. Why?

Setup runs once on each shard. Shards are separate machines and share nothing.

## Git

### 🟢 Why set `git config user.name` and `user.email`?

Git writes them on every commit to show who made it. They are a label, not a login. Without `--global`, they apply to this project only, which keeps a work email out of a personal repo.

## Check yourself

Answer aloud, then open the answer.

**1. You have 3 languages and 4 browsers and run every combination. How many times does each test run?**

<details><summary>Answer</summary>

12. On pull requests, run fewer: for example all languages in Chromium only, and everything at night.

</details>

**2. Without sharding, do you still need the blob report?**

<details><summary>Answer</summary>

No. There is nothing to merge, so `html` is enough.

</details>

---

[← New tabs and helper methods](10-tabs-and-utils.md) · [All chapters](README.md) · [Interview practice →](12-interview-practice.md)
