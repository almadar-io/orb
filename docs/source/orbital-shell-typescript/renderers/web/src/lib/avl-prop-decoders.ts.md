## What this file is for
Lines: 1-21
This file holds typed decoders for the rich props of the AVL components. The header explains the problem: a value coming from a .lolo program arrives as an EventPayloadValue, a loosely typed JSON-like union, and it must be turned into the component's declared type. The decoders check it field by field so the compiled app needs no cast. Pattern configs go through core's PatternObjectSchema, and guards go through SExprDataSchema.

It imports the two schemas from core, several types, and types from the preview converter, the theme, selection geometry and two component files. Three constants list the allowed state roles, statuses and edit focus levels. The statuses array uses as const, which makes it a readonly tuple of literals.

fail takes a description and returns the type never, meaning it never returns normally. It throws an Error that starts with Invalid AVL prop value. Because of never, the compiler knows code after a failing check is reached only on success.

## Narrowing helpers
Lines: 23-80
isList is a type guard: its return type value is EventPayloadValue[] tells the compiler that a true result narrows the type. record accepts an object and rejects null, undefined, non-objects and lists, calling fail otherwise, and returns the narrowed value. list does the same for arrays. str reads a key and requires a string. optStr returns undefined for a missing or null value and requires a string otherwise. num and optNum do the same for numbers. optStrList maps a list and requires every item to be a string.

oneOf is generic over T extends string. It reads an optional string, finds it in the allowed list with find, and returns the matching element, which has type T, so the string is proven to be one of the allowed values without a cast. A failure names the allowed values.

## Decoding nodes
Lines: 82-136
renderUIEntry decodes a slot and a pattern, parsing the pattern with the core schema. eventSource decodes an event source: event, pattern type, optional label, path and position hint, and an optional list of payload fields, each with a name, a type and an optional required boolean that must be a boolean when present.

decodePreviewNodeData validates a node of the canvas preview. It reads the card label as one of the single value screen, builds a PreviewNodeData with each field decoded by the helper matching its type, maps the patterns and event sources through their decoders, and handles the guard as undefined, null or a parsed expression with a nested conditional.

```mermaid
flowchart LR
A[EventPayloadValue] --> B[record]
B --> C[str and num helpers]
C --> D[PreviewNodeData]
```

## Selection and placement
Lines: 138-202
offsetInParent decodes six numbers. editFocus decodes an edit focus: a level that must be one of the allowed levels, an orbital string, and several optional strings, plus a required label. If the level is missing it fails, which also narrows the type.

decodeSelectedPattern builds a SelectedPattern: the pattern type, an optional id, the node data through decodePreviewNodeData, an optional source trait, an optional rectangle decoded by an immediately invoked arrow function, an optional list of strings, an offset, a focus and a list of elements. decodeNodePlacements validates a record of node positions: it loops over the entries with Object.entries, decodes each as an object with x, y and an optional width, and returns the new record. The AVL components elsewhere call these decoders on the props the compiled app passes in; the decoded types are defined in the files imported at the top.
