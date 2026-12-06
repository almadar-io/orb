## What this file is for
Lines: 1-28
This file holds useKeyboardRouter, the single place where UI:KEY events are emitted in the web renderer. The long comment sets out its contract. Every keydown is routed through a table the caller owns, keyed by editor id or by the literal shell for chrome-level bindings. Which entry applies depends on which editor is focused, and focus is learned only from the editors' own reports to EditorFocusContext, never from document.activeElement or a DOM attribute lookup.

A key is default-prevented only if the focused target's entry lists it, either as the bare event key or as a chord. The mode field is informational. The comment records a past bug where an entry with mode any and no keys captured every key, blocking typing in plain inputs.

Imports are useEffect and useRef from React, useEventBus from the core module, and useEditorFocus from the providers folder, whose internals are defined elsewhere.

## The data types
Lines: 30-47
KeyCaptureEntry holds a mode string and keys as a ReadonlySet of strings. KeyCaptureTable is a Readonly record from target name to entry. Readonly and ReadonlySet are type-level only: they stop the code from writing, with no runtime cost. EditorKeyEvent is the payload shape emitted on the bus: the editor id, key, code, four modifier booleans and a repeat flag.

## Merging capture tables
Lines: 49-73
mergeCaptureTables combines many tables into one, per target. It walks each table with Object.entries and a destructured pair. If the target is new, it stores a copy of the entry, copying the set with new Set so the input is not mutated. If it exists, it adds each key to the existing set, which makes the keys a union.

The mode rule is stated in the doc comment: any wins; the same mode stays; otherwise the distinct modes are split on the pipe, merged through a Set, sorted and joined again. The function is pure and deterministic, so the same inputs give the same table.

## Spelling a chord
Lines: 75-84
keyChord takes a Pick of KeyboardEvent, a mapped type that selects five fields, so tests can pass plain objects. It pushes Control, Alt, Shift and Meta in that fixed order, when held, then the key, and joins with plus signs. The fixed order is what makes a lookup in a set of strings reliable.

```mermaid
flowchart LR
A[KeyCaptureTable] --> B[mergeCaptureTables]
C[keyboard event] --> D[keyChord]
B --> E[useKeyboardRouter]
D --> E
```

## The hook
Lines: 86-138
UseKeyboardRouterOptions has the table, an optional event name that defaults to KEY, and an enabled flag that defaults to true. The hook keeps the table in a ref that is reassigned during render, so the keydown handler always reads the newest table without re-attaching the listener.

The effect adds a keydown listener to window with capture set to true, so it sees events before targets do. The handler ignores IME composition events. It picks the target as the focused editor or shell, looks up the entry, and sets captured when the entry lists the bare key or the chord. If captured it calls preventDefault. It always emits UI:KEY with an EditorKeyEvent. The satisfies operator checks the object against the type without widening it.

Every key press is emitted, captured or not; only prevention depends on the table. Other renderer code that listens for UI:KEY and which plugins build tables are defined elsewhere.
