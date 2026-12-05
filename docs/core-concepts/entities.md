<!-- Generated from the Orb site docs (/docs/core-concepts/entities) by orb-docs-markdown. Edit the page's .lolo source, not this file. -->

# Entities

The data an orbital owns, where it is stored, and who may read or change it.

An entity is the data an orbital owns. Every orbital declares exactly one primary entity; a second or third `entity` block becomes an auxiliary entity of the same orbital. Traits bind to an entity with `->`, and read and write it through `@entity`.

<a id="fields"></a>

## Declaring fields

```clojure
entity Invoice [persistent: invoices] {
  id : string!
  client : string!
  amount : money = 0
  status : "draft" | "sent" | "paid" = draft
  dueOn : date
}
```

- `!` marks a required field, `?` a nullable one.
- `= value` sets a default. Defaults are expressions; `= now` stamps the creation time.
- `"a" | "b" | "c"` is a closed vocabulary: setting any other value is a validation error.

The types are the usual primitives (`string`, `number`, `int`, `boolean`, `date`, `timestamp`) plus refinements that render and validate better: `money`, `email`, `url`, `phone`, `file`, `duration`, `icon`.

<a id="persistence"></a>

## Where the data lives

The tag in brackets says where rows are kept:

| Tag | Meaning |
|---|---|
| `[runtime]` | In memory, for the life of the page. View state, counters, wizards. |
| `[persistent: invoices]` | Stored rows in the named collection, read with `fetch` and written with `persist`. |
| `[persistent: invoices, browser]` | Stored rows that live in the viewer's browser (IndexedDB). The app needs no server. |
| `[runtime, shared]` | One frame shared by every trait bound to the entity, within one viewer's session. |
| `[persistent: people, identity]` | This entity is the shape of the signed-in viewer, `@user`. |

A trait's `@entity` is its entity's defaults, then the stored row it is bound to (if any), then its own frame, the view state that `(set @entity.x v)` writes. Two traits on the same non-shared entity never see each other's writes; mark the entity `shared` when they should.

<a id="instances"></a>

## Seeding rows

A browser-stored entity can start with rows. `instances` writes them out, and each row is type-checked against the fields:

