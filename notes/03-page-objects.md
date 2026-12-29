# 3. Page objects

### ➕ What is the Page Object Model, and why use it?
Each page has a class holding its locators and actions. Tests read like user steps, and a UI change is fixed in one place.

## BasePage

### 🙋 What does `BasePage` do?
It holds only what every page shares: the tab (`page`), the `header` and `goto()`.

### 🙋 Where does `this.page` come from, and what does it do?
It is the browser tab. The fixture calls `new LoginPage(page)`, and the `BasePage` constructor saves it. `constructor(protected readonly page: Page)` receives the value and stores it as `this.page`.

### 🙋 If `BasePage` is abstract, how can `loginPage.goto()` work?
`abstract` only blocks `new BasePage()`. `new LoginPage(page)` creates one object, and the `BasePage` constructor runs as part of that. JavaScript finds `goto()` by looking in the object, then `LoginPage`, then `BasePage` (the prototype chain).

### 🙋 `path` is in the child. How does the parent get its value?
It does not travel. Parent and child share one object, so `this.path` in the parent's method reads the child's value. This is the Template Method pattern.

### 🙋 What does `protected readonly path = '/'` mean?
`protected`: only this class and its children can use it. `readonly`: it cannot be reassigned. `'/'`: the address that `goto()` opens.

### 🙋 If a test never calls `cartPage.goto()`, must `CartPage` still have a `path`?
With `abstract path`, yes: leaving it out is a compile error, even if unused. We made it optional (`path?: string`) because some pages are only reached by clicking.

### 🙋 What if someone calls `goto()` on a page with no path?
It fails at once: `CartPage has no path, so it cannot be opened with goto()`. The trade-off is that we find out at runtime, not at compile time.

### ➕ Why is using `this.path` in the parent's constructor a mistake?
The parent's constructor runs before the child's fields are set, so it would be `undefined`.

## Locators

### 🙋 Why no getters and setters?
A setter would let tests replace a locator. A `readonly` field is already safe to read, so a getter adds little. Locators do not go stale, because Playwright finds the element again on every action.

### 🙋 Why assign locators in the constructor? Can they be class fields?
Locators need `page`, which arrives through the constructor. Class fields also work when the parent sets `page` first, and that is what our pages use now:
```ts
readonly username = this.page.getByPlaceholder('Username');
```
`Header` has no parent, so it assigns its locators in the constructor.

### 🙋 Can locators be global variables?
No. Every test has its own `page`, and none exists when the file loads. Class fields give each object its own locators.

### 🙋 What is `this`?
"This object". In `loginPage.login()`, `this` is `loginPage`. Without `this.`, TypeScript looks for an ordinary variable.

### ➕ Which locators do you prefer?
What users see first: `getByRole`, then `getByLabel` or `getByPlaceholder`, then `getByText`. Use `getByTestId` when nothing visible is reliable. Avoid long CSS and XPath.

### ➕ What is a strict mode violation?
An action or single-element check matched more than one element. Make the locator more specific, for example by adding the button's name. Avoid `.first()` as a quick fix.

## Design

### 🙋 Why can't page objects inherit all of Playwright's methods, as in Selenium?
Selenium page objects hold the driver too; children usually inherit wrappers. In Playwright, `Page` is a type, not a class you can extend, and several page objects must share one tab. So we use composition: the page object has a `page`.

### 🙋 What is `Header.ts` for?
The header appears on several pages, so it is a component object. A page *has a* header (composition); it *is not* a header (inheritance).

### ➕ Why no `clickElement()` wrapper?
Playwright already waits before clicking. A wrapper hides its options and adds nothing.
