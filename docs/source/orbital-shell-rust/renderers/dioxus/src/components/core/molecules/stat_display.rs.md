## What this file is for
Lines: 1-46
This file renders the stat-display pattern, a metric card with a label, a value, an optional trend, target bar, icon and sparkline. The doc comment says it mirrors StatDisplay.tsx. StatDisplayRenderer has a NAME constant. The import list shows that it relies on formatting helpers from the renderer module: format_display_value and format_grouped_number.

variant_color maps a variant name to a text color class. number_of takes an Option<&Value> and returns Option<f64>. The question mark on the first line returns None if the Option is None, and the match then accepts an int, a number or a numeric string. icon_spec builds an icon spec.

```mermaid
flowchart LR
A[props] --> B[error or loading]
A --> C[value and trend]
C --> D[compact hstack]
C --> E[card box]
```

## Early exits and sizes
Lines: 47-117
render reads the className, size, variant and surface, and matches the size to icon, value and padding classes. with_passthrough is a closure that takes a Vec of fields, appends the passthrough fields from dom_passthrough and returns it. The parameter is declared mut inside the closure signature, which lets it modify the value it owns.

Two early returns come first. If the props contain an error with a message, a box spec with an error text is rendered. If isLoading is true, a skeleton spec is rendered, using the skeleton prop or a default stats shape built with unwrap_or_else. Returning early keeps the long main path flat.

## Value, target and trend
Lines: 118-190
The label and value come from the props. A Null or missing value shows 0. With a max set above zero, the text becomes value over max. A prefix and a suffix are added with format.

The numeric value and the target give a percentage clamped between 0 and 100. The trend is read as a number that is not zero and is finite. trend_is_good starts from whether the trend is up and flips if trendPolarity is lower-is-better, so a falling cost can be drawn as good. The trend label uses an up or down arrow, the absolute value and an optional percent sign.

The sparkline data is accepted only when it is an array of more than one item. click_fields is a closure that adds an action, a payload with the metric label, a button role and a tab index when clickEvent exists, so a clickable stat is also accessible.

## Compact layout
Lines: 191-241
value_text is built once as an h4 typography spec. If compact is true, the code collects children into a Vec: the icon, label, value, optional trend and an optional small sparkline. It then builds an hstack spec with the click fields and the passthrough fields, and returns it right away.

## Full layout
Lines: 242-380
The full layout builds a label column with an overline label, an hstack of the value and trend, and an optional target bar. The target bar is a box with an inner box whose width is the target percentage, and its color is built from the variant name. A side column holds the icon box and the sparkline. The two columns go into a vstack pair inside an hstack. The look prop switches off the shadow for flat. The final box spec gets the surface, padding and click classes, and is rendered through the registry.

```mermaid
sequenceDiagram
participant R as render
participant G as registry
R->>G: render_spec box
G-->>R: Element
```

Nearly everything here is built as data, specs inside specs, and rendered at the end, which keeps this renderer identical in structure to the web one. The registry maps stat-display to this renderer.
