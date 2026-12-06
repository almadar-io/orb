## What this file is for
Lines: 1-24

This file renders a standalone chart legend on Android: a list of colored dots with labels. It is a molecule renderer in the Compose shell with the usual props, Modifier and onEvent arguments. OptIn marks the experimental FlowRow layout.

ChartLegendRenderer reads the palette, the items as JSON objects and a dot size computed from a spacing token times 1.25. The value entries is typed as a Composable lambda with no arguments. Storing a block of UI in a variable like this lets the code use it in either of two layouts without writing it twice.

## The entries and the layout
Lines: 25-42

Each entry is a Row with a small Box and a text. The Box is filled with a color parsed from the item's color string by parseCssColor, defined elsewhere, using the muted foreground as the fallback when the string is missing or not a color. The Box shape is the large Material shape, which for a square dot gives a circle. The label is drawn in a small muted style.

The direction prop decides the container with a plain if and else: horizontal, the default, uses FlowRow so entries wrap, and anything else uses a Column. Both receive the accessibility label and a token gap, and both call the entries lambda inside their content block.

```mermaid
flowchart LR
A[items] --> B[entries lambda]
B --> C[FlowRow]
B --> D[Column]
```

The legend sends no events. The chart renderer in chart.kt draws its own inline legends, and the pattern registry, defined elsewhere, maps the pattern name to this function.
