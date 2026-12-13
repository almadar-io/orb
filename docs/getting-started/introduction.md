<!-- Generated from the Orb site docs (/docs/getting-started/introduction) by orb-docs-markdown. Edit the page's .lolo source, not this file. -->

# Introduction to Orb

Orb is a language for software that has to follow rules. You declare the states and the events; the compiler builds the app or tells you why it can't.

An Orb program describes how a piece of software behaves: the data it holds, the states it can be in, the events that move it between them and what it shows at each step. You write it in `.lolo`, a small Lisp-flavoured notation. The compiler checks it, then either runs it directly or generates a full application from it.

Here is a complete program. It runs on this page:

▶ This example runs live on the site: [try it there](https://orb.almadar.io/docs/getting-started/introduction)

The program above as state machines, one per trait: each box is a state, each arrow an event that moves it, and the icons on an arrow are the effects that event runs. A ◇ on an arrow is a guard; hover it to read the check. [How to read AVL](../reference/avl.md)

What happens when **INCREMENT** fires:

▶ This example runs live on the site: [try it there](https://orb.almadar.io/docs/getting-started/introduction)

<a id="orbital"></a>

## The unit: an orbital

Every Orb program is made of **orbitals**. An orbital is one self-contained piece of behavior:

- an **entity**: the data it owns (`Counter`, with a `count` field);
- one or more **traits**: state machines that react to events and change the entity (`Counting`);
- zero or more **pages**: the routes where its traits appear (`/counter`).

```text
Orbital = Entity + Traits + Pages
Application = orbitals that talk to each other through events
```

Orbitals never reach into each other. One trait **emits** an event, another **listens** for it, and the compiler checks that every event that is emitted has somewhere to go.

<a id="closed-circuit"></a>

## The closed circuit

Each interaction follows the same loop:

```text
Event → Guard → Transition → Effects → UI → Event
```

<a id="why"></a>

## Why a language

Most business software is rules: an order cannot ship before it is paid, a refund needs a manager over a certain amount, a ticket must be answered within a day. In a typical codebase those rules are spread across the frontend, the API, the database and the tests, and they drift apart.

In Orb the rule is the shape of the program. If there is no `SHIP` transition out of `pending`, an unpaid order cannot ship, and that is checked, not hoped for. The same file is the specification, the implementation and the input to verification:

- `orb validate` proves the program is well-formed (0 errors and 0 warnings is the bar);
- `orb verify` walks every transition and checks that each one does what it declares;
- `orb compile` generates a TypeScript app, and other backends, from the same source.

<a id="what-you-write"></a>

## What you write

You rarely write every state machine yourself. The standard library ships hundreds of behaviors (lists, forms, wizards, dashboards, games, learning instruments) that you import with `uses` and bind to your own data. You keep the parts that are specific to your domain; the library owns the rest. [Composition](../core-concepts/composition.md) explains how.

<a id="next"></a>

## Next steps

- [Install the CLI](../getting-started/installation.md) and write your [first program](../getting-started/quickstart.md).
- Learn the three parts in depth: [entities](../core-concepts/entities.md), [traits](../core-concepts/traits.md) and [pages](../core-concepts/pages.md).
- Browse the [operator](../reference/operators.md) and [behavior](../reference/behaviors.md) references.

---

← [Overview](../README.md) · [Installation](../getting-started/installation.md) → · [Read this page on the site](https://orb.almadar.io/docs/getting-started/introduction)
