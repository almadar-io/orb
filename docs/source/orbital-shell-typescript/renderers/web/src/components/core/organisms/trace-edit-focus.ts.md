## What this file is for
Lines: 1-17

This module defines the selection contract for contextual edits in the trace chat bar. The header explains the flow: when a user picks an element on the canvas, the canvas emits a UI:ELEMENT_SELECTED event on the event bus carrying an EditFocus. This file names the event and narrows the bus payload back into a typed EditFocus so that the ChatBar can show a focus chip. It depends only on core types, and the code that builds the focus from the DOM lives at the emitting canvas, not here.

The imports are four types from the core package: EditFocus, EditFocusLevel, EventPayload and EventPayloadValue. They are type-only imports, so nothing from core is loaded at run time.

## Constants and small guards
Lines: 18-46

ELEMENT_SELECTED_EVENT is an exported string constant with the full bus key. Sharing one constant means the emitter and the listener cannot drift apart by a typo.

EDIT_FOCUS_LEVELS is a ReadonlySet of the seven allowed level names: node, slot, field, effect, trait, page and orbital. A set gives constant time membership tests.

asString returns a value only if it is a string, using typeof. asLevel accepts a value and returns it as an EditFocusLevel only when it is a string present in the set, and otherwise falls back to node. The cast in it is safe because the set check just proved the string is one of the allowed names, and it is the one place the code states that fact to the compiler.

isEventPayload is a type guard with the return type v is EventPayload. It rules out null, undefined, non-objects, arrays and dates, which leaves a plain object payload.

## Parsing the payload
Lines: 48-78

parseEditFocus is the exported function. It takes a payload value that may be undefined and returns an EditFocus or null. If the value is not a plain object it returns null. It then reads the orbital with asString and returns null if it is missing or empty, so an orbital is the one required piece of a focus.

It builds the focus object with the level, the orbital and a label that falls back to the orbital name. Then for each optional field (trait, transition, state, slot, path, patternType, entity and source) it reads a string and sets the field only if present. Assigning only defined values keeps absent fields out of the object, which matters under strict optional property settings.

```mermaid
flowchart LR
A[Bus payload] --> B[isEventPayload]
B --> C[parseEditFocus]
C --> D[EditFocus or null]
```

How the crate uses it: the organisms index re-exports ELEMENT_SELECTED_EVENT and parseEditFocus. ChatBar, a sibling organism not shown in this file, is the consumer named in the header.
