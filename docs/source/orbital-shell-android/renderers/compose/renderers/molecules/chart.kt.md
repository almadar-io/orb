## What this file is for
Lines: 1-76

This file renders charts on Android: vertical and horizontal bars, histograms, lines, areas, pies, donuts and scatter plots. It is a molecule renderer in the Compose shell. OptIn marks use of the experimental FlowRow.

ChartRenderer first sets up colors. The cycle list is six palette colors, and colorFor is a lambda taking a raw string and an index. It removes a CSS variable wrapper from the string and maps the name to a palette color in a when, with the else branch taking a color from the cycle by index modulo its size. The look comes from the look prop or, for the legacy chart type prop, a bar becomes bar-vertical. The code reads stack, time axis, period, value display, legend and drill event settings, and a height in dp.

Data comes as declared series or a simple list of data points, which becomes a single series called default. Helper lambdas read a series' points, find the value at a label with valueAt, compute the totals per category and the maximum value, which is 100 for normalized stacks, the largest total for stacked ones, or the largest single value. The drill lambda sends the drill event with label, value and series label only when an event is named, and tap adds a clickable modifier in the same condition. lineSeries builds AlmadarChartSeries values for the line canvas, defined elsewhere.

```mermaid
flowchart LR
A[series or data] --> B[categories and totals]
B --> C[look branch]
C --> D[bars]
C --> E[line or area]
C --> F[pie or scatter]
```

## State branches and header
Lines: 77-103

The function chooses among four outcomes with if and else if: a skeleton while loading, an error state when an error object exists, an empty state when there is no content, and the chart itself. The chart is a Column with a header FlowRow holding the title, subtitle and action buttons built from the actions array, filtered to those with an event.

## Bars
Lines: 104-183

For vertical bars and histograms, a Row holds one Column per category. Each has a fixed-height Box. With no stacking, a Row of bars is drawn, each with a height fraction of its value over the maximum, kept at least 0.5 percent with coerceIn so it stays visible. Stacked bars draw one Column with segments weighted by value and added from the bottom by reversing the series list. A histogram uses no gap and square corners. Labels, and values for a single series, are drawn below. Horizontal bars follow the same idea with Rows and width fractions.

## Lines, pies and scatter
Lines: 184-254

Lines and areas draw axis limits and call AlmadarLineCanvas, defined elsewhere, with a drill callback, and thin out axis labels with a stride so that about six show. Pie and donut call AlmadarPieCanvas with values and colors and optionally draw a legend with label, value and percent. Scatter calls AlmadarScatterCanvas with x, y, size and color lists. A legend of series names is shown when there is more than one series. Each chart look sends the drill event through the same lambda.

The pattern registry, defined elsewhere, maps the pattern name to this function.
