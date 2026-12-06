## What this file is for
Lines: 1-58
This file renders the chart pattern: bar, histogram, line, area, pie, donut and scatter charts. It is ported from the web Chart component and sits in the core molecules folder of the Dioxus renderer crate. It mixes two ways of drawing. Bar charts and legends are built as specs for other patterns, such as box, hstack and typography, which the registry renders. Line, pie and scatter charts are drawn straight as SVG with the rsx macro.

ChartRenderer is a unit struct with a NAME constant. A constant array of six color variables, CHART_COLORS, supplies the default palette, indexed with a modulo so any number of series gets a color. Three plain structs hold the data: Point with a label, a value and an optional color, Series with a name, color, dashed flag and points, and ScatterPoint with x, y and optional label, size and color.

node adds children to a spec only when there are some. css turns a list of key and value pairs into a style object Value. typo and stack are small spec builders for typography and for hstack or vstack, each taking optional parts that are added only when present.

```mermaid
flowchart LR
A[props] --> B[Series and Point]
B --> C[spec charts]
B --> D[svg charts]
C --> E[registry]
```

## Number formatting and data helpers
Lines: 59-224
num formats a float with the default Display. group_digits inserts commas into an integer string by counting from the right. fmt_fixed formats with a maximum number of decimals using the star precision form, then trims trailing zeros down to a minimum, then adds the comma groups and the sign. Formatting numbers by hand keeps output the same as the web version.

point_name builds an accessible name for a point. text_of and field_text read a field as text from strings and numbers. parse_points maps rows to Point values. series_color uses the series color or a palette entry. value_at finds a value by label with find and map and unwrap_or. categories collects all labels in first seen order, using contains to avoid duplicates. max_value returns 100 for normalized charts, the largest total for stacked charts and otherwise the largest single value, never less than one so division is safe. fold with f64::max applies a function over an iterator to reduce it to one value.

## Dates on the time axis
Lines: 225-308
civil_from_days turns a day count into a year, month and day with integer math, as in the chat feed file. parse_utc_date reads either epoch milliseconds or an ISO date by splitting at dashes. The question mark operator on each parse returns None at the first failure. format_time_label picks a label by period: a day, a week, a quarter, a year, or month and year by default. If the text does not parse, it is returned unchanged.

drill_props returns extra fields for a clickable point when a drill event is set: an action, a payload with the label, value and series name, a button role and an aria label. A let-else returns an empty list when there is no event.

```mermaid
stateDiagram-v2
[*] --> Raw
Raw --> Parsed : parse utc date
Raw --> Unchanged : parse fails
Parsed --> Label : period format
```

## Bar charts
Lines: 309-515
bar_chart takes many arguments for the series, height, stack mode, time axis, period, histogram and horizontal flags and the drill event. It computes the categories, totals per category when stacking, and the maximum. Two closures are defined: display, which formats a label, and ratio_of, which gives a percentage, normalized against the category total in normalize mode.

The horizontal branch returns early with a vstack of rows. Each row has a label cell, an hstack of bars whose width is a percentage and which each carry drill props, and an optional value cell for one series. The vertical branch builds one column per category. Without stacking the bars sit side by side, with a max width unless it is a histogram. With stacking the bars are stacked in a vertical column with heights as ratios. In both cases the label is added below. The result is a spec tree with no custom drawing code.

## Pie and donut charts
Lines: 516-686
emit_payload builds an event payload. pie_chart sums the points and computes the radius. A local Segment struct holds the path text, color, label, value and percentage. For each point it works out start and end angles from the share of the total, with the circle starting at the top by subtracting a quarter turn. The path is built with SVG arc commands in a format string, with separate shapes for a donut, a full circle and an ordinary wedge. A full circle needs two arcs because a single arc cannot draw its own start point.

The svg is built with rsx. Each path carries an onclick closure that sends the drill event with the payload when a sink exists, and a donut shows the total in the center. The legend is built with bool::then as a vstack spec and rendered by the registry.

## Line charts
Lines: 687-900
line_chart draws in a fixed 400 wide view box with padding. x_for and y_for are closures that map an index and a value to coordinates, with a special case for a single label. Ticks are collected at zero, half and the maximum, skipping repeats.

A local Plotted struct holds the color, dash flag, line path, area path and points. The line path is made by mapping points to M or L commands and joining with spaces, and the area path closes the line down to the baseline. The rsx draws grid lines with a for loop over an array of fractions, the optional area, the line, circles for each point with the drill click handler, value labels, tick labels, and the category labels.

```mermaid
sequenceDiagram
participant R as line chart
participant P as Plotted
participant S as SVG
R->>P: points and paths per series
P->>S: path and circles
S-->>R: Element
```

## Scatter charts
Lines: 901-967
scatter_chart finds the minimum and maximum of x and y with fold over the points, with a default range for empty data and a range of one when all values are equal, so there is no division by zero. Each point is mapped to a circle whose position is its share of the range, with a size and color from the data and an aria label from the point name. Clicking sends the drill event. Two text labels show the lowest and highest x values.

## Resolving the look and early states
Lines: 968-1085
The render method resolves the look from the look prop or maps the older chartType names to a look with a match. It returns early for loading, with a skeleton spec, for an error message with an error-state spec, and for no content with an empty-state spec, each rendered through the registry.

The series come from a series array, or a single series named default from the data array, or nothing.

## Header, chart slots and markup
Lines: 1086-1281
The header with title, subtitle and action badges is built as specs. A match on the look then picks the spec chart, for the three bar looks, or the SVG chart, for line, area, pie, donut and scatter. The two slots keep different types, a Value for a spec and an Element for SVG, so they are held in separate Options. A legend for several series is built with bool::then.

The surface class is added only when no outer surface exists, found with try_consume_context, which reads a Dioxus context if one was provided. The final rsx shows the header, the chart and the legend in a group with an aria label. The registry, defined elsewhere, uses this renderer for chart specs.
