# 12. Interview practice

## The 10 questions to know first

Answer each in 2 or 3 sentences, without looking.

| # | Question | Chapter |
|---|---|---|
| 1 | What are browser, context and page? | [4](04-browser-context-page.md) |
| 2 | How does Playwright wait? | [5](05-locators-and-waiting.md) |
| 3 | Which locators do you prefer, and why? | [5](05-locators-and-waiting.md) |
| 4 | Why use page objects? | [6](06-page-objects.md) |
| 5 | What is a fixture, and why not `beforeEach`? | [7](07-fixtures-and-hooks.md) |
| 6 | Test scope or worker scope? | [7](07-fixtures-and-hooks.md) |
| 7 | How do you avoid logging in for every test? | [8](08-config-and-login.md) |
| 8 | How do you run one test with different data? | [9](09-data-driven-and-languages.md) |
| 9 | How does parallel running work? | [11](11-parallel-and-ci.md) |
| 10 | How do you fix a flaky test? | [5](05-locators-and-waiting.md) |

## How to answer well

1. **Say what it is**, in one sentence.
2. **Say why it helps.**
3. **Give an example** from this project.

> "A fixture prepares what a test needs and cleans up afterwards. It keeps setup out of the tests. In my project, the `booking` fixture creates a booking through the API and deletes it after the test, even if the test fails."

## Build these yourself

Start with 1. Each one is a little harder.

1. Break a locator on purpose, then find the problem using UI Mode.
2. Add a row to `login.json` for a user who does not exist.
3. Create `ProductDetailsPage` with an `open(id)` method, and test it.
4. Mock a 500 response in `network.spec.ts`.
5. Create a `ProductCard` component and use it in `InventoryPage`.
6. Write a fixture that starts a test with a product already in the cart.
7. Write an `adminPage` fixture with the `browser` fixture.

---

[← Parallel running, CI and Git](11-parallel-and-ci.md) · [All chapters](README.md) · [Interview questions by topic →](13-interview-questions.md)
