<!-- Generated from the Orb site docs (/docs/tutorials/advanced/full-app) by orb-docs-markdown. Edit the page's .lolo source, not this file. -->

# Build a full app

Several orbitals, standard behaviors composed in, pages linked together and events wiring them up.

A real app is several orbitals: each owns its data and screens, and they talk only through events. This tutorial assembles a small library system from the pieces the earlier pages built.

<a id="plan"></a>

## 1. The plan

| Orbital | Owns | Talks |
|---|---|---|
| `Shelf` | the books and a lending screen | emits `BOOK_LENT` |
| `Loans` | the loan log | listens for `BOOK_LENT` |

<a id="program"></a>

## 2. The program

<a id="check"></a>

## 3. Check it

```bash
orb validate library.lolo
orb verify library.lolo --all
```

Validation proves the wiring: `BOOK_LENT` is declared external with a payload, the loan log listens with the qualified source, both pages link to each other, and each renders something. Verification plays it in all three engines.

<a id="grow"></a>

## 4. Grow it with the library

Swap the hand-written shelf screen for `std-browse` bound to `ShelfBook` (see [composition](../../core-concepts/composition.md)), add `std-modal` for a lending form, and give the loans a stored entity. Each step keeps the same rule: compose a behavior, bind it, react to its events with a sibling trait.

<a id="ship"></a>

## 5. Ship it

```bash
orb compile library.lolo --output ./library-app
```

The result is a full TypeScript application. Because the books are browser-stored, the client build alone runs it: `orb compile library.lolo --mode client` produces a static site.

<a id="next"></a>

## Next

[Generate programs with AI](../../tutorials/advanced/ai-generation.md).

---

← [Cross-orbital events](../../tutorials/intermediate/cross-orbital.md) · [AI generation](../../tutorials/advanced/ai-generation.md) → · [Read this page on the site](https://orb.almadar.io/docs/tutorials/advanced/full-app)
