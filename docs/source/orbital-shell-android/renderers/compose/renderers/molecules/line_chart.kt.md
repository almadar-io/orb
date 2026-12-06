## What this file is for
Lines: 1-29
This file defines LineChartRenderer, a simple line chart in the molecules tier of the Android shell. The signature is the usual props, modifier and onEvent, and the OptIn annotation covers the experimental FlowRow used later.

The function reads the data array as JSON objects. The sorted value is chosen by an if and else if chain used as an expression: points are sorted by date text if any has a date, by the numeric x field if any has an x, or left as they are. sortedBy takes a key function, which here is a lambda. Then values holds each point's value and labels holds each label, falling back to the date and then x through nested default arguments.

```mermaid
flowchart LR
A[data] --> B[sorted]
B --> C[values]
B --> D[labels]
```

## Drawing the chart
Lines: 30-54
If there are no points, a muted No data available text is shown. Otherwise low is the smallest value or 0 and high is the largest value or 1, forced to be at least low plus one so the vertical range is never zero. minOrNull returns null for an empty list, which the Elvis operator turns into a default. A single AlmadarChartSeries is built with the labels, the values and the primary color.

A Column holds AlmadarLineCanvas, defined elsewhere, which draws the lines with the series, range, height, an area fill flag, a grid color that becomes transparent when showGrid is false, and a stroke width from the geometry tokens. Its last parameter is an empty callback, because this chart does not send events.

Below it, when showValues is set or only one point exists, a FlowRow lists each value with its label, formatted with formatFieldValue.

```mermaid
flowchart LR
A[series] --> B[AlmadarLineCanvas]
C[values] --> D[value labels]
```

The renderer registry of the shell maps the line chart pattern to this function.
