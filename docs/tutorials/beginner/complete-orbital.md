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

```clojure
app expense-step-2 [
  version: "1.0.0",
  description: "Step 2: one state and its screen."
]
orbital ExpenseOrbital {
  entity Expense [runtime] {
    id : string!
    amount : number = 120
  }

  trait Approval -> Expense [client] {
    initial: draft

    state draft {
      INIT -> draft
        (set @entity.amount 120)
        (render-ui main { type: typography, content: (str/concat "Draft claim: " @entity.amount " EUR"), variant: h4, as: p })
    }
  }

  page "/expenses" -> Approval
}
```

Validate it with `orb validate`. It passes: one state, a screen, a page that renders. Notice the `(set @entity.amount 120)`: every field a trait reads must be set by some transition. Nothing is assumed.

<a id="transitions"></a>

## 3. Moving between states

A claim is submitted, then approved or rejected. Each step is a state, and each button sends an event that some state accepts. If you add a button whose event no state handles, `orb validate` rejects it. Try it.

```clojure
state draft {
  SUBMIT -> submitted
    (render-ui main { type: stack, direction: horizontal, gap: sm, children: [
      { type: button, label: "Approve", action: APPROVE, variant: primary },
      { type: button, label: "Reject", action: REJECT, variant: secondary }
    ] })
}

state submitted {
  APPROVE -> approved
    (set @entity.note "Approved")
  REJECT -> rejected
    (set @entity.note "Rejected")
}
```

Notice that `approved` and `rejected` need a way out too: a state with no outgoing transition is a dead end, and the validator says so. The finished version adds `NEW_CLAIM` and `REVISE`.

<a id="guard"></a>

## 4. A rule as a guard

The company rule: claims over 500 EUR cannot be approved here. Write it on the transition:

```clojure
APPROVE -> approved when (<= @entity.amount 500)
  (set @entity.note "Approved")
```

When the guard is false, `APPROVE` is refused and the claim stays submitted. The rule lives in exactly one place, and the verifier tests both sides of it.

<a id="finished"></a>

## 5. The finished orbital

