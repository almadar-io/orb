<!-- Generated from the Orb site docs (/docs/tutorials/intermediate/guards) by orb-docs-markdown. Edit the page's .lolo source, not this file. -->

# Guards

Make a transition conditional on the entity, the payload or the viewer, and keep every rule in one place.

A guard is an expression after `when`. If it is false, the event is refused: no state change, no effects. Guards are where business rules live.

<a id="entity"></a>

## On the entity

<a id="payload"></a>

## On the payload

`?amount` is a field of the incoming event. It must be declared, either in the emitting trait's `emits` or in a local `listens` entry, so the validator can check its type.

Here the checkout refuses a payment of zero, and an unpaid order has no way to ship:

▶ This example runs live on the site: [try it there](https://orb.almadar.io/docs/tutorials/intermediate/guards)

What happens when **PAY** fires:

▶ This example runs live on the site: [try it there](https://orb.almadar.io/docs/tutorials/intermediate/guards)

<a id="viewer"></a>

## On the viewer

<a id="combining"></a>

## Combining conditions

`(and …)`, `(or …)` and `(not …)` combine conditions. When an event should do different things depending on a value, write one transition per case with exclusive guards, or let `match` write them for you:

<a id="hiding"></a>

## Guards versus hiding

A guard refuses an event; it does not hide the button that sends it. If a button should not appear, say so in the screen: a row action's `when`, or an `(if …)` around the node. Nothing is hidden implicitly, so the program reads exactly as it behaves.

<a id="next"></a>

## Next

[Cross-orbital events](../../tutorials/intermediate/cross-orbital.md) connect separate orbitals.

---

← [UI patterns](../../tutorials/intermediate/ui-patterns.md) · [Cross-orbital events](../../tutorials/intermediate/cross-orbital.md) → · [Read this page on the site](https://orb.almadar.io/docs/tutorials/intermediate/guards)
