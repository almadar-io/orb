<!-- Generated from the Orb site docs (/docs/tutorials/beginner/complete-orbital) by orb-docs-markdown. Edit the page's .lolo source, not this file. -->

# Build a complete orbital

Build an expense approval flow from one state to four, with a guard that enforces a spending rule.

This tutorial builds an expense approval: a claim is drafted, submitted, then approved or rejected. Along the way it adds states, guards and the screens for each step. The finished orbital runs at the bottom of the page.

<a id="entity"></a>

## 1. The entity

Start with the data. A claim has an amount and a note; it lives in memory while the page is open.

```clojure
entity Expense [runtime] {
  id : string!
  amount : number = 120
  note : string = ""
}
```

<a id="one-state"></a>

## 2. One state

Every trait needs at least one state and a screen for it. `INIT` fires when the page opens:

<a id="transitions"></a>

## 3. Moving between states

A claim is submitted, then approved or rejected. Each step is a state, and each button sends an event that some state accepts. If you add a button whose event no state handles, `orb validate` rejects it. Try it.

Notice that `approved` and `rejected` need a way out too: a state with no outgoing transition is a dead end, and the validator says so. The finished version adds `NEW_CLAIM` and `REVISE`.

<a id="guard"></a>

## 4. A rule as a guard

The company rule: claims over 500 EUR cannot be approved here. Write it on the transition:

When the guard is false, `APPROVE` is refused and the claim stays submitted. The rule lives in exactly one place, and the verifier tests both sides of it.

<a id="finished"></a>

## 5. The finished orbital

▶ This example runs live on the site: [try it there](https://orb.almadar.io/docs/tutorials/beginner/complete-orbital)

The program above as state machines, one per trait: each box is a state, each arrow an event that moves it, and the icons on an arrow are the effects that event runs. A ◇ on an arrow is a guard; hover it to read the check. [How to read AVL](../../reference/avl.md)

What happens when **APPROVE** fires:

▶ This example runs live on the site: [try it there](https://orb.almadar.io/docs/tutorials/beginner/complete-orbital)

Run `orb verify` on it: every transition is played, the guard is tried with an amount above and below the limit, and each screen is checked.

<a id="next"></a>

## Next

[Build a task manager](../../tutorials/beginner/task-manager.md) adds stored data and lists.

---

← [Rasm on every host](../../rasm/hosts.md) · [A task manager](../../tutorials/beginner/task-manager.md) → · [Read this page on the site](https://orb.almadar.io/docs/tutorials/beginner/complete-orbital)
