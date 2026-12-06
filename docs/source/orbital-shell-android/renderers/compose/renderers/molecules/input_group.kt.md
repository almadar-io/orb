## What this file is for
Lines: 1-33
This file defines InputGroupRenderer, which shows an input or a select with optional addon boxes on its left and right, like a currency symbol before a number field. It is a molecule in the Android shell and uses the usual signature of props, modifier and onEvent.

The function reads the theme palette and the options array. It then builds inputProps, one JSON object that collects every prop the underlying input needs: placeholder, value, disabled, action, input type, label, helper text, error, icons, clear controls, rows, change event, name, aria label and the source trait. Options are mapped so that a plain string becomes an object with value and label, and objects pass through, using an if expression inside map. Building one props object means the same data feeds either an input or a select.

```mermaid
flowchart LR
A[props] --> B[inputProps]
B --> C[InputRenderer]
B --> D[SelectRenderer]
```

## Addons and the row
Lines: 34-51
addon is a composable lambda taking a nullable JsonElement. If the node is present and not JsonNull, it draws a Box with a muted background and a hairline border, both using the small Material shape, and renders the node through AlmadarNode, defined elsewhere. The final Row puts the left addon, then either SelectRenderer when options exist or InputRenderer otherwise, each given a weight of 1 so it takes the leftover width, then the right addon.

```mermaid
flowchart LR
A[leftAddon] --> B[Row]
C[input or select] --> B
D[rightAddon] --> B
```

The renderer registry of the shell maps the input group pattern to this function.