▶ This example runs live on the site: [try it there](https://orb.almadar.io/docs/core-concepts/entities)

The program above as state machines, one per trait: each box is a state, each arrow an event that moves it, and the icons on an arrow are the effects that event runs. A ◇ on an arrow is a guard; hover it to read the check. [How to read AVL](../reference/avl.md)

`std-orb-docex-notes.lolo`

```clojure
app std-orb-docex-notes [
  version: "1.0.0",
  description: "std-orb-docex-notes — a stored list with a form: the list loads on mount, the form saves a new note, and a listens route reloads the list."
]
orbital NotesOrbital {
  entity Note [persistent: docex_notes, browser] {
    id : string!
    title : string!
    body : string = ""
    instances [
      { id: "N-1", title: "Read about the closed circuit", body: "Event, guard, transition, effects, UI." },
      { id: "N-2", title: "Run orb validate", body: "Zero errors and zero warnings is the bar." }
    ]
  }

  trait NoteList -> Note [client] {
    initial: loading

    state loading {
      INIT -> loading
        (fetch Note { emit: { success: NotesLoaded, failure: NotesFailed } })
        (render-ui main { type: skeleton, variant: list, rows: 2 })
      NotesLoaded -> ready
        (emit MOVED { event: "NotesLoaded" })
        (render-ui main { type: data-list, entity: ?data, fields: [{ name: "title", label: "Title", variant: h3 }, { name: "body", label: "Note", variant: body }], emptyTitle: "No notes yet", emptyDescription: "Add one with the form.", emptyIcon: "file-text" })
      NotesFailed -> ready
        (emit MOVED { event: "NotesFailed" })
        (render-ui main { type: alert, variant: error, message: ?error })
    }

    state ready {
      RELOAD -> loading
        (emit MOVED { event: "RELOAD" })
        (fetch Note { emit: { success: NotesLoaded, failure: NotesFailed } })
    }

    emits {
      NotesLoaded {
        data : [Note]!
      }
      NotesFailed {
        error : string
      }
      MOVED -> external {
        event : string!
      }
        @description "Each move names the event it took, so the diagram beside the demo can follow it."
    }

    listens {
      NoteForm.NOTE_SAVED -> RELOAD
    }
  }

  trait NoteForm -> Note [client] {
    initial: editing

    state editing {
      INIT -> editing
        (render-ui main { type: form-section, fields: [{ name: "title", label: "title" }, { name: "body", label: "body" }], submitEvent: SAVE, mode: create, entity: {} })
      SAVE -> editing
        (emit MOVED { event: "SAVE" })
        (persist create Note ?data)
        (emit NOTE_SAVED)
        (render-ui main { type: form-section, fields: [{ name: "title", label: "title" }, { name: "body", label: "body" }], submitEvent: SAVE, mode: create, entity: {} })
    }

    emits {
      NOTE_SAVED
        @description "A note was stored."
      MOVED -> external {
        event : string!
      }
        @description "Each move names the event it took, so the diagram beside the demo can follow it."
    }

    listens {
      SAVE {
        data : @entity!
      }
    }
  }

  trait NotesStage -> Note [client] {
    initial: idle

    state idle {
      INIT -> idle
        (render-ui main { type: stack, direction: vertical, gap: lg, children: [@trait.NoteList, @trait.NoteForm] })
    }
  }

  page "/notes" -> NotesStage
}
```

What happens when **SAVE** fires:

▶ This example runs live on the site: [try it there](https://orb.almadar.io/docs/core-concepts/entities)

How the traits talk to each other, in order:

```mermaid
sequenceDiagram
  actor U as User
  participant NoteForm
  participant NoteList
  U->>NoteForm: SAVE
  NoteForm->>NoteForm: persist create Note
  NoteForm-)NoteList: NOTE_SAVED → RELOAD
  NoteList->>NoteList: fetch Note
  NoteList->>NoteList: NotesLoaded → ready
  NoteList->>U: render-ui main
```

Rows are seeded once, into an empty store, and never over rows the viewer already has. A program that declares `locales: [en, ar, sl]` can seed each language separately with `instances ar [ … ]` and `instances sl [ … ]`; see [localization](../core-concepts/localization.md).

<a id="fetch-persist"></a>

## Reading and writing

```clojure
(fetch Note { emit: { success: NotesLoaded, failure: NotesFailed } })
(fetch Note { id: ?id })
(fetch Note { filter: ["=", (object/get @entity status), "open"], limit: 20 })
(persist create Note ?data)
(persist update Note (object/merge ?row { done: true }))
(persist delete Note ?id)
```

`fetch` loads rows and reports through the events in `emit`; without them nothing observes the load. Both result events are declared in the trait's `emits`. Inside a `filter`, `(object/get @entity field)` is the row being tested; a bare `@entity.field` is the trait's own frame.

<a id="relations"></a>

## Relations

Typing a field as another entity creates a relation: `customerId : Customer` (one) or `attendees : [Person]` (many). `(fetch Order { include: ["customerId"] })` hydrates it. `T.f` names the type of a field of another entity, so `tagId : Tag.id!` is a string that is known to hold a tag's id.

<a id="policies"></a>

## Who may read and write

Access policies sit at the top of the entity body and are enforced once, at the data layer, for every trait bound to the entity:

```clojure
entity Session [persistent: sessions] {
  @read (or ["=", @user.role, "manager"] ["=", (object/get @entity trainerId), @user.id])
  @update ["=", (object/get @entity trainerId), @user.id]
  @delete none "sessions are archived, never deleted"
  trainerId : Person
  title : string!
}
```

`@user` is the viewer; `@entity` is the row in question. No policy means everyone may perform that operation; `none "reason"` records a deliberate omission. Policies protect data. What a screen shows or hides is written explicitly in the program, with guards.

<a id="next"></a>

## Next

[Traits](../core-concepts/traits.md) are the state machines that read and change entities.

---

← [Project structure](../getting-started/project-structure.md) · [Traits](../core-concepts/traits.md) → · [Read this page on the site](https://orb.almadar.io/docs/core-concepts/entities)
