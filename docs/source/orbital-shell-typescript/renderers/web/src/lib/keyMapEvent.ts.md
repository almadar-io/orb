## What this file is for
Lines: 1-3
This file maps keyboard events to named events of the Orbital runtime. It imports the type EventKey from core and defines KeyMap as a Record from string to EventKey. A Record type is an object type with arbitrary string keys and one value type. The keys are key codes such as KeyW, optionally with modifier prefixes, and the values name the event to dispatch.

## Editable targets and key codes
Lines: 5-21
isEditableTarget decides whether a keystroke belongs to a text field. It first narrows the target with an instanceof check against HTMLElement, which both rejects null and lets the compiler treat the value as an element. It then returns true for input, textarea and select tags, for content-editable elements, and, because jsdom implements neither getter, for the contenteditable attribute values empty, true and plaintext-only.

keyMapCode starts from the event's code and prefixes it. Alt adds Alt+, shift adds Shift+, and meta or control adds Mod+. Since the prefixes are applied in that order, a combination reads with Mod outermost, then Shift, then Alt.

```mermaid
flowchart LR
A[KeyboardEvent] --> B[keyMapCode]
A --> C[isEditableTarget]
B --> D[resolveKeyMapEvent]
C --> D
```

## Resolving an event
Lines: 23-29
resolveKeyMapEvent takes an optional map and a keyboard event and returns an EventKey or undefined. It returns undefined when the map is missing or the target is editable, so typing in a field never routes. Otherwise it looks up the modified code first and falls back to the bare code with the nullish coalescing operator, which uses the right side only when the left is null or undefined. The doc comment explains the effect: a modified entry wins, and a bare entry still fires under modifiers it never declared, so existing boards keep their bindings.

Game and board components in the renderer call this function from their key handlers. Those callers are defined elsewhere.
