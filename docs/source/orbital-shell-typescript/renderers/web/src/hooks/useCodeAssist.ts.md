## What this file is for
Lines: 1-37
This file defines useCodeAssist, a hook for model assisted editing in an editable code block. A CodeAssistProvider, a function defined in the codeAssist library, answers what should come next, either as a completion at the caret, asked after a pause or on Ctrl-Space, or as fixes for the file's problems, asked with Cmd or Ctrl and a period. The answers are suggested edits. Tab accepts the next one, Cmd or Ctrl with Enter accepts all, and Escape dismisses.

The imports take React hooks, the React types and helper functions and types from the codeAssist library: applySuggestions, orderSuggestions, remapSuggestions, singleChange and the provider, request, result and suggestion types. Three types are re-exported with export type. IDLE_MS is 600 milliseconds, and NAVIGATION_KEYS is a Set of keys that must not start a request.

CodeAssistState is the returned interface. It holds the pending suggestions in Tab order, a note, an atCaret flag, an asking marker typed by an indexed access, CodeAssistRequest with the key kind, which reads the type of that field, and handlers. The key handler returns a boolean saying whether it consumed the key.

## State, request and dismiss
Lines: 39-93
The hook takes the provider, a textarea ref, an apply callback and an optional askOnPause function with a default that returns true. State holds suggestions, note, asking and atCaret. Refs hold a counter named latest, a timer and a mirror of the suggestions, which is reassigned on each render so callbacks read current values.

A cleanup effect clears the timer on unmount. set updates both the ref and state. request reads the textarea, returns without a provider, clears the timer and takes the next number from the counter as an id. It builds a request from the textarea's value and selection start, and calls the provider. When the promise settles, the id is compared with latest, so an older answer is dropped, and the answer is also dropped if the text changed meanwhile. Otherwise suggestions are ordered by the caret offset. Rejections only clear the asking marker for the current id. dismiss bumps the counter, which invalidates any answer in flight, clears the timer and resets state.

## Accepting suggestions
Lines: 95-123
commit applies chosen suggestions to the textarea's value with applySuggestions, then remaps the remaining ones through each applied edit, in descending position order so earlier offsets stay valid, bumps the counter and calls apply with the new code and caret. accept commits one and keeps the rest; acceptAll commits everything. onEdited compares the previous and new values with singleChange and remaps pending suggestions when the edit was one change. onCaretMoved drops an at caret completion when the caret leaves its position.

```mermaid
sequenceDiagram
participant E as Editor
participant H as useCodeAssist
participant P as Provider
E->>H: key up then idle
H->>P: request complete
P-->>H: suggestions
H-->>E: ghost text
```

## Key handling
Lines: 125-165
onKeyUp ignores navigation keys and modifier combos, and otherwise sets a timer for the idle delay that asks for a completion if askOnPause allows. onKeyDown starts a fix request on the modifier and period combination and consumes it, starts a completion on Ctrl-Space without consuming it, and, when suggestions are pending, accepts the first on Tab without Shift, accepts all on the modifier with Enter, and dismisses on Escape. The hook returns the state and the handlers in one object.

```mermaid
stateDiagram-v2
[*] --> Idle
Idle --> Asking : pause or shortcut
Asking --> Pending : answer matches text
Pending --> Idle : accept or dismiss
```

The code block component, defined elsewhere, calls this hook and passes its provider and textarea ref. The library functions that order and remap suggestions are defined in the codeAssist file.
