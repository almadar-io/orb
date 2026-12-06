## What this file is for
Lines: 1-24

GuardsPanel is the debugger tab that shows the history of guard evaluations. A guard is the condition on a transition, and each evaluation records the expression, its inputs and whether it passed. The header says the panel reuses the component library's atoms and molecules.

The imports are the GuardEvaluation type from a lib registry, Accordion, Badge, Typography, Stack, ButtonGroup, Button and EmptyState, and the translation hook. GuardsPanelProps holds the list of evaluations.

## State, counts and filtering
Lines: 22-53

GuardsPanel gets the translation function and locale and a filter in useState, typed as a union of three string literals, so any other value is a compile error. If there are no guards it returns an EmptyState.

The passed count is the length of a filtered list, and the failed count is the total minus passed. The filtered list is computed with useMemo, which branches on the filter. One thing worth noting for a Rust reader used to the borrow checker catching misuse: in React, hooks must be called in the same order on every render, and here the useMemo call comes after the early return for the empty case. The list can change between empty and non-empty across renders, which would change the number of hooks called. The other tabs in this folder call their hooks before returning early. This file is a place where that rule is not followed.

formatTime builds a time of day with toLocaleTimeString in the current locale and a 24 hour clock.

## Accordion items
Lines: 55-96

accordionItems takes the last fifty filtered guards, reverses them so the newest comes first, and maps each into an object with an id, a header and a content part. The header has a green or red Badge with a check mark or cross, the guard name, either a from and to pair when the context type is transition or the tick name otherwise, and the time.

The context is a tagged value with a type field, so the code reads different fields depending on the type. The content shows the guard expression in a code element, the inputs as indented JSON in a pre element, and the name of the trait.

```mermaid
flowchart LR
A[guards prop] --> B[filter]
B --> C[last 50 reversed]
C --> D[Accordion items]
```

## Layout
Lines: 98-128

The returned div has a stats row, with a passed badge and a failed badge, and a ButtonGroup of three filter buttons, where the active one uses the primary variant. Below is a scrolling container with the Accordion. The file ends by setting displayName.

How the crate uses it: RuntimeDebugger imports it directly for the guards tab and counts failed evaluations for that tab's badge, using the data from useDebugData.
