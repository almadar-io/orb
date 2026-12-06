## What this file is for
Lines: 1-23
This file resolves the authored pattern config that a canvas selection points at. Its header says it finds the render-ui node at a pattern id inside a selected transition, or the first match across the orbital's traits when only the orbital is known. The inspector and the canvas selection frame share it. It imports navigatePatternPath and several types from core, renderUiEntriesOf from the core patterns module and createLogger. PatternSelectionAddress is an interface with the orbital name and optional trait name, transition event, source trait, pattern id and pattern type.

## findTransition
Lines: 25-34
findTransition walks from a schema to one transition. It finds the orbital by name in the orbitals array, defaulting to an empty list with the nullish operator, then the inline trait by name, skipping string references, then the trait's state machine, and finally the transition whose event matches. Each step returns null when it fails. The result type is Transition or null, which makes the caller check.

```mermaid
flowchart LR
A[OrbitalSchema] --> B[orbital]
B --> C[trait]
C --> D[stateMachine]
D --> E[Transition]
```

## resolvePatternConfig
Lines: 39-67
resolvePatternConfig returns a PatternNode or null. The pattern id defaults to root. If the address names a trait and event it finds the transition. A local closure tryEffects loops over the render-ui entries of a list of effects, navigates each root with navigatePatternPath, skips a result whose type differs from the requested pattern type, and normalizes a nested props object into a flat node by spreading props first and the other keys after it. The void of the stripped variable marks it as intentionally unused.

## Fast path and fallback
Lines: 69-122
The fast path tries the selected transition's effects. The fallback widens to every trait of the orbital, sorting the traits so the one named by sourceTrait comes first, which avoids collisions where atoms reused across traits share paths. For each non-string trait it reads the state machine from the inline field or from the resolved field of a preprocessed reference, then tries each transition's effects. If nothing matches and a pattern id was given, it logs a warning through a function that builds its payload lazily, since a path mismatch would otherwise quietly show every prop as a dash. It then returns null.

```mermaid
sequenceDiagram
participant Caller
participant Resolve as resolvePatternConfig
participant Effects as tryEffects
Caller->>Resolve: schema and address
Resolve->>Effects: transition effects
Effects-->>Resolve: node or null
Resolve->>Effects: every trait transition
Resolve-->>Caller: node or null
```

## Copy and paste helpers
Lines: 124-150
patternNodeAt returns the node at a path in one transition's render-ui tree exactly as stored, for copy and paste. PATTERN_CLIPBOARD_TYPE is the clipboard type string. parseClipboardPatterns parses text as JSON inside try and catch, accepts either an array or an object with an almadar patterns key, requires a non-empty array, and uses every to check that each element is an object with a string type. It returns the nodes or null. The inspector and canvas code call these helpers, and are defined elsewhere.
