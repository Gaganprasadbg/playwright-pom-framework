# 2. TypeScript you need

**The idea:** TypeScript is JavaScript with labels that say what kind of value each thing is. The labels help your editor find mistakes before you run anything. You need only the parts below.

## Values and types

```ts
const name = 'Asha';            // const: cannot be reassigned
let count = 1;                  // let: can change
count = 2;
const price: number = 29.99;    // : number is the type label
const items: string[] = ['backpack', 'bike light'];   // a list of text
```

## Objects

```ts
const user = { username: 'asha', password: 'secret' };
console.log(user.username);              // asha

const { username } = user;               // take one part out: "destructuring"
console.log(username);                   // asha
```

You see destructuring in every test: `async ({ page }) => ...` takes `page` out of the fixtures.

## Functions

```ts
function add(a: number, b: number) {
  return a + b;
}

const addShort = (a: number, b: number) => a + b;   // the same, as an arrow function

console.log(add(1, 2), addShort(1, 2));   // 3 3
```

## async and await

A browser takes time to answer. `await` means "wait for this to finish before the next line".

```ts
async function openSite(page: { goto(url: string): Promise<void> }) {
  await page.goto('/');       // wait until the page opens
  console.log('page is open');
}
```

- You can use `await` inside a function marked `async`.
- A **Promise** is a value that arrives later. `await` waits for it.
- **The most common beginner mistake is forgetting `await`.** The test then moves on too early.

## Classes

A class is a plan. `new` builds an object from it.

```ts
class Animal {
  constructor(readonly name: string) {}   // runs when you write new
  eat() { console.log(`${this.name} eats`); }
}

class Dog extends Animal {                // a Dog gets everything an Animal has
  bark() { console.log(`${this.name} barks`); }
}

const rex = new Dog('Rex');
rex.eat();     // Rex eats   (from Animal)
rex.bark();    // Rex barks  (from Dog)
```

Our page objects work the same way: `LoginPage extends BasePage`.

| Word | Meaning |
|---|---|
| `extends` | Gets everything from the parent class |
| `readonly` | Cannot be reassigned |
| `private` | Only this class can use it |
| `protected` | This class and its children can use it |
| `abstract` | A parent only; you cannot create it directly |

## import and export

```ts
// users.ts
export const users = { standard: { username: 'standard_user' } };
```

Another file can then use it: `import { users } from '@data/users';`. `@data` is our shortcut for `src/data`.

## Two symbols you will see

```ts
const settings: { url?: string } = {};      // ?  this may be missing
const url = settings.url ?? 'default';      // ?? if it is missing, use the right side
console.log(url);                           // default
```

## Questions

### 🟢 What is `this`?

"This object". In `loginPage.login()`, `this` is `loginPage`. Without `this.`, TypeScript looks for an ordinary variable.

### 🟡 Does Playwright check TypeScript types when it runs tests?

No. It removes the types and runs the code, so run `tsc --noEmit` in CI.

---

[← Start here](01-start-here.md) · [All chapters](README.md) · [Running tests →](03-running-tests.md)
