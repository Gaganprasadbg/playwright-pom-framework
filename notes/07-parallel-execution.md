# 7. Parallel execution

### 🙋 How does parallel execution work? Are there threads?
Playwright uses **workers**, which are separate processes, not threads.

```
Main process (finds tests, hands them out)
 ├─ Worker 1 -> own browser -> test A, then test D
 ├─ Worker 2 -> own browser -> test B, then test E
 └─ Worker 3 -> own browser -> test C, then test F
```

Each worker runs one test at a time. If a test fails, its worker is replaced by a new one.

**Interview answer:** "Playwright uses worker processes, not threads. Each worker has its own browser and runs one test at a time, and each test gets a new context. Files run in parallel by default, and `fullyParallel` extends that to tests within a file. Sharding spreads the run across machines."

### 🙋 What prevents two workers from sharing a context?
The operating system. Processes cannot read each other's memory, so a context in worker 1 cannot be reached from worker 2.

| Layer | Separates |
|---|---|
| Process | Memory and variables between workers |
| Browser | Each worker launches its own |
| Context | Cookies and storage between tests, even in one worker |

To reuse a login, share the saved `storageState` file. Each context loads its own copy.

### ➕ How is this different from TestNG with Selenium?
TestNG uses threads that share memory, so you need `ThreadLocal<WebDriver>`. Workers share no memory, so Playwright does not need it.

### ➕ What does `fullyParallel` change?
| | Different files | Tests in one file |
|---|---|---|
| `false` (default) | Parallel | One after another |
| `true` (ours) | Parallel | Parallel |

### ➕ One file has 10 tests, with `workers: 5` and `fullyParallel: false`. How many run at once?
One. Tests in the same file stay in one worker, so the other workers have nothing to do.

### ➕ Is `await` parallel execution?
No. It waits for one step before the next. Parallel tests come from having several workers.

### ➕ What can still clash between workers?
- **Server data:** use unique data or one account per worker (`testInfo.parallelIndex`).
- **Files:** use `testInfo.outputPath('report.csv')`, which is separate for each test.

### ➕ How do you make tests run in order?
`test.describe.configure({ mode: 'serial' })`. If one fails, the rest are skipped. Prefer independent tests.
