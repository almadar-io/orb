## What this file is for
Lines: 1-28
This file defines FormActionsRenderer, the Compose renderer for the row of form action buttons, such as save and cancel. It sits in the molecules tier of the Android shell and uses the usual signature of props, modifier and onEvent.

The function reads a primary action object, arrays of secondary actions and filters, an orientation, and a look string that defaults to right-aligned-buttons. Two derived values follow. firstOnly is true for the dropdown-menu and command-palette-trigger looks, which show just one entry. gap is a spacing token, small for inline-row and zero otherwise. The actions list joins secondary entries and the optional primary using plus and listOfNotNull, then take(1) trims it when firstOnly holds. let passes the list through a lambda, so the conditional trimming reads as one expression.

```mermaid
flowchart LR
A[primary] --> D[actions]
B[secondary] --> D
C[look] --> E[firstOnly]
E --> D
```

## Body and row
Lines: 29-49
body is a value of type @Composable () -> Unit, a lambda that is itself composable, so it can be stored and invoked later inside a layout. It has three cases in priority order: child nodes if present, then filters drawn as ghost local buttons, otherwise the actions. Each action button uses almadarActionEvent and almadarActionPayload, helpers defined elsewhere, and the primary action gets the primary variant by identity comparison with the triple equals operator.

row is another composable lambda that wraps body in a Column when vertical or in a Row otherwise, both with the computed gap.

## Output
Lines: 50-57
A Box applies the incoming modifier and a label. If the look is floating-bar, the row is wrapped in an AlmadarPanel with padding to look like a raised bar; otherwise the row is drawn plainly. Storing composables in vals keeps each layout decision in one place.

```mermaid
flowchart LR
A[body] --> B[row]
B --> C[Box]
B --> D[AlmadarPanel]
```

The renderer registry of the shell calls this function for the form actions pattern.
