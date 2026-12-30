# 13. Interview questions by topic

**The idea:** each answer explains the topic simply, shows the code, warns you about the common mistake, and ends with a sentence to say in the interview. Try to answer aloud before you open it.

## Basics

### 🟢 What is Playwright, and how is it different from Selenium?
**Playwright is a browser testing tool from Microsoft that comes with everything: browser control, a test runner, waiting, reports and network mocking.**

Think of buying a car. Playwright is a complete car. Selenium is a very good engine, and you choose and fit the other parts yourself.

| | Playwright | Selenium |
|---|---|---|
| Waiting | Built in | You add waits |
| Test runner and report | Included | You add TestNG, JUnit, Allure and so on |
| How it talks to the browser | One open, two-way connection | One HTTP request for each command, through a driver |
| Network mocking, traces | Built in | Needs extra tools or setup |
| Languages and browsers | Fewer | More |

**Common mistake:** saying "Playwright is better at everything". Selenium still wins for real Safari, more languages and large existing test suites.

> **Say in the interview:** "Playwright gives me waiting, parallel running, mocking and traces in one tool, so I write less setup code. I would still choose Selenium when a team needs a language or browser that Playwright does not support."

### 🟢 Which languages does Playwright support?
**TypeScript, JavaScript, Python, Java and .NET (C#).**

The browser commands are almost the same in all of them. The **test runner** is the difference:

| Language | Runner |
|---|---|
| TypeScript, JavaScript | Playwright Test: fixtures, projects, UI Mode, HTML report |
| Python | Usually pytest, with Playwright's plugin |
| Java | JUnit or TestNG |
| .NET | MSTest, NUnit or xUnit |

**Common mistake:** thinking Java users get everything you see in the TypeScript documentation. `test.extend` and projects are part of the TypeScript and JavaScript runner.

> **Say in the interview:** "It supports five languages. I chose TypeScript because Playwright Test, with fixtures, projects and UI Mode, is made for it."

### 🟡 How does Playwright handle browser drivers compared to Selenium?
**Playwright has no separate driver. It starts the browser and talks to it directly.**

Think of a translator. With Selenium, you speak to a translator (ChromeDriver), who speaks to the browser. Playwright speaks to the browser itself.

```
Selenium:     test → driver → browser
Playwright:   test → browser
```

Each Playwright version works with exact browser versions. This command downloads them:

```bash
npx playwright install
```

**Common mistake:** updating the Playwright package and forgetting this command. You then see "Executable doesn't exist".

**Be fair to Selenium:** since version 4.6, Selenium Manager downloads the right driver for you.

> **Say in the interview:** "There is no driver to manage. Playwright downloads browsers that match its version and connects to them directly, so I do not get driver and browser version problems."

### 🔴 How does Playwright talk to Chromium, Firefox and WebKit?
**Playwright starts the browser itself and keeps one two-way connection open to it. There is no driver program in between.**

Think of a phone call. Classic Selenium sends a letter for each command and waits for the reply. Playwright stays on the call, so the browser can also speak first: "a new tab opened", "a request was sent".

```
Your test       await loginButton.click()
   ↓
Playwright      turns it into browser commands
   ↓ ↑          one open connection
Browser         does it, and sends events back
```

Each browser speaks its own language (protocol), and Playwright translates your `click()` for each one:

| Browser | Protocol | Which browser is it? |
|---|---|---|
| Chromium | CDP, the Chrome DevTools Protocol | Standard build. Installed Chrome and Edge also work |
| Firefox | Playwright's own, called Juggler | Patched by the Playwright team |
| WebKit | WebKit's inspector protocol, extended | Patched by the Playwright team |

The patches are why it cannot use your normal Firefox or Safari.

**What happens in one click:**

1. A small script inside the page finds the button.
2. It checks that the button is visible, still and enabled.
3. Playwright scrolls to it if needed, and checks that nothing covers it.
4. It tells the browser to move the mouse there, press and release.
5. The browser treats it like a real user's click, not a JavaScript `element.click()`.

**Common mistake:** saying "Playwright always uses WebSocket". On the same machine it normally uses a **pipe**, a direct link between two programs. WebSocket is for remote browsers, such as `chromium.connect()`.

> **Say in the interview:** "Playwright launches the browser and keeps one two-way connection open, without a driver. It uses CDP for Chromium, and its own patched builds for Firefox and WebKit, so one API works on all three. Because the browser sends events back, network mocking and new tabs are easy to handle."

### 🟢 What browsers does Playwright support out of the box?
**Three browser engines: Chromium, Firefox and WebKit.**

| Engine | Which real browsers use it |
|---|---|
| Chromium | Chrome, Edge, Opera |
| Firefox | Firefox |
| WebKit | Safari |

To use the Chrome or Edge installed on your computer, set a channel:

```ts
export default defineConfig({
  projects: [{ name: 'edge', use: { ...devices['Desktop Edge'], channel: 'msedge' } }],
});
```

It can also **imitate** phones, such as `devices['Pixel 7']`: screen size, touch and browser name. It is not a real phone.

**Common mistake:** saying "it tests Safari". WebKit is Safari's engine, not the Safari app. It finds most Safari problems, but not all.

> **Say in the interview:** "Chromium, Firefox and WebKit, plus installed Chrome and Edge. For very important flows I would also check on real Safari and a real phone."

### 🟢 Can Playwright run tests in parallel? How?
**Yes. It starts several workers, and each worker runs one test at a time.**

Think of a supermarket. Workers are the cashiers. More cashiers serve more customers at the same time. Shards are more supermarkets.

| Setting | What it does |
|---|---|
| Default | Different **files** run at the same time |
| `fullyParallel: true` | Tests **inside one file** also run at the same time |
| `--workers=4` | Four at once on this machine |
| `--shard=1/2` | This machine runs the first half of the tests |

A worker is a separate **process** with its own browser. Every test gets a new context, so cookies are never mixed.

**Common mistake:** letting tests share data on the server. If two tests edit the same user, they fail only when they run together. Give each test its own data.

> **Say in the interview:** "It uses worker processes, not threads. Files run in parallel by default, `fullyParallel` does the same for tests in one file, and shards split the tests across machines. The important part is that each test has its own data."

## Locators and elements

### 🟢 What are locators, and why are they better than traditional selectors?
**A locator is a description of how to find an element. It is not the element itself.**

Think of an address and a photo. A photo of a house becomes old when the house is rebuilt. An address still takes you to the right place. A locator is the address.

```ts
const login = page.getByRole('button', { name: 'Login' });   // nothing is searched yet
await login.click();                                         // it searches now
```

| Selenium's `WebElement` | Playwright's locator |
|---|---|
| Found once and kept | Found again for every action |
| Can fail with "stale element" | Does not go stale |
| You add a wait | Waits by itself |
| Takes the first match | Fails if there are several matches |

**Which one to choose:** `getByRole`, then `getByLabel` or `getByText`, then `getByTestId`. CSS and XPath come last, because they break when the design changes.

> **Say in the interview:** "A locator is a recipe for finding an element, so Playwright finds it fresh each time and waits for it. I prefer role locators because they match what the user sees."

### 🟡 What is the difference between `page.locator()` and `page.$()`?
**`locator()` waits and searches again. `$()` looks once, right now.**

```ts
const old = await page.$('#message');        // null if it is not there yet
const good = page.locator('#message');       // no search yet
await expect(good).toHaveText('Saved');      // waits until it is true
```

| | `page.locator()` | `page.$()` |
|---|---|---|
| Needs `await` to create | No | Yes |
| Waits for the element | Yes, when you use it | No |
| If the page redraws | Finds the new element | Still points to the old one |
| Several matches | Fails for a click | Takes the first one |

**Common mistake:** `$()` works on your fast laptop and fails on slow CI, because the element was not there at that moment.

> **Say in the interview:** "`$()` returns an element handle from one moment, so it can be null or stale. `locator()` waits and finds the element again. `$()` is discouraged, so I always use locators."

### 🟡 How do you handle dynamic elements?
**Do not use the part that changes. Find something that stays the same, then narrow it down.**

Think of finding a friend in a crowd. Their seat number changes, but their name does not.

Imagine the button's ID is `btn-8f3a` today and `btn-91cc` tomorrow:

```ts
await page
  .getByRole('listitem')                    // all products
  .filter({ hasText: 'Backpack' })          // only the Backpack
  .getByRole('button', { name: 'Add' })     // the button inside it
  .click();
```

| Problem | Solution |
|---|---|
| The whole ID changes | Use the role, label or text |
| Part of the ID stays | `page.locator('[id^="user-"]')` (starts with) |
| The text changes a little | `getByText(/\d+ items/)` |
| Nothing is stable | Ask the developer for a `data-testid` |

**Common mistake:** using `.nth(3)`. It clicks the wrong product when the order changes.

> **Say in the interview:** "I find the stable parent first, such as the product card with that name, then the button inside it. If nothing is stable, I ask developers to add a test ID."

### 🟢 How do you hover, right-click, and drag and drop?
**Each one is a single method on the locator, and each one waits for the element first.** In Selenium you need the `Actions` class.

```ts
await page.getByText('Account').hover();
await page.getByText('Report.pdf').click({ button: 'right' });
await page.getByText('Task 1').dblclick();
await page.getByText('Task 1').dragTo(page.getByText('Done'));
```

Some drag and drop libraries need small mouse movements. Then do it by hand:

```ts
await page.getByText('Task 1').hover();
await page.mouse.down();
await page.getByText('Done').hover();
await page.getByText('Done').hover();      // the second move helps some libraries
await page.mouse.up();
```

**Common mistake:** a menu that opens on hover closes when the mouse moves away. Hover, then click the menu item straight away.

> **Say in the interview:** "I use `hover()`, `click({ button: 'right' })` and `dragTo()`. If `dragTo` does not work with a special library, I use the mouse step by step."

### 🟢 How do you work with dropdowns?
**First look at the HTML. A real `<select>` and a custom dropdown need different code.**

A real `<select>`:

```ts
const sort = page.getByLabel('Sort');
await sort.selectOption('lohi');                      // by value
await sort.selectOption({ label: 'Low to high' });    // by the text you see
await expect(sort).toHaveValue('lohi');
```

A custom dropdown is made of `div` or `li` elements. Do what a user does, open it and click:

```ts
await page.getByRole('combobox', { name: 'Country' }).click();
await page.getByRole('option', { name: 'India' }).click();
```

**Common mistake:** using `selectOption()` on a custom dropdown. It fails with "Element is not a `<select>` element".

> **Say in the interview:** "I check the HTML first. For a real select I use `selectOption`. For a custom one I click to open it, then click the option by its role."

## Frames, windows and shadow DOM

### 🟢 How do you handle iframes?
**An iframe is a web page inside another web page. Tell Playwright which frame to look in, then use locators as usual.**

Think of a TV in a room. To describe something in the film, you first say "on the TV".

```ts
const payment = page.frameLocator('#payment');
await payment.getByLabel('Card number').fill('4242 4242 4242 4242');
await page.getByRole('button', { name: 'Pay' }).click();   // the main page, no switching back
```

| Selenium | Playwright |
|---|---|
| `switchTo().frame()` | `page.frameLocator()` |
| Must return with `defaultContent()` | Nothing to return from |

**Common mistake:** the locator is correct, but the test says "element not found". Check whether the element is inside an `<iframe>`. Payment forms often are.

> **Say in the interview:** "I use `frameLocator` and continue with normal locators. There is no switching in and out, so I cannot forget to switch back as in Selenium."

### 🟡 How do you work with nested frames?
**Go in one frame at a time, from the outside to the inside.**

Think of a box inside a box. You open the big one first.

```ts
await page
  .frameLocator('#outer')
  .frameLocator('#inner')
  .getByLabel('Code')
  .fill('123');
```

If you use it often, keep it in the page object:

```ts
class PaymentPage {
  private readonly bank;
  constructor(page: Page) {
    this.bank = page.frameLocator('#outer').frameLocator('#inner');
  }
  enterCode = (code: string) => this.bank.getByLabel('Code').fill(code);
}
```

**Common mistake:** going straight to `#inner` from `page`. Playwright does not search inside frames unless you tell it to.

> **Say in the interview:** "I chain `frameLocator` calls from the outer frame to the inner one, and I keep that chain in the page object."

### 🟢 How do you handle new tabs or windows?
**A new tab is just another `page` object. Start waiting for it before the click that opens it.**

Think of catching a ball. Put your hands up before it is thrown.

```ts
const popupPromise = page.waitForEvent('popup');            // 1. hands up, no await
await page.getByRole('link', { name: 'Help' }).click();     // 2. throw
const popup = await popupPromise;                           // 3. catch

await expect(popup).toHaveURL(/help/);
await popup.close();
await page.bringToFront();                                  // only if you need to see it
```

`page` is still the first tab, and `popup` is the new one. You can use both at any time.

**Common mistake:** writing `await` on line 1. The test then waits for a tab that nothing has opened yet, and times out.

In this project, `uiUtils.switchToNewTab()` works another way: you click first, and the method then checks the list of tabs until the new one is there.

> **Say in the interview:** "I start `waitForEvent('popup')` before the click and await it after. It gives me a second page object, so I do not need window handles."

### 🟢 How do you handle popups and dialogs?
**It depends on the kind. A browser dialog needs an event handler. A popup made with HTML needs only normal locators.**

| Kind | How to recognise it | What to do |
|---|---|---|
| Browser dialog: `alert`, `confirm`, `prompt` | Grey box from the browser. You cannot inspect it | `page.once('dialog', ...)` |
| HTML popup, such as a cookie banner | You can inspect it | Click it as usual |

```ts
page.once('dialog', async (dialog) => {
  expect(dialog.message()).toContain('Are you sure');
  await dialog.accept();                       // or dismiss(), or accept('text') for a prompt
});
await page.getByRole('button', { name: 'Delete' }).click();
```

**Common mistakes:**
- Adding the handler **after** the click. The dialog has already appeared by then.
- Adding a handler that does not accept or dismiss. The page stays frozen.

With no handler at all, Playwright dismisses dialogs for you, so "Delete" would be cancelled.

> **Say in the interview:** "For browser dialogs I add a `dialog` handler before the click and accept or dismiss it. Popups made with HTML are normal elements."

### 🔴 How do you interact with elements inside a shadow DOM?
**Write normal locators. Playwright looks inside open shadow roots by itself.**

Shadow DOM is a private part of a page. Developers use it so that a component's HTML and styles do not mix with the rest. Think of a room with a glass door: Playwright can see through it.

```ts
await page.getByRole('button', { name: 'Inside' }).click();       // nothing special
await page.locator('my-card').getByText('Details').click();       // inside one component
```

| | Works? |
|---|---|
| `getByRole`, `getByText`, CSS | ✅ |
| XPath | ❌ It does not go into shadow roots |
| **Closed** shadow roots | ❌ Not supported. This is rare |

**Common mistake:** copying an XPath from DevTools and wondering why it finds nothing.

> **Say in the interview:** "Playwright's locators go through open shadow roots automatically. In Selenium I had to get the shadow root first. The limits are XPath and closed roots."

## Assertions

### 🟢 How do you check the title and URL of a page?
**Use `toHaveTitle` and `toHaveURL` on `expect(page)`. Both keep checking until they pass or time runs out.**

```ts
await expect(page).toHaveTitle('Swag Labs');        // exact text
await expect(page).toHaveTitle(/Swag/);             // contains
await expect(page).toHaveURL('/inventory.html');    // joined to baseURL
await expect(page).toHaveURL(/inventory/);          // contains
```

**Common mistake:**

```ts
expect(page.url()).toContain('inventory');          // ❌ looks once, maybe before the page changes
await expect(page).toHaveURL(/inventory/);          // ✅ waits for it
```

**Go one step further:** a correct URL does not prove that the page works. Also check something the user sees, such as the heading.

> **Say in the interview:** "I use `toHaveURL` and `toHaveTitle` because they retry. I do not compare `page.url()` directly, since it is read only once and makes the test flaky."

### 🟡 What is the difference between soft and hard assertions?
**A hard assertion stops the test when it fails. A soft assertion writes down the failure and continues.**

Think of a doctor. A hard check is "no heartbeat, stop everything". A soft check is a health report: note every problem, then show the full list.

```ts
await expect(page).toHaveURL(/inventory/);                 // hard: no point continuing if wrong
await expect.soft(page.getByTestId('title')).toHaveText('Backpack');
await expect.soft(page.getByTestId('price')).toHaveText('$29.99');
await page.getByRole('button', { name: 'Add' }).click();   // still runs
```

A test with a soft failure is still **red** at the end. You just see all the failures together.

To stop at a certain point if anything has failed:

```ts
expect(test.info().errors).toHaveLength(0);
```

**Common mistake:** making everything soft. If login failed, the next ten errors mean nothing.

> **Say in the interview:** "Hard stops, soft continues, but the test fails in both cases. I use soft assertions for several independent checks on one page, such as product details."

### 🟢 How do you wait for an element to be visible before using it?
**Usually you do nothing. `click()` and `fill()` already wait for it.**

```ts
// ❌ not needed
await page.getByLabel('Email').waitFor();
await page.getByLabel('Email').fill('asha@example.com');

// ✅ enough
await page.getByLabel('Email').fill('asha@example.com');
```

When being visible **is what you want to test**, use an assertion:

```ts
await expect(page.getByText('Order placed')).toBeVisible();
```

**Common mistake:**

```ts
if (await page.getByText('Offer').isVisible()) { /* ... */ }   // looks once, does not wait
```

`isVisible()` answers for this moment. If the offer appears a second later, the test has already moved on.

> **Say in the interview:** "Actions wait by themselves, so I do not add waits before them. When I need to prove that something is visible, I use `toBeVisible`, which retries."

### 🟡 How do you check that an element does not exist?
**Use `toHaveCount(0)` if it must not be in the page. Use `toBeHidden()` if the user must not see it.**

```ts
await expect(page.getByText('Error')).toHaveCount(0);
await expect(page.getByText('Error')).toBeHidden();
```

| The element is | `toHaveCount(0)` | `toBeHidden()` |
|---|---|---|
| Not in the page | ✅ passes | ✅ passes |
| In the page, but hidden | ❌ fails | ✅ passes |
| Visible | ❌ fails | ❌ fails |

**Common mistake:** checking too early. Before the page loads, nothing exists, so the check passes and proves nothing. First wait for something that **should** be there:

```ts
await expect(page.getByRole('heading', { name: 'Products' })).toBeVisible();   // page is ready
await expect(page.getByText('Error')).toHaveCount(0);                          // now it means something
```

> **Say in the interview:** "`toHaveCount(0)` means it is not in the DOM, and `toBeHidden` also accepts hidden elements. I first check that the page has loaded, so that the test cannot pass too early."

### 🟡 How do you check an API response inside a UI test?
**Listen for the response, do the action, then check what came back.** It is the same pattern as a new tab: start waiting before the click.

```ts
const responsePromise = page.waitForResponse(
  (r) => r.url().includes('/api/cart') && r.request().method() === 'POST',
);
await page.getByRole('button', { name: 'Add to cart' }).click();
const response = await responsePromise;

expect(response.status()).toBe(200);
expect(await response.json()).toMatchObject({ items: 1 });
await expect(page.getByTestId('cart-count')).toHaveText('1');   // the user sees it too
```

**Why check both?** If the API is right and the screen is wrong, the bug is in the frontend. If the API is wrong, it is in the backend.

**Common mistake:** a URL that also matches another request, such as a `GET` to the same address. Check the method too.

> **Say in the interview:** "I start `waitForResponse` before the click, then check the status and body, and also what the user sees. That tells me quickly whether a bug is in the frontend or the backend."

## Waiting and timeouts

### 🟢 How does auto-waiting work?
**Before an action, Playwright checks that the element is ready. If not, it tries again until it is, or until time runs out.**

Think of a lift. You do not count to 10 and walk in. You wait until the door is open, then go in straight away.

```
find → check → not ready? → find again → check → ready → click
```

It finds the element again on each try, so it still works if the page redraws.

| Check | Meaning |
|---|---|
| Visible | It has a size and is not hidden |
| Stable | It is not moving: same position for two animation frames |
| Enabled | It is not `disabled` |
| Not covered | No loader or popup would take the click |

**Different actions need different checks:**

| Action | Visible | Stable | Enabled | Not covered | Editable |
|---|---|---|---|---|---|
| `click()`, `check()` | ✅ | ✅ | ✅ | ✅ | |
| `hover()` | ✅ | ✅ | | ✅ | |
| `fill()` | ✅ | | ✅ | | ✅ |

**Assertions wait too.** An action waits for the element to be ready. `await expect(...)` repeats the check until the result is correct.

**What does not wait:** `isVisible()`, `count()` and `all()` answer for this moment only.

```ts
expect(await page.getByText('Saved').isVisible()).toBe(true);    // ❌ looks once
await expect(page.getByText('Saved')).toBeVisible();             // ✅ keeps trying
```

**What it cannot know:** whether your application has loaded its data. So wait for something that the user would see:

```ts
await expect(page.getByText('6 items')).toBeVisible();
await page.getByRole('button', { name: 'Checkout' }).click();
```

**Common mistake:** adding `force: true` when a click fails. It skips checks and can hide a real bug, such as a popup covering the button.

> **Say in the interview:** "Before a click, Playwright checks that the element is visible, stable, enabled and not covered, and it retries until that is true. Assertions with `expect` also retry, but `isVisible()` and `count()` do not. It does not know when my data is loaded, so I check for something visible first."

### 🔴 What is the difference between `waitForSelector` and `locator.waitFor`?
**Both wait for an element. `waitForSelector` is the old way, and `locator.waitFor` is the new one.**

```ts
await page.waitForSelector('.spinner', { state: 'hidden' });     // old, discouraged
await page.locator('.spinner').waitFor({ state: 'hidden' });     // new
await expect(page.locator('.spinner')).toBeHidden();             // best in most tests
```

| | `waitForSelector` | `locator.waitFor` |
|---|---|---|
| Takes | A selector string | Any locator, such as `getByRole` |
| Returns | An element handle, which can go stale | Nothing |
| Several matches | Uses the first | Fails, so you notice |

The states are `visible` (default), `hidden`, `attached` (in the page) and `detached` (removed).

**When is `waitFor` better than `expect`?** In a helper or page object, when you need to wait but are not testing anything.

> **Say in the interview:** "`waitForSelector` returns an element handle and is discouraged. I use `locator.waitFor` inside helpers, and `expect` in tests because its error message is clearer."

### 🟡 How do you handle slow-loading elements?
**Give more time only to the slow step. Do not slow down every test.**

```ts
await page.getByRole('button', { name: 'Create report' }).click();
await expect(page.getByText('Report ready')).toBeVisible({ timeout: 30_000 });
```

That is a **maximum**. If the report is ready in 2 seconds, the test continues after 2 seconds.

| Choice | When |
|---|---|
| `{ timeout: 30_000 }` on one check | One slow step |
| `test.slow()` | The whole test is slow. It gets three times the time |
| Mock the API | The slow part is not what you are testing |

**Common mistake:** `waitForTimeout(10_000)`. It always takes 10 seconds, and still fails on the day it needs 11.

**Remember:** the test also has its own limit, 30 seconds by default. For a longer wait, increase that too.

> **Say in the interview:** "I increase the timeout for that one check, because it continues as soon as it is ready. I never use a fixed wait. I also ask why it is slow, since it may be a performance bug."

### 🟡 How do you wait for navigation after a click?
**Click, then check that you have arrived.**

```ts
await page.getByRole('button', { name: 'Login' }).click();
await expect(page).toHaveURL(/inventory/);
await expect(page.getByText('Products')).toBeVisible();
```

| Way | Use it |
|---|---|
| `expect(page).toHaveURL()` | In tests |
| `page.waitForURL()` | In helpers. It also waits for the page to load |
| `page.waitForNavigation()` | Do not. It is deprecated |
| `waitForLoadState('networkidle')` | Avoid. Some sites never stop sending requests |

**Why check something visible too?** In a single-page app, the URL can change before the new content appears.

**Common mistake:** adding a wait after `page.goto()`. It already waits for the page's `load` event.

> **Say in the interview:** "After the click I use `toHaveURL`, then check something visible on the new page. I avoid `networkidle`, because analytics or chat requests can keep it waiting."

### 🟡 What are the timeouts, and how do you change them?
**A timeout is the longest time Playwright will wait. There are several, one inside another.**

Think of an exam. The whole exam has a limit (the test), and each question can have its own limit (an action or assertion). When the exam ends, everything stops.

| Timeout | Default | In the config | For one case |
|---|---|---|---|
| Whole test | 30 seconds | `timeout` | `test.setTimeout(60_000)` |
| Assertion | 5 seconds | `expect: { timeout }` | `toBeVisible({ timeout: 10_000 })` |
| Action | No limit of its own | `use: { actionTimeout }` | `click({ timeout: 5_000 })` |
| Navigation | No limit of its own | `use: { navigationTimeout }` | `goto(url, { timeout: 10_000 })` |

"No limit of its own" means that the test timeout stops it.

```ts
export default defineConfig({
  timeout: 60_000,
  expect: { timeout: 7_000 },
  use: { actionTimeout: 10_000 },
});
```

**Common mistake:** giving an assertion 60 seconds while the test has only 30. The test ends first.

**Test time includes** `beforeEach` and the setup of test fixtures.

> **Say in the interview:** "The main ones are 30 seconds for a test and 5 for an assertion. I set sensible defaults in the config and change only the special cases. If I need long timeouts everywhere, something else is wrong."

## Test runner

### 🟡 How is Playwright Test different from Jest or Mocha?
**Playwright Test is made for browser tests. Jest and Mocha are general runners, mostly used for unit tests.**

| | Playwright Test | Jest or Mocha |
|---|---|---|
| Opens a clean browser page for each test | ✅ | You write it |
| Same tests on many browsers | ✅ Projects | You write it |
| Assertions that wait | ✅ | ❌ |
| Trace, video, screenshots | ✅ | ❌ |
| Setup | Fixtures and hooks | Hooks |
| Best for | UI and API tests | Unit tests of functions |

```ts
test('shows products', async ({ page }) => {      // page is ready and clean
  await page.goto('/inventory.html');
  await expect(page.getByText('Products')).toBeVisible();   // waits
});
```

**Common mistake:** importing `expect` from Jest. It looks the same, but it does not wait.

> **Say in the interview:** "Jest is great for unit tests. Playwright Test gives me a clean page for each test, several browsers, assertions that retry, and traces, without writing them myself."

### 🟢 How do you organise tests into suites?
**Use folders for big areas, `describe` for groups in a file, tags for groups across files, and projects for different ways of running.**

Think of a library. Folders are the rooms, files are the shelves, `describe` is a section, and tags are coloured stickers you can put on any book.

```ts
test.describe('Login', { tag: '@smoke' }, () => {
  test.beforeEach(async ({ page }) => { await page.goto('/'); });

  test('valid user', async ({ page }) => { /* ... */ });
  test('locked user', async ({ page }) => { /* ... */ });
});
```

```bash
npx playwright test tests/ui            # a folder
npx playwright test --grep @smoke       # a tag
npx playwright test --project=api       # a project
```

**Compared with TestNG:** there is no `testng.xml`. Tags and projects do that job.

**Common mistake:** tests that depend on each other, such as "create" and then "delete". They break in parallel. Each test should work alone.

> **Say in the interview:** "I use folders by area, `describe` inside a file, tags such as `@smoke` for quick runs, and projects for browsers and API tests."

### 🟢 How do you run only the failed tests?
**Playwright remembers what failed in the last run.**

```bash
npx playwright test                  # 3 of 100 fail
npx playwright test --last-failed    # runs only those 3
```

It reads a small file, `test-results/.last-run.json`.

| | `retries` | `--last-failed` |
|---|---|---|
| When | In the same run, automatically | In a new run, when you ask |
| Use it for | Surviving a rare problem on CI | Checking your fix |

**Common mistake:** expecting it to work on a new CI machine. The file is not there, unless you save it from the previous run.

**Also useful:** `--repeat-each=20` runs a test 20 times, to prove that a flaky test is fixed.

> **Say in the interview:** "`--last-failed`. I use it after a fix. It is different from retries, which run automatically in the same run and mark the test as flaky if it then passes."

### 🟢 How do you tag and filter tests?
**Put a tag on the test, then choose it with `--grep`.** It is like `@smoke` in Cucumber.

```ts
test('user can pay', { tag: ['@smoke', '@payment'] }, async ({ page }) => { /* ... */ });
```

| Command | What runs |
|---|---|
| `--grep @smoke` | Tests with `@smoke` |
| `--grep-invert @slow` | Everything except `@slow` |
| `--grep "@smoke\|@payment"` | Either one |
| `--grep "(?=.*@smoke)(?=.*@payment)"` | Both |

`--grep` also searches test titles, so `-g "can pay"` works too.

**Common mistake:** forgetting `@` at the start. Playwright gives an error, because every tag must begin with it.

**A useful plan:** run `@smoke` on every pull request, and everything at night.

> **Say in the interview:** "I add tags in the test details and filter with `--grep` or `--grep-invert`. I run smoke tests on each pull request and the full set every night."

### 🟢 How do you create HTML reports?
**The HTML report is built in. Turn it on in the config, then open it.**

```ts
export default defineConfig({
  reporter: [['list'], ['html', { open: 'never' }]],
  use: { trace: 'retain-on-failure', screenshot: 'only-on-failure' },
});
```

```bash
npx playwright show-report
```

The report shows each step, the error, the screenshot and the **trace**, where you can go through the test like a recording.

| Reporter | For |
|---|---|
| `list` | The terminal |
| `html` | People |
| `junit` | Jenkins and other tools |
| `blob` | Joining shards into one report |

**Common mistake:** opening the `index.html` file directly. The trace may not open that way. Use `show-report`.

> **Say in the interview:** "I use the built-in HTML report with traces and screenshots on failure. With shards, each machine creates a blob report, and `merge-reports` joins them into one."

## API testing

### 🟢 How do you send GET and POST requests?
**Use the `request` fixture. It sends HTTP requests without opening a browser.** If you know RestAssured, it does the same job.

```ts
test('create and read a booking', async ({ request }) => {
  const created = await request.post('/booking', {
    data: { firstname: 'Asha', totalprice: 100 },      // sent as JSON
    headers: { Accept: 'application/json' },
  });
  await expect(created).toBeOK();
  const { bookingid } = await created.json();

  const found = await request.get(`/booking/${bookingid}`);
  expect(await found.json()).toMatchObject({ firstname: 'Asha' });
});
```

| You want to send | Use |
|---|---|
| JSON | `data: {}` |
| A form | `form: {}` |
| A file | `multipart: {}` |
| `?page=2` | `params: { page: 2 }` |

`/booking` is joined to the `baseURL` in the config.

**Common mistake:** expecting an error for a 404 or 500. Playwright does not throw. You must check the status.

> **Say in the interview:** "I use the `request` fixture with `get`, `post`, `put` and `delete`. It is fast because no browser is needed. I also use it to create test data for UI tests."

### 🟢 How do you check response codes and bodies?
**Check three things: the status, the important values, and the shape of the data.**

```ts
const response = await request.get('/booking/1');

expect(response.status()).toBe(200);                              // 1. status
const body = await response.json();
expect(body).toMatchObject({ firstname: 'Asha' });                // 2. values
expect(body).toEqual(expect.objectContaining({                    // 3. shape
  totalprice: expect.any(Number),
  depositpaid: expect.any(Boolean),
}));
```

| Matcher | Meaning |
|---|---|
| `toBeOK()` | Any 2xx status |
| `toBe(200)` | Exactly 200 |
| `toMatchObject()` | These fields must match. Extra fields are allowed |
| `toEqual()` | Everything must match |

**Common mistake:** checking only for 200. The API can return 200 with a wrong or empty body.

**Test the bad cases too:** a wrong token should give 401 or 403, and missing data should give 400.

> **Say in the interview:** "I check the exact status, the key fields with `toMatchObject`, and the types. I also test negative cases, because those are where many API bugs are."

### 🔴 Can API and UI tests share a login?
**Yes. Log in through the API, save the cookies, and give them to the browser.** It is faster than typing in the login page.

Think of a hotel key card. You collect it at the desk once, and it opens the lift, the gym and your room.

```ts
setup('log in through the API', async ({ request }) => {
  await request.post('/api/login', { data: { username, password } });
  await request.storageState({ path: '.auth/user.json' });      // save the cookies
});

test.use({ storageState: '.auth/user.json' });                  // the browser starts logged in
```

| Your app keeps the login in | What to do |
|---|---|
| A cookie | The code above |
| Local storage | Put the token there with `context.addInitScript()` |
| A token in a header | Set `extraHTTPHeaders: { Authorization: ... }` |

It also works the other way. `page.request` uses the same cookies as the page, so a logged-in page can call the API.

**Common mistake:** using this in every test, including the login test. Keep at least one test that uses the real login page.

> **Say in the interview:** "Yes. I log in with the request context, save `storageState` and load it in the browser. `page.request` also shares the page's cookies. I still keep one real login test for the UI."

### 🟡 How do you mock an API response?
**Mocking means that you send a fake answer, so the request never reaches the server.**

Think of a film set. The building is only a front wall, but the actor plays the scene in the same way.

```ts
await page.route('**/api/fruits', async (route) => {
  await route.fulfill({ json: [{ id: 1, name: 'Mango' }] });
});
await page.goto('/');                                     // after the route
await expect(page.getByText('Mango')).toBeVisible();
```

It is very useful for cases that are hard to create:

```ts
await page.route('**/api/fruits', (route) => route.fulfill({ status: 500 }));   // server error
await page.route('**/api/fruits', (route) => route.fulfill({ json: [] }));      // empty list
await page.route('**/api/fruits', (route) => route.abort());                    // no network
```

**Common mistake:** adding the route after `goto()`. The real request has already gone.

**Be careful:** if the real API changes, a mocked test still passes. Keep some tests that use the real API.

> **Say in the interview:** "I use `page.route` with `route.fulfill` before the page loads. I mock errors and empty data, which are hard to create, and I keep some end-to-end tests with the real API."

### 🟡 How do you intercept network requests?
**Interception means stopping a request on its way and deciding what happens to it. Mocking is one of the choices.**

Think of a security desk. Every parcel stops there. It can pass, be changed, be sent back or be replaced.

| Method | What happens |
|---|---|
| `route.continue()` | It goes to the server. You can change it first |
| `route.fulfill()` | You answer. The server never sees it |
| `route.abort()` | It is blocked |
| `route.fetch()` | You get the real answer, change it, then send it on |

```ts
// Block images to make tests faster
await page.route('**/*.{png,jpg}', (route) => route.abort());

// Take the real answer and change one part
await page.route('**/api/user', async (route) => {
  const response = await route.fetch();
  const user = await response.json();
  await route.fulfill({ response, json: { ...user, isPremium: true } });
});
```

**Only want to look?** Use `page.on('request')` or `waitForResponse()`. They do not stop anything.

**Common mistake:** a handler that does nothing for some requests. Those requests wait for ever. Always call one of the methods.

> **Say in the interview:** "`page.route` catches the request, and then I can continue, fulfil, abort, or fetch and change it. For all tabs I use `context.route`."

## Login and sessions

### 🟡 How do you handle basic authentication?
**Basic authentication is the small login box shown by the browser itself, before the page opens. You cannot use locators on it, so give the password in the settings.**

```ts
test.use({
  httpCredentials: {
    username: process.env.BASIC_USER ?? '',
    password: process.env.BASIC_PASSWORD ?? '',
  },
});
```

You can put the same setting in the config. It is common on test environments that are closed to the public.

| | Basic authentication | Normal login page |
|---|---|---|
| Who shows it | The browser | Your website |
| Can you inspect it | No | Yes |
| Playwright | `httpCredentials` | `fill()` and `click()` |

**Common mistakes:**
- Handling it with `page.on('dialog')`. It is not a JavaScript dialog.
- Writing the password in the code. Read it from environment variables.

> **Say in the interview:** "I set `httpCredentials` in the config, with values from environment variables or CI secrets. It is not a dialog, so there is nothing to click."

### 🟡 How do you manage cookies and session storage?
**Cookies belong to the context. Session storage belongs to one tab, so you reach it through the page.**

```ts
// Cookies
await context.addCookies([{ name: 'consent', value: 'yes', url: 'https://example.com' }]);
const cookies = await context.cookies();
await context.clearCookies({ name: 'session' });        // or no argument, for all

// Local and session storage
const token = await page.evaluate(() => sessionStorage.getItem('token'));
await page.evaluate(() => localStorage.setItem('theme', 'dark'));
```

| | Cookies | Local storage | Session storage |
|---|---|---|---|
| Sent to the server | Yes | No | No |
| Shared between tabs | Yes | Yes | No |
| Saved by `storageState` | ✅ | ✅ | ❌ |

To restore session storage, set it before the page's own code runs:

```ts
await context.addInitScript((value) => sessionStorage.setItem('token', value), 'my-token');
```

**A good use:** add the "consent" cookie first, and the cookie banner never covers your buttons.

> **Say in the interview:** "I use `context.cookies`, `addCookies` and `clearCookies`. For storage I use `page.evaluate`. Session storage is not saved in `storageState`, so I restore it with an init script."

### 🟢 How do you keep a login across tests?
**Log in once, save the session to a file, and let every test start with that file.**

Think of a day ticket at a theme park. You queue once, then show the ticket at every ride.

**1. A setup test logs in and saves:**

```ts
setup('log in', async ({ page }) => {
  await page.goto('/');
  await page.getByPlaceholder('Username').fill(username);
  await page.getByPlaceholder('Password').fill(password);
  await page.getByRole('button', { name: 'Login' }).click();
  await expect(page).toHaveURL(/inventory/);                 // wait until it is finished
  await page.context().storageState({ path: '.auth/user.json' });
});
```

**2. The other projects wait for it and load the file:**

```ts
export default defineConfig({
  projects: [
    { name: 'setup', testMatch: /.*\.setup\.ts/ },
    { name: 'chromium', dependencies: ['setup'], use: { storageState: '.auth/user.json' } },
  ],
});
```

Every test gets its **own copy**, so one test logging out in its browser does not clear another test's cookies.

**Common mistakes:**
- Saving before the login has finished. The file is then empty.
- Committing the `.auth` folder. It contains a real session.

> **Say in the interview:** "A setup project logs in once and saves `storageState`. The browser projects depend on it and load the file. Tests are faster, and they stay independent."

### 🔴 How do you handle OAuth or SSO login?
**OAuth or SSO is "Log in with Google" or "Log in with your company account". Do it once in setup, or skip the login pages by getting a token.**

| Choice | When |
|---|---|
| 1. Get a token through an API | Best, if your login system allows it |
| 2. Log in once in the browser and save the session | The usual choice |
| 3. A test login made by your developers, for test environments only | When the provider blocks automation |

```ts
setup('SSO login', async ({ page }) => {
  await page.goto('/');
  await page.getByRole('button', { name: 'Log in with SSO' }).click();
  await page.getByLabel('Email').fill(username);            // now on the provider's page
  await page.getByLabel('Password').fill(password);
  await page.getByRole('button', { name: 'Sign in' }).click();
  await page.waitForURL('**/dashboard');                    // back in your app
  await page.context().storageState({ path: '.auth/user.json' });
});
```

Playwright follows the move to another website without any special code.

**What about the code sent to a phone (MFA)?** Ask for a test account that does not need it. Do not try to get around it.

**Common mistake:** testing Google's login page. It is not your product, and Google can block automation.

> **Say in the interview:** "I use a test account and log in once in the setup project, or get a token through an API if possible. For multi-factor login, I ask the security team for a test account. I test our application, not the provider."

### 🟢 What is storage state?
**It is a photo of the login: a JSON file with cookies and local storage.**

```json
{
  "cookies": [{ "name": "session-username", "value": "standard_user", "domain": "www.saucedemo.com" }],
  "origins": [{ "origin": "https://www.saucedemo.com", "localStorage": [] }]
}
```

```ts
await context.storageState({ path: '.auth/user.json' });                    // take the photo
test.use({ storageState: '.auth/user.json' });                              // start with it
test.use({ storageState: { cookies: [], origins: [] } });                   // start logged out
```

| Question | Answer |
|---|---|
| Is session storage included? | No |
| Is the password inside? | Not normally, but the session is, so keep it private |
| What if it expires? | Tests start logged out. Run setup again |
| Two kinds of user? | Two files, such as `admin.json` and `user.json` |

**Common mistake:** mixing up the two uses. `context.storageState()` **saves**, and `use: { storageState }` **loads**.

> **Say in the interview:** "It is a JSON snapshot of cookies and local storage. I save it after one login and load it for every test. I keep it out of Git because it holds a real session."

## Real situations

### 🟢 How do you take screenshots and record videos?
**Let the config do it when a test fails. Take one by hand only when you need a special picture.**

```ts
export default defineConfig({
  use: {
    screenshot: 'only-on-failure',
    video: 'retain-on-failure',
    trace: 'retain-on-failure',
  },
});
```

By hand:

```ts
await page.screenshot({ path: 'page.png', fullPage: true });           // the whole page
await page.getByRole('table').screenshot({ path: 'table.png' });       // one element
```

| | Shows | Best for |
|---|---|---|
| Screenshot | One moment | A quick look |
| Video | The whole test | Showing someone |
| **Trace** | Every step, the page, network and console | Finding the cause |

**Different thing:** `await expect(page).toHaveScreenshot()` compares the page with a saved picture. That is visual testing.

**Common mistake:** recording everything for every test. It is slower and fills the disk.

> **Say in the interview:** "I keep screenshots and traces only for failures. To find the cause I open the trace, because I can see the page before and after each step, with network and console."

### 🟡 How do you capture console logs and network requests?
**The browser tells Playwright when something happens. You listen with `page.on(...)`.**

Think of switching on a recorder. It records only what is said after you press the button, so press it before `goto()`.

```ts
const errors: string[] = [];
page.on('console', (message) => { if (message.type() === 'error') errors.push(message.text()); });
page.on('pageerror', (error) => errors.push(error.message));          // code that crashed
page.on('response', (r) => { if (r.status() >= 400) errors.push(`${r.status()} ${r.url()}`); });

await page.goto('/');
await expect(page.getByRole('heading', { name: 'Products' })).toBeVisible();
expect(errors).toEqual([]);
```

| Event | When it happens |
|---|---|
| `console` | The page writes to the console |
| `pageerror` | JavaScript crashes |
| `request`, `response` | A request goes out, or an answer comes back |
| `requestfailed` | No answer, for example the network is down |

**Better for a whole project:** put it in an automatic fixture. In this project, `consoleErrors` adds the errors to the report when a test fails.

> **Say in the interview:** "I use `page.on` before the page opens. In my framework it is an automatic fixture, so every failed test has its console errors in the report."

### 🟢 How do you test file upload and download?
**Upload: give the file to the input. Download: start waiting, click, then save it.**

You never touch the operating system's file window. Selenium users often need extra tools for that window.

```ts
// Upload
await page.getByLabel('Choose file').setInputFiles('files/report.pdf');
await expect(page.getByText('report.pdf')).toBeVisible();

// Download
const downloadPromise = page.waitForEvent('download');
await page.getByRole('button', { name: 'Export' }).click();
const download = await downloadPromise;
expect(download.suggestedFilename()).toBe('orders.csv');
await download.saveAs('downloads/orders.csv');
```

| Upload case | Code |
|---|---|
| Several files | `setInputFiles(['a.pdf', 'b.pdf'])` |
| Remove the file | `setInputFiles([])` |
| No `<input>` until you click | `page.waitForEvent('filechooser')`, then `setFiles()` |

**Common mistake:** checking only that a download started. Also check the name, and the content if it matters.

> **Say in the interview:** "For upload I use `setInputFiles` on the input. For download I start `waitForEvent('download')` before the click, then check the file name and content."

### 🟡 How do you run Playwright in CI/CD, such as GitHub Actions or Jenkins?
**CI is a clean computer that runs your tests after every change. The steps are the same everywhere.**

```bash
npm ci                                   # 1. install the packages
npx playwright install --with-deps       # 2. install browsers and system libraries
npx playwright test                      # 3. run the tests
```

4\. Save the report, **even when tests fail**. That is when you need it.

**GitHub Actions:**

```yaml
- run: npm ci
- run: npx playwright install --with-deps
- run: npx playwright test
- uses: actions/upload-artifact@v4
  if: ${{ !cancelled() }}
  with: { name: report, path: playwright-report }
```

**Jenkins**, with Playwright's Docker image, so the browsers are already there:

```groovy
pipeline {
  agent { docker { image 'mcr.microsoft.com/playwright:v1.66.1-noble' } }
  stages { stage('Test') { steps { sh 'npm ci && npx playwright test' } } }
  post { always { archiveArtifacts 'playwright-report/**' } }
}
```

| Setting on CI | Why |
|---|---|
| `retries: 2` | One network problem should not fail the build |
| `forbidOnly: true` | A forgotten `test.only` fails the build |
| Shards | Faster runs on several machines |
| Secrets | Passwords are not in the code |

**Common mistake:** a Docker image with a different version from `package.json`. The browsers are then not found.

> **Say in the interview:** "Install, install browsers, test, and always save the report. My project runs on GitHub Actions with two shards, and the blob reports are joined into one HTML report."

### 🟢 How do you run headless or headed?
**Headless means no window: the browser works, but you do not see it. Headed means you see the window. Headless is the default.**

```bash
npx playwright test                 # headless
npx playwright test --headed        # you see the browser
npx playwright test --ui            # UI Mode: see and replay every step
npx playwright test --debug         # stop at each step
```

| | Headless | Headed |
|---|---|---|
| Speed | Usually a little faster | A little slower |
| Where | CI, normal runs | Your computer, when you investigate |
| Needs a screen | No | Yes. On Linux CI, use `xvfb-run` |

To see it slowly:

```ts
export default defineConfig({
  use: { headless: false, launchOptions: { slowMo: 500 } },     // half a second between steps
});
```

**Common mistake:** a test passes headed and fails headless. Often the reason is timing or window size. Set a fixed `viewport`, and open the trace.

> **Say in the interview:** "Headless by default and on CI. When I write or fix a test I prefer UI Mode to headed, because I can go back to any step."

---

[← Interview practice](12-interview-practice.md) · [All chapters](README.md)
