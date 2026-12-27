<!-- Generated from the Orb site docs (/docs/tutorials/intermediate/cross-orbital) by orb-docs-markdown. Edit the page's .lolo source, not this file. -->

# Cross-orbital events

Connect two orbitals with an external event and a qualified listen, without either reaching into the other.

Orbitals never call each other or share state machines. One emits an event; another listens for it. This tutorial connects an order to a notification board.

<a id="emit"></a>

## 1. Emit an external event

An event that leaves its orbital is `external`, and must declare its payload:

```clojure
emits {
  ORDER_SHIPPED -> external {
    orderId : string!
  }
}
```

```clojure
SHIP -> shipped
  (set @entity.status shipped)
  (emit ORDER_SHIPPED { orderId: "A-1042" })
```

<a id="listen"></a>

## 2. Listen across orbitals

Inside its own orbital a trait writes `Trait.EVENT`. Across orbitals, the source is qualified with the orbital's name:

```clojure
listens {
  OrderOrbital.OrderLifecycle.ORDER_SHIPPED -> SHOW
  SHOW {
    orderId : string!
  }
}
```

A two-part source naming a trait that only exists in another orbital is an error, and the message names the qualified form to use.

<a id="both"></a>

## 3. Both orbitals

The program above as state machines, one per trait: each box is a state, each arrow an event that moves it, and the icons on an arrow are the effects that event runs. A ◇ on an arrow is a guard; hover it to read the check. [How to read AVL](../../reference/avl.md)

▶ This example runs live on the site: [try it there](https://orb.almadar.io/docs/tutorials/intermediate/cross-orbital)

How the traits talk to each other, in order:

```mermaid
sequenceDiagram
  actor U as User
  participant OrderLifecycle as OrderOrbital.OrderLifecycle
  participant NoticeBoard as NotificationOrbital.NoticeBoard
  U->>OrderLifecycle: SHIP
  OrderLifecycle->>OrderLifecycle: set @entity.status shipped
  OrderLifecycle-)NoticeBoard: ORDER_SHIPPED → SHOW
  NoticeBoard->>NoticeBoard: set @entity.message
  NoticeBoard->>U: render-ui main
```

`std-orb-docex-relay.lolo`

```clojure
app std-orb-docex-relay [
  version: "1.0.0",
  description: "std-orb-docex-relay — two orbitals: one emits an external event, the other listens with the qualified three-part source."
]
orbital OrderOrbital {
  entity Order [runtime] {
    id : string!
    status : "pending" | "shipped" = pending
  }

  trait OrderLifecycle -> Order [client] {
    initial: pending

    state pending {
      INIT -> pending
        (render-ui main { type: stack, direction: horizontal, gap: md, align: center, children: [
          { type: badge, label: "Pending", variant: warning },
          { type: button, label: "Ship order", action: SHIP, variant: primary }
        ] })
      SHIP -> shipped
        (set @entity.status shipped)
        (emit ORDER_SHIPPED { orderId: "A-1042" })
        (render-ui main { type: stack, direction: horizontal, gap: md, align: center, children: [
          { type: badge, label: "Shipped", variant: success },
          { type: button, label: "New order", action: RESET, variant: ghost },
          { type: button, label: "See notifications", href: "/notices", variant: link }
        ] })
    }

    state shipped {
      INIT -> pending
        (render-ui main { type: stack, direction: horizontal, gap: md, align: center, children: [
          { type: badge, label: "Pending", variant: warning },
          { type: button, label: "Ship order", action: SHIP, variant: primary }
        ] })
      RESET -> pending
        (set @entity.status pending)
        (render-ui main { type: stack, direction: horizontal, gap: md, align: center, children: [
          { type: badge, label: "Pending", variant: warning },
          { type: button, label: "Ship order", action: SHIP, variant: primary }
        ] })
    }

    emits {
      ORDER_SHIPPED -> external {
        orderId : string!
      }
        @description "An order left the warehouse."
    }
  }

  page "/orders" -> OrderLifecycle
}

orbital NotificationOrbital {
  entity Notice [runtime] {
    id : string!
    message : string = ""
  }

  trait NoticeBoard -> Notice [client] {
    initial: idle

    state idle {
      INIT -> idle
        (render-ui main { type: stack, direction: vertical, gap: sm, children: [
          { type: typography, content: "No notifications yet.", variant: body, color: muted },
          { type: button, label: "Back to orders", href: "/orders", variant: link }
        ] })
      SHOW -> idle
        (set @entity.message (str/concat "Order " ?orderId " shipped"))
        (render-ui main { type: alert, variant: info, message: @entity.message })
    }

    listens {
      OrderOrbital.OrderLifecycle.ORDER_SHIPPED -> SHOW
      SHOW {
        orderId : string!
      }
    }
  }

  page "/notices" -> NoticeBoard
}
```

The validator checks the wiring end to end: the event is declared, its payload matches what the listener reads, and an external event with no listener anywhere is reported.

<a id="config"></a>

## Wiring through config

A behavior that needs to be told which event to raise takes an `event`-typed knob, addressed with the same forms as `listens`: `EVENT`, `Trait.EVENT` or `Orbital.Trait.EVENT`. The address must name a trait in the program and one of its declared inputs.

<a id="next"></a>

## Next

[Build a full app](../../tutorials/advanced/full-app.md) puts several orbitals and the standard library together.

---

← [Guards](../../tutorials/intermediate/guards.md) · [A full app](../../tutorials/advanced/full-app.md) → · [Read this page on the site](https://orb.almadar.io/docs/tutorials/intermediate/cross-orbital)
