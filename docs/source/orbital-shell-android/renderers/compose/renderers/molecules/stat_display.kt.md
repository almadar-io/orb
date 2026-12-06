## What this file is for
Lines: 1-34
This file holds StatDisplayRenderer, the Compose renderer for a statistic display in the molecules tier of the Android shell. It shows a label, a formatted value, an optional trend arrow, a progress bar toward a target, an icon and a sparkline. It follows the same renderer signature as its siblings: props as JsonElement, a Modifier and an onEvent callback.

The first lines read the theme palette and density from composition locals, then pull label, value, format, max, target, trend, clickEvent, variant and size out of the props with typed helpers defined elsewhere in the package.

## Deriving display values
Lines: 35-46
The shown text is built by formatFieldValue on the raw value and format, then optionally suffixed with a slash and the integer max, and wrapped with prefix and suffix props. A trend above zero counts as up; the trendPolarity prop flips what counts as good, so lower-is-better inverts the colour logic. The trend text adds an up or down arrow, the absolute value printed as an integer when whole, and a percent sign when trendFormat is percent.

Two when expressions choose the value text variant from the size and the colour from the variant, defaulting to primary. The sparkline array and the icon are read next. Progress is computed as value over target as a percentage and clamped with coerceIn, or minus one when there is no usable target. The numeric value is a Double that may be null, so the code checks it before use, which is Kotlin's nullable type at work.

```mermaid
flowchart LR
A[props] --> B[shown text]
A --> C[trend text]
A --> D[progress]
A --> E[value colour]
```

## Choosing one of four layouts
Lines: 47-90
An if chain picks the output. While isLoading is true it draws a skeleton slot. If an error object is present it draws error text. If compact is set it draws a single Row with icon, label, value, trend and an optional sparkline. Otherwise it draws a full card: a Row with background, border, optional clickable modifier and padding, holding a Column with overline label, value and trend, and a progress bar, and a second Column with the icon in a muted box and the sparkline.

The clickable modifier is attached conditionally with let: when clickEvent is empty the modifier is returned unchanged, otherwise it calls onEvent with the click event name and an envelope that carries the metric label. That is how a tap becomes an event the runtime can handle.

```mermaid
flowchart LR
A[isLoading] --> B[skeleton]
A --> C[error]
A --> D[compact row]
A --> E[full card]
```

## How the crate uses it
Lines: 90-90
The shell looks up this function by pattern name. Its helpers such as AlmadarText, AlmadarProgress, SparklineRenderer and eventEnvelope are defined in sibling files of the same package.
