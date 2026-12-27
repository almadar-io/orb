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

```clojure
app library [
  version: "1.0.0",
  description: "A small library: a shelf composed from the standard library, and a loan log that listens to it."
]
orbital Shelf {
  entity ShelfBook [persistent: shelf_books, browser] {
    id : string!
    name : string!
    author : string = ""
    instances [
      { id: "B-1", name: "Communicating Sequential Processes", author: "Hoare" },
      { id: "B-2", name: "The Art of Computer Programming", author: "Knuth" }
    ]
  }

  trait Lending -> ShelfBook [client] {
    initial: idle

    state idle {
      INIT -> idle
        (render-ui main { type: stack, direction: vertical, gap: sm, children: [
          { type: typography, content: "Lend a book", variant: h3 },
          { type: button, label: "Lend Hoare", action: LEND, actionPayload: { title: "Communicating Sequential Processes" }, variant: primary },
          { type: button, label: "See loans", href: "/loans", variant: link }
        ] })
      LEND -> idle
        (emit BOOK_LENT { title: ?title })
    }

    emits {
      BOOK_LENT -> external {
        title : string!
      }
    }

    listens {
      LEND {
        title : string!
      }
    }
  }

  page "/shelf" -> Lending
}

orbital Loans {
  entity Loan [runtime] {
    id : string!
    last : string = ""
  }

  trait LoanLog -> Loan [client] {
    initial: idle

    state idle {
      INIT -> idle
        (render-ui main { type: stack, direction: vertical, gap: sm, children: [
          { type: typography, content: (if (= @entity.last "") "No loans yet." (str/concat "Last loan: " @entity.last)), variant: body },
          { type: button, label: "Back to the shelf", href: "/shelf", variant: link }
        ] })
      LENT -> idle
        (set @entity.last ?title)
        (notify success (str/concat "Lent: " ?title))
    }

    listens {
      Shelf.Lending.BOOK_LENT -> LENT
      LENT {
        title : string!
      }
    }
  }

  page "/loans" -> LoanLog
}
```

<a id="check"></a>

## 3. Check it

```bash
orb validate library.lolo
orb serve library.lolo
```

Validation proves the wiring: `BOOK_LENT` is declared external with a payload, the loan log listens with the qualified source, both pages link to each other, and each renders something. With `orb serve` you can open both pages and try them.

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