▶ This example runs live on the site: [try it there](https://orb.almadar.io/docs/tutorials/beginner/complete-orbital)

The program above as state machines, one per trait: each box is a state, each arrow an event that moves it, and the icons on an arrow are the effects that event runs. A ◇ on an arrow is a guard; hover it to read the check. [How to read AVL](../../reference/avl.md)

`std-orb-docex-expense.lolo`

```clojure
app std-orb-docex-expense [
  version: "1.0.0",
  description: "std-orb-docex-expense — an approval flow: four states, a guard on the amount, and a rule the shape of the program enforces."
]
orbital ExpenseOrbital {
  entity Expense [runtime] {
    id : string!
    amount : number = 120
    note : string = ""
  }

  trait Approval -> Expense [client] {
    initial: draft

    state draft {
      INIT -> draft
        (render-ui main { type: stack, direction: vertical, gap: sm, children: [
          { type: typography, content: (str/concat "Draft claim: " @entity.amount " EUR"), variant: h4, as: p },
          { type: stack, direction: horizontal, gap: sm, children: [
            { type: button, label: "Add 50 EUR", action: RAISE, variant: ghost },
            { type: button, label: "Submit", action: SUBMIT, variant: primary }
          ] }
        ] })
      RAISE -> draft
        (emit MOVED { event: "RAISE" })
        (set @entity.amount (+ @entity.amount 50))
      SUBMIT -> submitted when (> @entity.amount 0)
        (emit MOVED { event: "SUBMIT" })
        (render-ui main { type: stack, direction: vertical, gap: sm, children: [
          { type: typography, content: (str/concat "Submitted: " @entity.amount " EUR"), variant: h4, as: p },
          { type: typography, content: "Claims over 500 EUR cannot be approved here.", variant: small, color: muted },
          { type: stack, direction: horizontal, gap: sm, children: [
            { type: button, label: "Approve", action: APPROVE, variant: primary },
            { type: button, label: "Reject", action: REJECT, variant: secondary }
          ] }
        ] })
    }

    state submitted {
      INIT -> draft
        (render-ui main { type: stack, direction: vertical, gap: sm, children: [
          { type: typography, content: (str/concat "Draft claim: " @entity.amount " EUR"), variant: h4, as: p },
          { type: stack, direction: horizontal, gap: sm, children: [
            { type: button, label: "Add 50 EUR", action: RAISE, variant: ghost },
            { type: button, label: "Submit", action: SUBMIT, variant: primary }
          ] }
        ] })
      APPROVE -> approved when (<= @entity.amount 500)
        (emit MOVED { event: "APPROVE" })
        (set @entity.note "Approved")
        (render-ui main { type: stack, direction: vertical, gap: sm, children: [
          { type: badge, label: "Approved", variant: success },
          { type: button, label: "New claim", action: NEW_CLAIM, variant: ghost }
        ] })
      REJECT -> rejected
        (emit MOVED { event: "REJECT" })
        (set @entity.note "Rejected")
        (render-ui main { type: stack, direction: vertical, gap: sm, children: [
          { type: badge, label: "Rejected", variant: error },
          { type: button, label: "Revise", action: REVISE, variant: primary }
        ] })
    }

    state approved {
      INIT -> draft
        (render-ui main { type: stack, direction: vertical, gap: sm, children: [
          { type: typography, content: (str/concat "Draft claim: " @entity.amount " EUR"), variant: h4, as: p },
          { type: stack, direction: horizontal, gap: sm, children: [
            { type: button, label: "Add 50 EUR", action: RAISE, variant: ghost },
            { type: button, label: "Submit", action: SUBMIT, variant: primary }
          ] }
        ] })
      NEW_CLAIM -> draft
        (emit MOVED { event: "NEW_CLAIM" })
        (set @entity.amount 120)
        (render-ui main { type: stack, direction: vertical, gap: sm, children: [
          { type: typography, content: (str/concat "Draft claim: " @entity.amount " EUR"), variant: h4, as: p },
          { type: stack, direction: horizontal, gap: sm, children: [
            { type: button, label: "Add 50 EUR", action: RAISE, variant: ghost },
            { type: button, label: "Submit", action: SUBMIT, variant: primary }
          ] }
        ] })
    }

    state rejected {
      INIT -> draft
        (render-ui main { type: stack, direction: vertical, gap: sm, children: [
          { type: typography, content: (str/concat "Draft claim: " @entity.amount " EUR"), variant: h4, as: p },
          { type: stack, direction: horizontal, gap: sm, children: [
            { type: button, label: "Add 50 EUR", action: RAISE, variant: ghost },
            { type: button, label: "Submit", action: SUBMIT, variant: primary }
          ] }
        ] })
      REVISE -> draft
        (emit MOVED { event: "REVISE" })
        (render-ui main { type: stack, direction: vertical, gap: sm, children: [
          { type: typography, content: (str/concat "Draft claim: " @entity.amount " EUR"), variant: h4, as: p },
          { type: stack, direction: horizontal, gap: sm, children: [
            { type: button, label: "Add 50 EUR", action: RAISE, variant: ghost },
            { type: button, label: "Submit", action: SUBMIT, variant: primary }
          ] }
        ] })
    }

    emits {
      MOVED -> external {
        event : string!
      }
        @description "Each move names the event it took, so the diagram beside the demo can follow it."
    }
  }

  page "/expenses" -> Approval
}
```

What happens when **APPROVE** fires:

▶ This example runs live on the site: [try it there](https://orb.almadar.io/docs/tutorials/beginner/complete-orbital)

Run `orb verify` on it: every transition is played, the guard is tried with an amount above and below the limit, and each screen is checked.

<a id="next"></a>

## Next

[Build a task manager](../../tutorials/beginner/task-manager.md) adds stored data and lists.

---

← [Rasm on every host](../../rasm/hosts.md) · [A task manager](../../tutorials/beginner/task-manager.md) → · [Read this page on the site](https://orb.almadar.io/docs/tutorials/beginner/complete-orbital)
