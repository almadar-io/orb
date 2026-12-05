<!-- Generated from the Orb site docs (/docs/core-concepts/closed-circuit) by orb-docs-markdown. Edit the page's .lolo source, not this file. -->

# The closed circuit

Every interaction is a loop from an event back to the screen, and the compiler checks every edge of it.

Every Orb program runs one loop:

```text
Event → Guard → Transition → Effects → UI → Event
```

An event arrives. If the current state has a transition for it and its guard holds, the transition fires, its effects run in order, the screen redraws, and the new screen offers the next events. Nothing else moves the program.

<a id="step"></a>

## Walk one step

In this checkout an order starts unpaid. `PAY` is accepted only when the amount is positive; there is no `SHIP` out of `pending`, so an unpaid order cannot ship. That is not a check someone remembered to write; it is the shape of the program.

▶ This example runs live on the site: [try it there](https://orb.almadar.io/docs/core-concepts/closed-circuit)

The same trait as a state machine: each box is a state, each arrow an event that moves it, and the icons on an arrow are the effects that event runs. Hover a symbol to see what it does. [How to read AVL](../reference/avl.md)

`std-orb-sample-checkout.lolo`

```clojure
app std-orb-sample-checkout [
  version: "1.0.0",
  description: "std-orb-sample-checkout — the checkout program shown on orb.almadar.io's home page, running: an order that cannot ship before it is paid. The page shows this file as code beside the running trait, and each move is reported (MOVED) so its state machine can follow along."
]
orbital Orders {
  entity Order [runtime] {
    id : string!
    total : number
  }

  trait Checkout -> Order [client] {
    initial: pending

    state pending {
      INIT -> pending
        (render-ui main { type: stack, gap: sm, children: [
          { type: typography, content: "Unpaid", variant: h4, as: p },
          { type: button, label: "Pay 40", action: PAY, actionPayload: { amount: 40 } }
        ] })
      PAY -> paid when (> ?amount 0)
        (set @entity.total ?amount)
        (emit MOVED { event: "PAY" })
        (render-ui main { type: stack, gap: sm, children: [
          { type: typography, content: "Paid 40", variant: h4, as: p },
          { type: button, label: "Ship", action: SHIP }
        ] })
    }

    state paid {
      INIT -> pending
        (render-ui main { type: stack, gap: sm, children: [
          { type: typography, content: "Unpaid", variant: h4, as: p },
          { type: button, label: "Pay 40", action: PAY, actionPayload: { amount: 40 } }
        ] })
      SHIP -> shipped
        (emit MOVED { event: "SHIP" })
        (render-ui main { type: stack, gap: sm, children: [
          { type: typography, content: "Shipped", variant: h4, as: p },
          { type: button, label: "New order", action: NEW_ORDER }
        ] })
    }

    state shipped {
      INIT -> pending
        (render-ui main { type: stack, gap: sm, children: [
          { type: typography, content: "Unpaid", variant: h4, as: p },
          { type: button, label: "Pay 40", action: PAY, actionPayload: { amount: 40 } }
        ] })
      NEW_ORDER -> pending
        (emit MOVED { event: "NEW_ORDER" })
        (render-ui main { type: stack, gap: sm, children: [
          { type: typography, content: "Unpaid", variant: h4, as: p },
          { type: button, label: "Pay 40", action: PAY, actionPayload: { amount: 40 } }
        ] })
    }

    emits {
      PAY {
        amount : number!
      }
      MOVED -> external {
        event : string!
      }
        @description "Each move names the event it took, so a diagram beside the order can follow it."
    }
  }

  page "/checkout" -> Checkout
}
```

What happens when **PAY** fires:

▶ This example runs live on the site: [try it there](https://orb.almadar.io/docs/core-concepts/closed-circuit)

<a id="checks"></a>

## What the compiler checks

Because every edge is declared, `orb validate` can prove the loop closes:

- **Every affordance leads somewhere.** A button whose event no state accepts is an error.
- **Every state can be left**, unless it is meant to be the end, and every state can be reached.
- **Every emitted event is heard.** An external event with no listener is reported.
- **Every overlay is cleared.** A modal opened in a state must be closed on every way out of it.
- **Every page renders something** and every page can be reached.
- **Payloads match.** An event read as `?amount` must declare `amount`, with the right type.

The bar is 0 errors and 0 warnings. A warning is a finding, not a floor.

<a id="verify"></a>

## Then verify

Validation proves the program is well formed. `orb verify` proves it does what it says: it plays every transition, checks the state it lands in, the effects it runs and the screen it draws, and fails on dead affordances and mutations that never persist.

```bash
orb verify checkout.lolo
orb verify checkout.lolo --trait Checkout
orb verify checkout.lolo --all
```

`--all` runs the same circuit on every host that carries the kernel (Rust natively, WASM in the browser, the Node add-on) and in the compiled app, so they cannot drift apart.

<a id="next"></a>

## Next

The [validation reference](../reference/validation.md) lists the checks by code. [Composition](../core-concepts/composition.md) shows how to reuse whole circuits.

---

← [Pages](../core-concepts/pages.md) · [Composition](../core-concepts/composition.md) → · [Read this page on the site](https://orb.almadar.io/docs/core-concepts/closed-circuit)
