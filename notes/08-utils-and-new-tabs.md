# 8. Utils and new tabs

Code: `src/utils/uiUtils.ts` and `src/utils/apiUtils.ts`

### 🙋 Why not put the helper methods in a class and use it as a fixture, like a page object?
You can, and we do for the UI helpers. They all need `page`, so a class can hold it, and the `uiUtils` fixture provides it.

- Methods share something, such as `page`: **class + fixture**.
- Input in, result out, such as `uniqueName()`: **plain function**. That is why `apiUtils.ts` has functions.

Page objects cannot request fixtures, so `BasePage` creates `this.uiUtils` for them.

**Interview answer:** "If helpers share state such as `page`, I make them a class and provide it through a fixture. If they are stateless, I keep them as functions."

### 🙋 Why does `uiUtils` stay on the main page after a new tab opens?
It saves one `page` when it is created. A new tab is a new `Page` object and does not replace the old one. If the same tab goes to another URL, `page` stays the same object, so nothing changes.

### 🙋 Should the method handle the new tab for us?
Yes. `switchToNewTab()` returns a new `UiUtils` for that tab:

```ts
await link.click();
const newTab = await uiUtils.switchToNewTab();
await newTab.captureScreenshot('help');   // tab 2
await uiUtils.captureScreenshot('main');  // tab 1
```

We do not change `this.page`, because `page` and the page objects would still be on tab 1.

### 🙋 Can I click first, without passing the click as a parameter?
Yes, as above. The other style passes the click as `() => link.click()`, so the method can start listening before it runs. Dialogs need that style: an alert freezes the page, so `click()` cannot finish until the alert is answered.

### 🙋 Can we just take the last tab?
Yes, it is simpler, but wait for it first:

```ts
const lastTab = () => this.page.context().pages().at(-1)!;
await expect.poll(() => lastTab() !== this.page, { message: 'No new tab was opened' }).toBe(true);
```

We measured it: straight after the click, the new tab was missing from the list 30 times out of 30 in all three browsers. Without the wait, "last tab" is the old tab.

**Limit:** if another extra tab is already open, close it first or use `switchToTab('part-of-url')`.

### 🙋 Why poll instead of `waitForEvent`?
| | Tab opens after the call | Tab is already open |
|---|---|---|
| `waitForEvent('page')` | Works | Misses it |
| `expect.poll` on the list | Works | Works |

Use `waitForEvent` only when you start it before the click.

### ➕ How is this different from Selenium?
Selenium has one driver that moves between windows, so you must switch back. In Playwright, each tab has its own `page` object, and you can use both at any time. Frames are the same: `frameLocator()` needs no switch back.

### ➕ When should you not write a util?
When it only wraps one simple action, such as `click()`.
