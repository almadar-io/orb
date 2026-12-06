## What this file is for
Lines: 1-85

This file defines RepeatableFormSection, a form block that shows a list of entries and lets the user add, remove and reorder them. The header says it collects things like participants or findings, and that it can record in which state each entry was added, for inspection audit trails. It sits in the web renderer's molecules folder and composes Card, Box, VStack, HStack, Typography, Button and Icon atoms.

RepeatableItem is a type with an id, optional addedInState and addedAt fields, and an index signature, written as a key in square brackets, that allows any other key with a JsonValue or undefined value. An index signature says every property name maps to the same value type, so the explicit fields must fit within it, which is why the optional fields are string or null, both JSON values, and the union includes undefined.

RepeatableFormSectionProps extends A11yProps. It has the section identifier, title, items, and renderItem, a function from an item and an index to a React node. A comment explains how a .lolo file supplies that function. Limits come from minItems and maxItems, and there are flags for reordering and read-only mode, plus onAdd, onRemove and onReorder callbacks and the audit options trackAddedInState, currentState and showAuditInfo. A capabilities tag in the comment lists phrases for tooling.

```mermaid
classDiagram
RepeatableFormSectionProps --> RepeatableItem : items
RepeatableFormSectionProps <|-- A11yProps
RepeatableItem --> JsonValue : fields
```

## Limits and event handlers
Lines: 86-153

The component destructures its props with defaults: minItems zero and maxItems Infinity, which makes the max check always true when unset. It reads the event bus, translation and a locale formatter. Labels fall back to translated defaults with the nullish operator.

safeItems is items or an empty array, a guard for callers that pass nothing. canAdd and canRemove combine the read-only flag with the item count against the maximum and minimum.

handleAdd is a useCallback. It calls onAdd, then builds an EventPayload typed object with the section type and the next index. The type annotation lets it accept extra keys, so when audit tracking is on and a current state exists, it adds addedInState and the current time as an ISO string. It emits UI:SECTION_ADDED with that payload. The event name is a fixed string, not configurable, as the header contract states.

handleRemove calls onRemove and emits UI:SECTION_REMOVED with the section type, index and item id. handleMove is a thin wrapper that forwards to onReorder with optional call syntax, and canReorder needs both the flag and a non-read-only state.

```mermaid
sequenceDiagram
Button->>handleAdd: onClick
handleAdd->>onAdd: call
handleAdd->>eventBus: emit UI SECTION_ADDED
```

## Rendering the list
Lines: 154-266

The root is a VStack. The header shows the title and a count that includes the maximum only when it is finite, using a template string and a check against Infinity. An add button appears when canAdd is true.

When there are no items, an empty-state Card shows the message and a primary add button. Otherwise each item is a Card keyed by the item id, not the index, which keeps React's identity right when items are reordered or removed.

Inside each card, optional audit info is shown when enabled and the item has an addedInState or addedAt value. The date is formatted with toLocaleString using the locale from useFormatLocale. Reorder buttons are shown when allowed and disabled at the ends of the list, and they call handleMove with index plus or minus one. The item itself is drawn by calling renderItem with the item and index, and a trash Button calls handleRemove when canRemove is true.

```mermaid
flowchart TD
A[safeItems] --> B[Card]
B --> C[renderItem]
B --> D[handleMove]
B --> E[handleRemove]
```

## Minimum warning and the crate
Lines: 267-279

If the list is shorter than minItems, a warning line is shown, with a separate translation for exactly one so singular text reads correctly, and a count-based one otherwise.

The component is exported by name with a displayName. Callers are defined elsewhere, and the listeners of the SECTION_ADDED and SECTION_REMOVED events live in traits not shown in this file.
