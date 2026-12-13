<!-- Generated from the Orb site docs (/docs/core-concepts/composition) by orb-docs-markdown. Edit the page's .lolo source, not this file. -->

# Composition

Import a behavior, bind it to your data and change what the call site may change. The state machine stays the behavior's.

Most of an Orb program is composed, not written. A behavior from the standard library (or your own blocks) is imported with `uses`, then referenced one trait at a time or as a whole orbital. You bind it to your entity and set its knobs; its states and transitions stay exactly as the behavior defines them.

<a id="trait-reference"></a>

## Referencing a trait

```clojure
uses Browse from "std/behaviors/std-browse"

trait BookShelf = Browse.traits.BrowseItemBrowse -> Book {
  config {
    browseLook: feed
    fields: [{ name: "name", label: "Title", variant: h3 }]
  }
}
```

`Alias.traits.Name -> Entity` takes the trait and rebinds it to your entity. The body may only touch the call-site surface:

| Override | Effect |
|---|---|
| `config { key: value }` | Set knobs the trait declares |
| `events { OLD: NEW }` | Rename event keys everywhere in the machine |
| `fields { old: new }` | Rename the entity fields the trait reads and writes |
| `listens { … }` | Replace the trait's listens entirely |
| `emitsScope internal` | Keep every emit inside the orbital |

There is no way to add a state, remove a transition or change a transition's effects at a call site. To react differently, add a sibling trait that listens to the behavior's events. That rule is what makes a composed program as checkable as a hand-written one.

Here two standard behaviors are bound to a local `Book` entity, with no state machine written by hand:

▶ This example runs live on the site: [try it there](https://orb.almadar.io/docs/core-concepts/composition)

The program above as state machines, one per trait: each box is a state, each arrow an event that moves it, and the icons on an arrow are the effects that event runs. A ◇ on an arrow is a guard; hover it to read the check. [How to read AVL](../reference/avl.md)

<a id="orbital-reference"></a>

## Importing a whole orbital

```clojure
uses Board from "std/behaviors/std-board"

orbital Hiring = Board.orbitals.BoardOrbital {
  entity Candidate
  fields { title: name }
  extend { referredBy : string = "" }
  pages { "/board": "/hiring" }
}
```

An orbital reference brings the entity, every trait and every page. Its body can rebind the entity, rename fields, add new fields with `extend`, remap routes, trim traits with `omit` or `only`, and set the orbital's declared knobs with `config`. Imported names are prefixed with your orbital's name, so two imports of the same behavior never collide.

<a id="config-levels"></a>

## Config at three levels

<a id="lazy"></a>

## Loading behaviors lazily

```clojure
uses lazy Guide from "./guide"

orbital GuideIntro = Guide.orbitals.GuidePage {
  pages { "/guide": "/guide/intro" }
}
```

A `uses lazy` behavior is compiled to its own file and loaded only when one of its pages opens, so a large site does not ship every section up front. A lazy alias can only be used as a whole orbital with pages. These documentation pages are lazy behaviors.

<a id="next"></a>

## Next

Browse what is available in the [standard library](../core-concepts/standard-library.md) and its [reference](../reference/behaviors.md).

---

← [Closed circuit](../core-concepts/closed-circuit.md) · [UI patterns](../core-concepts/patterns.md) → · [Read this page on the site](https://orb.almadar.io/docs/core-concepts/composition)
