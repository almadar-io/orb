## What this file is for
Lines: 1-31
This file defines useCodeCompletion, a hook for assisted editing in an editable code block. A CodeCompletionProvider, a function from the codeCompletion library, answers what may follow the caret using the language's own tables; the header gives orb complete for the lolo language as an example. The editor offers the answer and inserts the chosen candidate in place of the typed prefix. It is the plain list based sibling of the model assisted hook.

The imports are React hooks and types, and two types from the codeCompletion library, with three types re-exported. applyCompletion is a pure function: it clamps the offset with Math.min, computes the start by subtracting the prefix length and clamping at zero with Math.max, and returns the new code, built with slice, and the caret after the inserted label. REQUEST_DEBOUNCE_MS is 120, and NAVIGATION_KEYS lists keys that should not trigger a request, including Enter.

Offer is a local interface holding the result, the offset and the code the candidates were computed for, so a stale offer can be detected when the text moves on.

## State type
Lines: 33-44
CodeCompletionState lists the offer or null, the selected index, a function isNarrowed that is current before the next render, key handlers where onKeyDown returns a boolean saying the key was consumed, accept and dismiss.

```mermaid
flowchart LR
A[provider] --> B[ask]
B --> C[offer]
C --> D[accept]
D --> E[applyCompletion]
```

## Asking, accepting and dismissing
Lines: 46-92
The hook keeps state for the offer and selected index, and refs for a narrowed flag, a counter named latest and a timer. A cleanup effect clears the timer. ask reads the textarea, increments the counter to make an id, calls the provider with the code and caret offset, and ignores results whose id is not the latest. A result with candidates becomes an offer, and the narrowed flag records whether a typed prefix exists. dismiss increments the counter to invalidate pending answers and clears state. accept checks that the text still matches the offer, otherwise dismisses, then applies the completion and calls the caller's apply.

## Keys
Lines: 94-134
onKeyUp ignores navigation keys and modifier combos, drops a stale offer, and schedules ask after the debounce. onKeyDown handles Ctrl-Space by asking at once, Arrow keys by moving the selected index with modular arithmetic so it wraps, Tab by accepting the highlighted candidate when the offer is still fresh, and Escape by dismissing. The hook returns the state, selection, the narrowed reader and handlers.

The code block component, defined elsewhere, uses both this hook and the assist hook. Its askOnPause argument to the assist hook is likely what isNarrowed feeds, though that wiring is not shown in this file.
