## What this file is for
Lines: 1-12
This module toggles and checks debug mode for the web renderer, storing the choice in localStorage under the key orbital-debug. It is separate from the logger gate used by the debug file in the same folder. DebugToggleListener is a function type taking a boolean, and listeners is a module-level Set of them.

## Checking and setting debug mode
Lines: 13-45
isDebugEnabled returns false when there is no window, which is the server-side rendering guard, and otherwise compares the stored string to true. localStorage stores strings only, so the value is saved with String of the boolean. setDebugEnabled writes the value and notifies every listener. toggleDebug reads, flips, sets and returns the new value. onDebugToggle adds a listener and returns a function that removes it.

```mermaid
flowchart LR
A[toggleDebug] --> B[isDebugEnabled]
A --> C[setDebugEnabled]
C --> D[localStorage]
C --> E[listeners]
```

## The keyboard shortcut
Lines: 46-62
initDebugShortcut registers a keydown handler on window for Control plus Shift plus D, calls preventDefault and toggles. It returns a cleanup function that removes the same handler reference, which is why the handler is kept in a named constant. With no window, it returns an empty function so the caller can always call the result.

An app shell or debug panel, defined elsewhere, calls initDebugShortcut once and subscribes with onDebugToggle.
