<!-- Generated from the Orb site docs (/docs/core-concepts/entities) by orb-docs-markdown. Edit the page's .lolo source, not this file. -->

# Entities

The data an orbital owns, where it is stored, and who may read or change it.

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

<a id="instances"></a>

## Seeding rows

A browser-stored entity can start with rows. `instances` writes them out, and each row is type-checked against the fields:

▶ This example runs live on the site: [try it there](https://orb.almadar.io/docs/core-concepts/entities)

The program above as state machines, one per trait: each box is a state, each arrow an event that moves it, and the icons on an arrow are the effects that event runs. A ◇ on an arrow is a guard; hover it to read the check. [How to read AVL](../reference/avl.md)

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

<a id="relations"></a>

## Relations

Typing a field as another entity creates a relation: `customerId : Customer` (one) or `attendees : [Person]` (many). `(fetch Order { include: ["customerId"] })` hydrates it. `T.f` names the type of a field of another entity, so `tagId : Tag.id!` is a string that is known to hold a tag's id.

<a id="policies"></a>

## Who may read and write

Access policies sit at the top of the entity body and are enforced once, at the data layer, for every trait bound to the entity:

<a id="next"></a>

## Next

[Traits](../core-concepts/traits.md) are the state machines that read and change entities.

---

← [Project structure](../getting-started/project-structure.md) · [Traits](../core-concepts/traits.md) → · [Read this page on the site](https://orb.almadar.io/docs/core-concepts/entities)
