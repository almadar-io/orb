## What this file is for
Lines: 1-45
This file makes non button surfaces such as a card, row or cell behave as operable controls, following the WAI-ARIA button pattern. The helpers return props objects, and return nothing when no handler is given, so a surface becomes a control only when it declares an action. They are plain functions, not hooks, so row loops can call them freely. The file begins with a use client directive and a type only import of React.

clickElement dispatches a real MouseEvent that bubbles and can be cancelled, so keyboard activation reaches the same onClick handler as a mouse. PressableProps is a generic interface with a type parameter T bounded by Element and defaulting to HTMLElement. The default means callers who do not care need not name a type. pressableProps takes the handler and a disabled option, and returns a role of button, a tabIndex of zero or minus one, an aria-disabled flag spread in conditionally, an onClick that respects disabled, and an onKeyDown that handles Enter and Space. It ignores events whose target is a child, by comparing target with currentTarget.

```mermaid
flowchart LR
A[onPress] --> B[pressableProps]
B --> C[PressableProps]
D[clickElement] --> B
```

## Rows and stretched controls
Lines: 47-101
RowActivationProps is the smaller prop set for rows. A table or list row keeps its row role, so rowActivationProps adds only a tab stop and Enter activation that dispatches the same click. rowOpenControlProps serves the other pattern: the row container owns the plain click, and one element inside, such as the title, is the named button tab stop. Its click bubbles to the row so one handler runs, and action buttons stay siblings rather than nested buttons.

STRETCHED_CONTROL is a string of Tailwind classes that paints the focus ring over the whole row with an after pseudo element, and STRETCHED_ABOVE lifts interactive content above it with a z index.

```mermaid
flowchart LR
A[rowActivationProps] --> D[Row click]
B[rowOpenControlProps] --> D
C[STRETCHED_CONTROL] --> B
```

Table, list and card organisms elsewhere call these helpers, and the core index re-exports them.
