## What this file is for
Lines: 1-19

This ESLint rule is the inverse of the data-state rule, aimed at game organisms. It is a suggestion, not a problem: it warns when a game organism uses useState for something that does not look rendering-only, such as hover, camera or animation state. Game logic state should live in a hook. The file imports isStoryFile from the helpers module, defined elsewhere.

A local function, isGameOrganism, tests the filename with a regular expression for an organisms/game path segment. The meta uses type suggestion and one message, nonRenderingState, with a stateName placeholder.

## The allow pattern
Lines: 20-24

create reads the filename and returns an empty visitor unless the file is a game organism and not a story. RENDERING_ONLY_PATTERN is a long case-insensitive regular expression of allowed prefixes: hover, isDrag, tooltip, viewport, phase, visible, flash, canvas, camera, animate, scroll, zoom, pan, cursor, highlight, opacity, offset, position, scale, rotation and more. Here the pattern is an allow list, whereas in the data-state rule it is a deny list.

```mermaid
flowchart LR
A[filename] --> B[game organism]
B --> C[RENDERING_ONLY_PATTERN]
C --> D[VariableDeclarator]
```

## The visitor
Lines: 26-47

The VariableDeclarator visitor checks for const array-pattern equals a useState call with an Identifier first element. It reads that name and, if it does not match the allow pattern, reports nonRenderingState with the name. Optional chaining guards against missing fields. The module exports the rule, and the plugin index, defined elsewhere, registers it.

```mermaid
flowchart LR
A[useState name] --> B[allowed prefix]
B -->|no| C[nonRenderingState]
```
