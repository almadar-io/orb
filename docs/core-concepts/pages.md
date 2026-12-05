<!-- Generated from the Orb site docs (/docs/core-concepts/pages) by orb-docs-markdown. Edit the page's .lolo source, not this file. -->

# Pages

Routes, and how the traits on a route share the screen.

A page is an endpoint: how an orbital is reached from outside, and the traits that run behind it. The usual endpoint is a route. When a visitor opens the route, each trait receives `INIT` once; when it closes, the traits are released. Other endpoints are reached by a protocol or by the program starting, and have no visitor.

<a id="declare"></a>

## Declaring a page

```clojure
page "/notes" -> NoteList, NoteForm
page "/notes/:id" as NoteDetail -> NoteView
page "/" -> Home [initial]
```

- A route page renders its main area. Its other traits may draw nothing: helpers that are mounted for each visitor.
- `:id` is a route parameter; it arrives in the page's `INIT` payload as `?id`.
- `as Name` gives the page a name other orbitals and agents can refer to.
- `[initial]` marks the landing page.

Every page must be reachable: a link, a navigation item or a `navigate` effect must lead to it, or `orb validate` reports it.

<a id="endpoints"></a>

## Pages that are not routes

A page can also be the endpoint of a protocol. The address after the protocol name is an expression, so it can read `@config`:

```clojure
page http { host: @config.host, port: @config.port, path: "/" } as Api -> Router, Dispatch
page stdio as Cli -> ArgsParser
page boot as Start -> Warmup
```

- `page http { … }` is served by the server host and needs a `net` listen grant that covers its address.
- `page stdio` is the process's standard streams.
- `page boot` mounts when the program starts.
- These traits mount with the program, with no viewer, and never render. One trait is not listed on both a route and a protocol endpoint.
- A program puts every trait on at least one endpoint. An atom may declare none; it then says what it expects, as in `expects page boot -> T`.
- `access: public | authenticated` works on every protocol: on a route it gates the viewer, on `http` it requires a verified bearer.

<a id="composing"></a>

## One screen, several traits

Two traits that both render into `main` would stack two bodies on one page, which the validator rejects. Compose them instead: a page trait renders a layout and embeds the others with `@trait.Name`:

```clojure
trait LibraryPage -> LibraryView [client] {
  initial: idle
  state idle {
    INIT -> idle
      (render-ui main { type: stack, direction: vertical, gap: lg, children: [@trait.BookFacts, @trait.BookShelf] })
  }
}

page "/library" -> LibraryPage
```

Each embedded trait keeps its own state machine and its own updates; the page trait only decides where they go.

▶ This example runs live on the site: [try it there](https://orb.almadar.io/docs/core-concepts/pages)

`std-orb-docex-library.lolo`

```clojure
app std-orb-docex-library [
  version: "1.0.0",
  description: "std-orb-docex-library — composition: two standard behaviors bound to a local entity and configured at the call site, with no state machine written by hand."
]
orbital LibraryOrbital {
  uses Browse from "std/behaviors/std-browse"
  uses StatBand from "std/behaviors/std-stat-band"

  entity Book [persistent: docex_books, browser] {
    id : string!
    name : string!
    author : string = ""
    status : "active" | "pending" | "inactive" = active
    instances [
      { id: "B-1", name: "Structure and Interpretation", author: "Abelson and Sussman", status: active },
      { id: "B-2", name: "Communicating Sequential Processes", author: "Hoare", status: pending },
      { id: "B-3", name: "The Art of Computer Programming", author: "Knuth", status: active }
    ]
  }

  entity LibraryView [runtime] {
    id : string!
  }

  trait LibraryPage -> LibraryView [client] {
    initial: idle

    state idle {
      INIT -> idle
        (render-ui main { type: stack, direction: vertical, gap: lg, children: [@trait.BookFacts, @trait.BookShelf] })
    }
  }

  trait BookShelf = Browse.traits.BrowseItemBrowse -> Book [client] {
    config {
      browseLook: feed
      bodySearch: false
      fields: [{ name: "name", label: "Title", variant: h3 }, { name: "author", label: "Author", variant: caption }, { name: "status", label: "Status", variant: badge, labels: { active: "On the shelf", pending: "On loan", inactive: "Lost" } }]
    }
  }

  trait BookFacts = StatBand.traits.StatBandRender -> LibraryView {
    config {
      heading: "The shelf at a glance"
      items: [{ value: "3", label: "books" }, { value: "1", label: "on loan" }]
    }
  }

  page "/library" -> LibraryPage
}
```

<a id="navigate"></a>

## Moving between pages

```clojure
(navigate "/notes")
(navigate "/notes/:id" { id: ?id })
(navigate-back)
```

A button with `href: "/notes"` is a plain link. `navigate` is the effect form, for moving as part of a transition.

<a id="slots"></a>

## Slots

`render-ui` draws into a named slot. `main` is the page body. `modal`, `drawer` and `dock` are overlays: whatever opens them must clear them (`(render-ui modal null)`) on every path out of the state that opened them, and the validator checks that. `toast` shows notices; `floating` mounts on every page.

<a id="next"></a>

## Next

[The closed circuit](../core-concepts/closed-circuit.md) ties events, states and screens together.

---

← [Traits](../core-concepts/traits.md) · [Closed circuit](../core-concepts/closed-circuit.md) → · [Read this page on the site](https://orb.almadar.io/docs/core-concepts/pages)
