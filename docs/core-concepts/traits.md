<!-- Generated from the Orb site docs (/docs/core-concepts/traits) by orb-docs-markdown. Edit the page's .lolo source, not this file. -->

# Traits

State machines that react to events, check guards, run effects and render the screen.

A trait is a state machine bound to an entity. It lists states; each state lists the events it accepts, where each one leads, and what happens on the way.

<a id="states"></a>

## States and transitions

- `EVENT -> target` is a transition. Effects follow on their own lines and run in order.
- `when (…)` is a guard: if it is false, the event is refused and nothing changes.
- The first state is initial unless `initial:` names another.
- Each transition stands alone. Two transitions that differ only in their source state are written twice; nothing is shared implicitly.
- A state with no way out is an error unless the program means it to end there.

The header's bracket holds the dispatch mode, and nothing else. `[client]` runs every step in the browser (only on `shared`, `runtime` or browser-stored entities, with no server effect); `[optimistic]` runs the client first and lets the server confirm; `[server]` states the default. With no mode, every step runs on the server. The mode is written, never inferred. What a trait is checked for follows the page that mounts it.

Here is the full approval flow running. Try submitting a claim over 500 EUR and approving it; the guard refuses:

▶ This example runs live on the site: [try it there](https://orb.almadar.io/docs/core-concepts/traits)

The same trait as a state machine: each box is a state, each arrow an event that moves it, and the icons on an arrow are the effects that event runs. Hover a symbol to see what it does. [How to read AVL](../reference/avl.md)

What happens when **APPROVE** fires:

▶ This example runs live on the site: [try it there](https://orb.almadar.io/docs/core-concepts/traits)

<a id="effects"></a>

## Effects

<a id="bindings"></a>

## Bindings

<a id="emits-listens"></a>

## Emits and listens

A trait declares what it broadcasts, and another trait declares what it reacts to. Here the dial emits `TARGET_CHANGED`, and the status listens for it and maps it to its own `SHOW` event:

▶ This example runs live on the site: [try it there](https://orb.almadar.io/docs/core-concepts/traits)

What happens when **UP** fires:

▶ This example runs live on the site: [try it there](https://orb.almadar.io/docs/core-concepts/traits)

```clojure
emits {
  TARGET_CHANGED {
    target : number!
  }
}

listens {
  Dial.TARGET_CHANGED -> SHOW
  SHOW {
    target : number!
  }
}
```

`internal` events (the default) stay within the orbital; `external` events cross to other orbitals and must declare their payload. `Trait.EVENT` resolves within the listener's own orbital; across orbitals, write `Orbital.Trait.EVENT`. [Cross-orbital events](../tutorials/intermediate/cross-orbital.md) shows both.

<a id="ticks"></a>

## Ticks

A tick is a periodic effect. It runs only while its `when` holds, so a tick bound to a state stops the moment the trait leaves it:

▶ This example runs live on the site: [try it there](https://orb.almadar.io/docs/core-concepts/traits)

What happens when **START** fires:

▶ This example runs live on the site: [try it there](https://orb.almadar.io/docs/core-concepts/traits)

Intervals are milliseconds, a duration (`5s`, `1m`, `1h`, `1d`) or a cron string. A tick on a stored entity runs on the server while a page holds the trait; tag it `[background]` to run with nobody watching.

<a id="config"></a>

## Config

<a id="next"></a>

## Next

[Pages](../core-concepts/pages.md) put traits on screen.

---

← [Entities](../core-concepts/entities.md) · [Pages](../core-concepts/pages.md) → · [Read this page on the site](https://orb.almadar.io/docs/core-concepts/traits)
