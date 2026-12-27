<!-- Generated from the Orb site docs (/docs/getting-started/quickstart) by orb-docs-markdown. Edit the page's .lolo source, not this file. -->

# Quickstart

Write a program, validate it, verify it and run it, in five minutes.

This walkthrough builds a counter: one orbital with one trait. It is small, but it is a complete Orb program, and every step is the same for a large one.

<a id="write"></a>

## 1. Write the program

Create `counter.lolo`:

```clojure
app counter [
  version: "1.0.0",
  description: "A counter with increment, decrement and reset."
]
orbital CounterOrbital {
  entity Counter [runtime] {
    id : string!
    count : number = 0
  }

  trait Counting -> Counter [client] {
    initial: ready

    state ready {
      INIT -> ready
        (render-ui main { type: stack, direction: horizontal, gap: md, align: center, children: [
          { type: button, label: "−", action: DECREMENT, variant: secondary, aria-label: "Decrease" },
          { type: typography, content: @entity.count, variant: h2, as: p },
          { type: button, label: "+", action: INCREMENT, variant: primary, aria-label: "Increase" },
          { type: button, label: "Reset", action: RESET, variant: ghost }
        ] })
      INCREMENT -> ready
        (set @entity.count (+ @entity.count 1))
      DECREMENT -> ready
        (set @entity.count (- @entity.count 1))
      RESET -> ready
        (set @entity.count 0)
    }
  }

  page "/counter" -> Counting
}
```

Read it top to bottom: the entity `Counter` holds one number; the trait `Counting` has one state, `ready`. On `INIT` (when the page opens) it renders a row of buttons and the count. Each button sends an event, and each event has a transition that updates the count. The text is bound to `@entity.count`, so it redraws when the count changes.

<a id="validate"></a>

## 2. Validate

```bash
orb validate counter.lolo
```

The bar is **0 errors and 0 warnings**. Try breaking it: delete the `RESET -> ready` transition and validate again. The compiler reports that the Reset button sends an event no state handles. That is the closed circuit at work: every affordance must lead somewhere.

<a id="verify"></a>

## 3. Verify

```bash
orb verify counter.lolo
```

Verification plays every transition and checks that it does what it declares: the state it lands in, the effects it runs, the screen it renders.

<a id="run"></a>

## 4. Run it

```bash
orb serve counter.lolo
```

Open `http://localhost:3030` in your browser. `orb serve` compiles the program to a TypeScript app and serves it with a bundled runtime, with no Node.js needed. Here is the same program, running on this page:

▶ This example runs live on the site: [try it there](https://orb.almadar.io/docs/getting-started/quickstart)

`std-orb-docex-counter.lolo`

```clojure
app std-orb-docex-counter [
  version: "1.0.0",
  description: "std-orb-docex-counter — the smallest complete orbital: one entity, one trait with one state, three buttons and a closed circuit."
]
orbital CounterOrbital {
  entity Counter [runtime] {
    id : string!
    count : number = 0
  }

  trait Counting -> Counter [client] {
    initial: ready

    state ready {
      INIT -> ready
        (render-ui main { type: stack, direction: horizontal, gap: md, align: center, children: [
          { type: button, label: "−", action: DECREMENT, variant: secondary, aria-label: "Decrease" },
          { type: typography, content: @entity.count, variant: h2, as: p },
          { type: button, label: "+", action: INCREMENT, variant: primary, aria-label: "Increase" },
          { type: button, label: "Reset", action: RESET, variant: ghost }
        ] })
      INCREMENT -> ready
        (emit MOVED { event: "INCREMENT" })
        (set @entity.count (+ @entity.count 1))
      DECREMENT -> ready
        (emit MOVED { event: "DECREMENT" })
        (set @entity.count (- @entity.count 1))
      RESET -> ready
        (emit MOVED { event: "RESET" })
        (set @entity.count 0)
    }

    emits {
      MOVED -> external {
        event : string!
      }
        @description "Each move names the event it took, so the diagram beside the demo can follow it."
    }
  }

  page "/counter" -> Counting
}
```

What happens when **INCREMENT** fires:

▶ This example runs live on the site: [try it there](https://orb.almadar.io/docs/getting-started/quickstart)

<a id="compile"></a>

## 5. Compile it

```bash
orb compile counter.lolo --output ./counter-app
```

This writes a full application you can deploy anywhere. The program is the source; the generated code is never edited by hand.

<a id="next"></a>

## Next

Learn what each part does: [entities](../core-concepts/entities.md), [traits](../core-concepts/traits.md) and [pages](../core-concepts/pages.md). Or follow the [complete orbital tutorial](../tutorials/beginner/complete-orbital.md).

---

← [Installation](../getting-started/installation.md) · [Project structure](../getting-started/project-structure.md) → · [Read this page on the site](https://orb.almadar.io/docs/getting-started/quickstart)
