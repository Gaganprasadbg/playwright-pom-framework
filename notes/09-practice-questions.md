# 9. Practice questions

Answer aloud, then open the answer.

## Running and login

**1. How many times does the `beforeEach` in `login.spec.ts` run in Chromium? And in all four browsers?**

<details><summary>Answer</summary>

5 in Chromium, one for each test. 20 in all four.

</details>

**2. How do the login tests start logged out when the project loads a saved session?**

<details><summary>Answer</summary>

`test.use({ storageState: { cookies: [], origins: [] } })` replaces it with an empty session.

</details>

**3. The `api` project opens no browser. Which fixture uses its `baseURL`?**

<details><summary>Answer</summary>

The built-in `request` fixture, which `bookingClient` uses. `apiToken` creates its own request context with the same address.

</details>

## Browser, context or page?

**4. Check that a link opens in a new tab.**

<details><summary>Answer</summary>

`page.waitForEvent('popup')`, or `context.waitForEvent('page')`.

</details>

**5. An admin approves a request and a customer sees it.**

<details><summary>Answer</summary>

`browser`: create two contexts.

</details>

**6. Delete all cookies in the middle of a test.**

<details><summary>Answer</summary>

`context.clearCookies()`. Cookies belong to the session.

</details>

**7. Allow the site to use the user's location.**

<details><summary>Answer</summary>

`context.grantPermissions(['geolocation'])`, plus `context.setGeolocation(...)`.

</details>

**8. Press the browser's Back button.**

<details><summary>Answer</summary>

`page.goBack()`.

</details>

**9. Compare a logged-in user and a logged-out visitor in one test.**

<details><summary>Answer</summary>

`browser`: two contexts. For the visitor, pass an empty `storageState`, because a new context takes the config's saved login.

</details>

## Page objects

**10. Why is `username` public but `path` protected?**

<details><summary>Answer</summary>

Tests check elements such as `username`. They never need `path`, because they call `goto()`.

</details>

**11. Why is `header` public but `page` protected?**

<details><summary>Answer</summary>

Tests use the header directly. Hiding `page` keeps raw locators out of tests.

</details>

**12. What happens if you delete `path` from `LoginPage`?**

<details><summary>Answer</summary>

It still compiles, because `path` is optional. `loginPage.goto()` then throws our error.

</details>

**13. If `LoginPage` had its own `goto()`, which one would run?**

<details><summary>Answer</summary>

The one in `LoginPage`: it overrides the parent. It can call the parent's with `super.goto()`.

</details>

**14. How would you open `/inventory-item.html?id=4`, where the id changes?**

<details><summary>Answer</summary>

Add a method with a parameter: `async open(id: number) { await this.page.goto(`/inventory-item.html?id=${id}`); }`

</details>

**15. Would a `ProductCard` component take `page` or a `Locator`?**

<details><summary>Answer</summary>

A `Locator` for that card, so every search stays inside it. There are many cards on one page.

</details>

**16. Do `inventoryPage`, `cartPage` and `checkoutPage` in one test control three tabs?**

<details><summary>Answer</summary>

No, one. They all receive the same `page`.

</details>

**17. Why can the postal code test open the checkout page directly?**

<details><summary>Answer</summary>

It tests form validation, not the journey, so skipping the cart is faster.

</details>

**18. A teammate adds `clickElement(locator)` to `BasePage`. What do you say?**

<details><summary>Answer</summary>

It adds nothing, because Playwright already waits and logs. Suggest an action with meaning, such as `addToCart()`.

</details>

## Fixtures

**19. What does the `booking` fixture do before and after `use`?**

<details><summary>Answer</summary>

Before: creates a booking through the API. After: deletes it.

</details>

**20. Explain what happens from `async ({ loginPage })` until the username is typed.**

<details><summary>Answer</summary>

Playwright creates the context and `page`. The fixture runs `new LoginPage(page)`. `BasePage` saves `this.page`, and the locators are created. `use` hands `loginPage` to the test. `goto()` opens the site, `login()` calls `fill()`, and only then does Playwright find the field.

</details>

## Tabs, contexts and waiting

**21. A link opens in the same tab. Does `uiUtils` still work? What does `switchToNewTab()` do?**

<details><summary>Answer</summary>

`uiUtils` works, because `page` is the same object. `switchToNewTab()` fails with "No new tab was opened".

</details>

**22. Why is `lastTab` a function and not a saved value?**

<details><summary>Answer</summary>

`expect.poll` must look at the list again each time. A saved value would always be the old tab.

</details>

**23. An order goes from `pending` to `done` after a few seconds. How do you wait for it?**

<details><summary>Answer</summary>

`await expect.poll(async () => (await getOrder(id)).status, { timeout: 15_000 }).toBe('done');`

</details>

**24. Is `page2.context() === page.context()` true after `const page2 = await page.context().newPage()`?**

<details><summary>Answer</summary>

Yes. Both tabs are in the same context, so they share cookies.

</details>

**25. In `BasePage`, why is `header` public but `uiUtils` protected?**

<details><summary>Answer</summary>

Tests check the header directly. They get `uiUtils` from the fixture, so only page objects need the inherited one.

</details>

## Hands-on

1. Create `ProductDetailsPage` with an `open(id)` method and test it.
2. Create a `ProductCard` component and use it in `InventoryPage`.
3. Mock a 500 response in `network.spec.ts`.
4. Write a fixture that starts a test with a product already in the cart.
5. Break a locator, then find the cause using only the trace.
