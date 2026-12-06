## What this file is for
Lines: 1-36

DocumentDetails is a React molecule in the web renderer of the TypeScript shell. It draws a compact bordered card that lists a record's metadata, meant to sit in a rail beside the document's writing surface. Each property edits in place and commits as soon as it changes.

The file starts with a use client directive, which marks it as client-side code for bundlers that split server and client components. It then imports types from the core package, helpers from the renderer's own core barrel, and two small library functions, getNestedValue and relationLabel. The card never talks to the kernel directly. It only emits events on an event bus, and the host decides what to do with them.

## Field and props types
Lines: 37-95

DocumentDetailsField is an interface that describes one row: a name or a key alias, a label or header alias, an optional icon, a kind, select options, a labels map, a display format, and a type injected by the display fields contract. The kind is a string literal union of text, boolean, select, readonly and image. A literal union lets the compiler reject any other string, and later a switch or chain of checks can be exhaustive over it.

DocumentDetailsProps extends A11yProps and adds the entity, the fields list, and three events. Events are typed with EventEmit, a generic type from core that carries the payload shape. metaCommitEvent carries an id and a patch record, and relationEvent carries a field, id and name. The comment block above the props holds tags such as capabilities and fieldsContract, which other tools read as metadata. Many props are optional, so the component must handle each being undefined.

Two helpers follow. renderIconInput accepts an IconInput that is either a string name or a component and picks the matching Icon props. fieldName falls back from name to key to an empty string using the nullish coalescing operator.

```mermaid
classDiagram
DocumentDetailsProps --> DocumentDetailsField : fields
DocumentDetailsProps --> EntityRow : entity
DocumentDetailsProps --> EventEmit : events
DocumentDetailsField --> IconInput : icon
```

## Inferring how a field edits
Lines: 96-116

relationId takes a FieldValue and returns the id to route on. It narrows the type step by step: not null, an object, not an array, not a Date. After those checks TypeScript lets the code read the id property. This is control flow narrowing, where each test shrinks the set of possible types inside the branch.

fieldKind returns an explicit kind if the field has one, and otherwise infers it in a fixed order: an image type, a non-empty options list means select, a boolean value or boolean format means boolean, an array or relation shaped value means readonly, and everything else is text. The return type NonNullable of the kind property removes undefined from the optional union, so callers always get a real kind.

## The component and its commit paths
Lines: 117-171

DocumentDetails destructures its props and keeps the rest to pass to the DOM. It reads the event bus, the translate function and the format context through hooks, and holds one piece of state with useState: a draft, which is either null or a name and value pair. Only one text field can be mid-edit at a time.

The component returns null when no field has a name. That early return comes after the hooks run, which keeps the order of hooks stable on every render, as React requires.

commitField is a closure that clears the draft and emits the event only when a commit event exists and the value changed. The emitted name is built as UI followed by the event name, and the payload holds the record id and a patch with the id and the one changed field. A computed property key writes the field name into the patch object.

relationChip builds a Badge for a relation value. Without relationEvent it is a plain badge. With it, the badge becomes a button with role, tab index, a click handler and a keyboard handler for Enter and Space, so keyboard users can follow the link too.

## Rendering each kind of value
Lines: 172-283

renderValue chooses the widget for a field by its kind. Image shows a lazy loaded thumbnail, or a dash when there is no URL. Boolean shows a Switch whose onChange commits at once. Select shows a Select built from the options, mapping each through valueLabelFor to apply the labels map. Both are disabled when no commit event is wired, so an un-wired card is read only.

The readonly branch also handles the case where no commit event exists. Arrays become a wrapped row of relation chips, a relation shaped single value becomes one chip, and anything else goes through formatValue with the format and the format context.

The editable text branch has two states. While the draft names this field, an Input is shown. Enter or blur commits the trimmed text and Escape cancels. Otherwise a Box shows the value like text, and clicking it or pressing Enter or Space starts a draft. This is a controlled input, where React state is the single source of the displayed value.

```mermaid
stateDiagram-v2
Display --> Editing : click or Enter
Editing --> Display : Escape
Editing --> Committed : blur or Enter
Committed --> Display : event emitted
```

## The card and how the crate uses it
Lines: 284-309

The returned tree is a bordered Card holding a small uppercase title, which falls back to a translated Details string, and one stacked row per field: an optional icon and muted label over the value. domPassthrough filters the leftover props so only safe DOM attributes reach the card.

This file is exported from the molecules folder and is used by the renderer when a pattern asks for a document settings card. The pattern machinery that maps a pattern to this component, and the hosts that handle its events, are defined elsewhere. The partner component is DocumentPanel, which holds the writing surface this card sits beside.
