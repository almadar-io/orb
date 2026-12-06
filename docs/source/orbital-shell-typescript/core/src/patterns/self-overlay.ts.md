## What this file is for
Lines: 1-8
This tiny file exports one constant, SELF_OVERLAY_PATTERN_TYPES, in the patterns folder of the TypeScript shell's core package. It names the pattern types that paint their own backdrop and chrome: modal, confirm-dialog and drawer.

The doc comment says this is the single owner of that list. The UI slot layer and the wiring lint both consult it instead of keeping private copies. When one of these patterns is rendered into a modal or drawer slot it paints bare. Every other pattern gets the slot shell, whose close control (X, Escape or overlay click) emits CLOSE or CANCEL.

```mermaid
flowchart LR
A[Pattern type] -->|in set| B[Paints bare]
A -->|not in set| C[Slot shell]
```

## The set type
Lines: 8-8
The constant is typed as a ReadonlySet of string and built with new Set from an array of three strings. ReadonlySet exposes only reading methods such as has, so consumers cannot add or remove entries. A set gives constant-time membership checks. The consumers themselves live in other files.
