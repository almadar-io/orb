## What this file is for
Lines: 1-31
ChangeList is a molecule that lists what changed in a version, in plain language: one card for each added, modified or removed item, with before and after text for a modification. The imports bring in EventEmit, EventPayloadValue and A11yProps from @almadar/core and many atoms from the core barrel.

ChangeType is a union of added, modified and removed. ChangeListItem has a type, a title and optional description, before and after strings.

## The props
Lines: 32-43
ChangeListProps extends A11yProps. A JSDoc tag, @capabilities, lists phrases such as change summary and release notes list, which discovery tools read. The changes prop accepts a typed readonly list or EventPayloadValue, the loose JSON shape that arrives from a render-ui binding, so the same component works for direct callers and for bindings. inspectEvent is an EventEmit with a payload of title and type.

```mermaid
classDiagram
ChangeListProps --|> A11yProps
ChangeListProps --> ChangeListItem : changes
ChangeListItem --> ChangeType : type
ChangeListProps --> EventEmit : inspectEvent
```

## Narrowing loose data
Lines: 45-64
TYPE_STYLE is a Record<ChangeType, ...> that maps each type to an icon name, a Badge variant and a text colour class. Because the keys are a union, adding a change type forces a style.

isChangeListItem is a type guard with the predicate value is ChangeListItem. It checks that the value is a non-null, non-array object, that title is a string, and that type is one of the three names. The in operator checks that a key exists before reading it, which lets TypeScript narrow the type safely. toItems returns an empty list if the value is not an array, and otherwise loops with for of and keeps only items that pass the guard. Bad entries are dropped silently, not thrown on.

## The component
Lines: 66-126
ChangeList reads the translate function and the event bus and normalises its input with toItems. When there are no items it renders a muted empty message with a data-testid. Otherwise it maps each change to a Card inside a VStack. Each card shows an icon coloured by type, a truncated title and a Badge with a translated label built from a template string, changeList plus the type.

A description appears when present. For a modified item with a before or after text, two boxes sit side by side: the before box has an error tint and the after box a success tint, each with a label and monospace text that keeps whitespace. When inspectEvent is set, a ghost Button emits UI: plus the event name with the title and the type. The key of each card combines the title and index, so duplicate titles still get unique keys.

```mermaid
flowchart LR
A[changes prop] --> B[toItems]
B --> C[isChangeListItem]
C --> D[Card per item]
D --> E[Inspect Button]
```

## How the rest of the crate uses it
Lines: 128-128
displayName is set at the end. Version history screens mount ChangeList with data from a trait, and a trait handles the inspect event. The Card, Badge and event bus are defined elsewhere.
