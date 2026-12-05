<!-- Generated from the Orb site docs (/docs/tutorials/intermediate/guards) by orb-docs-markdown. Edit the page's .lolo source, not this file. -->

# Guards

Make a transition conditional on the entity, the payload or the viewer, and keep every rule in one place.

A guard is an expression after `when`. If it is false, the event is refused: no state change, no effects. Guards are where business rules live.

<a id="entity"></a>

## On the entity

```clojure
APPROVE -> approved when (<= @entity.amount 500)
  (set @entity.note "Approved")
```

<a id="payload"></a>

## On the payload

```clojure
PAY -> paid when (> ?amount 0)
  (set @entity.total ?amount)
```

`?amount` is a field of the incoming event. It must be declared, either in the emitting trait's `emits` or in a local `listens` entry, so the validator can check its type.

Here the checkout refuses a payment of zero, and an unpaid order has no way to ship:

▶ This example runs live on the site: [try it there](https://orb.almadar.io/docs/tutorials/intermediate/guards)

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

▶ This example runs live on the site: [try it there](https://orb.almadar.io/docs/tutorials/intermediate/guards)

<a id="viewer"></a>

## On the viewer

```clojure
APPROVE -> approved when (= @user.role "manager")
  (set @entity.approvedBy @user.id)
```

`@user` is the signed-in viewer. Declare its shape once with an `[identity]` entity, and the validator rejects a role that is not in the vocabulary:

```clojure
entity Person [persistent: people, identity] {
  id : string! @key
  role : "employee" | "manager" = employee
}
```

<a id="combining"></a>

## Combining conditions

`(and …)`, `(or …)` and `(not …)` combine conditions. When an event should do different things depending on a value, write one transition per case with exclusive guards, or let `match` write them for you:

```clojure
REVIEW -> reviewed match @entity.priority {
  "high" -> (notify warning "Escalated")
  _ -> (notify info "Queued")
}
```

<a id="hiding"></a>

## Guards versus hiding

A guard refuses an event; it does not hide the button that sends it. If a button should not appear, say so in the screen: a row action's `when`, or an `(if …)` around the node. Nothing is hidden implicitly, so the program reads exactly as it behaves.

<a id="next"></a>

## Next

[Cross-orbital events](../../tutorials/intermediate/cross-orbital.md) connect separate orbitals.

---

← [UI patterns](../../tutorials/intermediate/ui-patterns.md) · [Cross-orbital events](../../tutorials/intermediate/cross-orbital.md) → · [Read this page on the site](https://orb.almadar.io/docs/tutorials/intermediate/guards)
