# 6. Page objects

**The idea:** put everything about one web page in one class. Tests then read like instructions, and a change on the website is fixed in one place.

```ts
// Without a page object: every test repeats this
await page.getByPlaceholder('Username').fill('asha');
await page.getByPlaceholder('Password').fill('secret');
await page.getByRole('button', { name: 'Login' }).click();

// With one
await loginPage.login(user);
```

**What is in our project?**

```
BasePage            what every page has: page, header, goto()
 ├─ LoginPage       username, password, login()
 ├─ InventoryPage   products, addToCart(), sortBy()
 ├─ CartPage        checkout()
 └─ CheckoutPage    fillCustomer(), finish()
```

New to classes, `this` or `extends`? Read chapter 2 first.

## Basics

### 🟢 What is the Page Object Model, and why use it?

Each page has a class holding its locators and actions. Tests read like user steps, and a UI change is fixed in one place.

### 🟢 What does `BasePage` do?

It holds only what every page shares: the tab (`page`), the `header` and `goto()`.

### 🟢 Where does `this.page` come from, and what does it do?

It is the browser tab. The fixture calls `new LoginPage(page)`, and the `BasePage` constructor saves it. `constructor(protected readonly page: Page)` receives the value and stores it as `this.page`.

### 🟢 What is `Header.ts` for?

The header appears on several pages, so it is a component object. A page *has a* header (composition); it *is not* a header (inheritance).

### 🟢 What does `protected readonly path = '/'` mean?

`protected`: only this class and its children can use it. `readonly`: it cannot be reassigned. `'/'`: the address that `goto()` opens.

## Locators inside a page object

### 🟡 Why assign locators in the constructor? Can they be class fields?

Locators need `page`, which arrives through the constructor. Class fields also work when the parent sets `page` first, and that is what our pages use now:
```ts
readonly username = this.page.getByPlaceholder('Username');
```
`Header` has no parent, so it assigns its locators in the constructor.

### 🟡 Can locators be global variables?

No. Every test has its own `page`, and none exists when the file loads. Class fields give each object its own locators.

### 🟡 Why no getters and setters?

A setter would let tests replace a locator. A `readonly` field is already safe to read, so a getter adds little. Locators do not go stale, because Playwright finds the element again on every action.

## How the parent and child work together

### 🟡 If `BasePage` is abstract, how can `loginPage.goto()` work?

`abstract` only blocks `new BasePage()`. `new LoginPage(page)` creates one object, and the `BasePage` constructor runs as part of that. JavaScript finds `goto()` by looking in the object, then `LoginPage`, then `BasePage` (the prototype chain).

### 🟡 `path` is in the child. How does the parent get its value?

It does not travel. Parent and child share one object, so `this.path` in the parent's method reads the child's value. This is the Template Method pattern.

### 🟡 If a test never calls `cartPage.goto()`, must `CartPage` still have a `path`?

With `abstract path`, yes: leaving it out is a compile error, even if unused. We made it optional (`path?: string`) because some pages are only reached by clicking.

### 🟡 What if someone calls `goto()` on a page with no path?

It fails at once: `CartPage has no path, so it cannot be opened with goto()`. The trade-off is that we find out at runtime, not at compile time.

### 🔴 Why is using `this.path` in the parent's constructor a mistake?

The parent's constructor runs before the child's fields are set, so it would be `undefined`.

## Design decisions

### 🟡 Can assertions go in page objects?

Yes, for reusable checks such as `inventoryPage.expectLoaded()`. Checks specific to one test stay in the test.

### 🟡 Why does `toHaveURL` need `page` and not `loginPage`?

`toHaveURL` checks a Playwright `Page`. `loginPage` is our own class that holds one. `expect(loginPage.error)` works because `error` is a Playwright `Locator`.

### 🟡 Why no `clickElement()` wrapper?

Playwright already waits before clicking. A wrapper hides its options and adds nothing.

### 🔴 Why can't page objects inherit all of Playwright's methods, as in Selenium?

Selenium page objects hold the driver too; children usually inherit wrappers. In Playwright, `Page` is a type, not a class you can extend, and several page objects must share one tab. So we use composition: the page object has a `page`.

### 🔴 How do you stop people using `page` or `context` in spec files?

An ESLint rule (`eslint.config.mjs`) that also runs in CI. It blocks `page`, `context` and `browser` in specs, and imports from `@playwright/test`. The network and browser-feature specs are exempt because they need the tab.

## Check yourself

Answer aloud, then open the answer.

**1. Why is `username` public but `path` protected?**

<details><summary>Answer</summary>

Tests check elements such as `username`. They never need `path`, because they call `goto()`.

</details>

**2. Why is `header` public but `page` protected?**

<details><summary>Answer</summary>

Tests use the header directly. Hiding `page` keeps raw locators out of tests.

</details>

**3. What happens if you delete `path` from `LoginPage`?**

<details><summary>Answer</summary>

It still compiles, because `path` is optional. `loginPage.goto()` then throws our error.

</details>

**4. If `LoginPage` had its own `goto()`, which one would run?**

<details><summary>Answer</summary>

The one in `LoginPage`: it overrides the parent. It can call the parent's with `super.goto()`.

</details>

**5. How would you open `/inventory-item.html?id=4`, where the id changes?**

<details><summary>Answer</summary>

Add a method with a parameter: `async open(id: number) { await this.page.goto(`/inventory-item.html?id=${id}`); }`

</details>

**6. Would a `ProductCard` component take `page` or a `Locator`?**

<details><summary>Answer</summary>

A `Locator` for that card, so every search stays inside it. There are many cards on one page.

</details>

**7. Do `inventoryPage`, `cartPage` and `checkoutPage` in one test control three tabs?**

<details><summary>Answer</summary>

No, one. They all receive the same `page`.

</details>

**8. Why can the postal code test open the checkout page directly?**

<details><summary>Answer</summary>

It tests form validation, not the journey, so skipping the cart is faster.

</details>

**9. A teammate adds `clickElement(locator)` to `BasePage`. What do you say?**

<details><summary>Answer</summary>

It adds nothing, because Playwright already waits and logs. Suggest an action with meaning, such as `addToCart()`.

</details>

---

[← Locators, checks and waiting](05-locators-and-waiting.md) · [All chapters](README.md) · [Fixtures and hooks →](07-fixtures-and-hooks.md)
