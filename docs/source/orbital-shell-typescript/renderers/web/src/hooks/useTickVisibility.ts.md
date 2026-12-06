## What this file is for
Lines: 1-7
This file is a twelve-line hook, useTickVisibility. It answers whether a tick marked visible in the language may fire now: whether its trait group is not off screen. The comment cites a section of the LOLO language definition. It watches the group while mounted so that TraitScopeProvider tracks the group's output.

It imports React's useCallback and useEffect and getTraitPresence from the renderer's core module, whose registry is defined elsewhere.

## The hook
Lines: 8-12
The hook takes a readonly array of trait names and returns a function that returns a boolean. The names are joined into one string with a null character as separator, which cannot appear in a name. That string is a stable dependency, so a new array with the same names does not re-run the effect.

The effect calls getTraitPresence().watch with the names split from the key. watch is expected to return a release function, and returning it from the effect makes React call it on cleanup. The returned callback is built with useCallback on the same key and compares the presence state for the group with the string off-screen, returning true when it is anything else. A tick driver calls this function each time before firing. Which driver uses it is defined elsewhere.

```mermaid
sequenceDiagram
Driver->>useTickVisibility: may fire
useTickVisibility->>TraitPresence: state of group
TraitPresence->>useTickVisibility: on or off screen
useTickVisibility->>Driver: boolean
```
