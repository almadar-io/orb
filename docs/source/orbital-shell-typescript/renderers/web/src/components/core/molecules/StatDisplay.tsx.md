## What this file is for
Lines: 1-42

This file defines StatDisplay, a compact tile showing a label, a value and an optional icon, trend, progress bar and sparkline. The header calls it the molecule-level replacement for a stats organism in behavior schemas, with no entity prop and no data fetching. It sits in the web renderer's molecules folder and uses the sibling Skeleton for loading, and many helpers from the shared core: formatValue and useFormatContext for number formatting, resolveIcon, useContentSurface for surface painting, and Sparkline.

StatDisplayLook is a union of five visual treatments, and lookStyles is a Record over it. Only flat adds a class, and the rest are empty strings, but the table keeps every look explicit.

```mermaid
classDiagram
StatDisplayProps <|-- A11yProps
StatDisplayProps --> StatDisplayLook : look
StatDisplayProps --> SurfaceMode : surface
```

## Props
Lines: 43-93

StatDisplayProps extends A11yProps. The label and value are required, where the value may be a number or a string. The comments document each rule: a max above zero renders the value over the max, a target above zero draws a progress bar, a positive trend draws an up arrow in green and a negative one a down arrow in red, and a trend polarity of lower-is-better inverts the colors. trendFormat chooses a percent sign. sparklineData is a readonly number array that needs at least two points. clickEvent is a plain string name that is emitted when the tile is clicked.

Other props are prefix, suffix, icon, iconBg, iconColor, format, size, variant, compact, look, a surface mode typed SurfaceMode from the core package, className, isLoading, a skeleton spec and error.

## Formatting helpers
Lines: 94-118

composeDisplayValue builds the shown text. It treats null or undefined as zero, formats with formatValue and a format context, and, when max is above zero, appends a slash and the max formatted with Intl.NumberFormat in the context's locale. The comment explains that a max of zero is the default in std-stats and means no denominator, so plain count cards never print a slash zero. The prefix and suffix are added with the nullish operator.

variantColor is a Record from string to a text color class.

## Derived values and early states
Lines: 119-182

The component destructures many props with defaults, and renames icon to iconProp. useContentSurface returns an object with a class name and a provide function that wraps the markup. useFormatContext gives locale information. handleClick emits UI: plus the click event with the label as metricLabel.

ResolvedIcon is computed with a nested ternary on typeof: a string is resolved to a component by resolveIcon, a function is used directly, and anything else gives null. The size tables are plain objects.

Several flags come next. displayValue is the composed text. numericValue converts the value to a number. showTarget needs a positive numeric target and a finite value, and targetPct is clamped between zero and one hundred. showTrend needs a nonzero finite number. trendUp, trendIsGood and the label text come from it, with a trend arrow character and the magnitude. Casts such as trend as number are used because the guards were stored in booleans, which TypeScript cannot use to narrow later.

On error the component returns the surface's provide function with a Box that shows the message. While loading it returns a Skeleton with the given spec, with a default of one stats tile.

```mermaid
flowchart LR
A[composeDisplayValue] --> B[displayValue]
C[showTrend] --> D[trendLabel]
E[showTarget] --> F[targetPct]
```

## Compact and card output
Lines: 183-256

In compact mode the output is a single row: the icon, the label, the value, the trend and a small sparkline. It becomes pressable only when a click event exists, through pressableProps given a handler or undefined.

In card mode it returns contentSurface.provide wrapping a Box, which tells nested content that a surface is already painted. The Box has padding by size, a look class and a hover shadow when clickable. Inside, the left column has the label, the value with its trend and an optional progress bar whose width is the target percent, and the right column has the icon on a colored background and an optional sparkline. The progress color is built with a template string from the variant, so the class names appear only in this string, and the Tailwind scanner needs them to be present elsewhere.

StatDisplay is exported by name with a displayName. Callers are defined elsewhere.

```mermaid
sequenceDiagram
pressableProps->>handleClick: click
handleClick->>eventBus: emit UI clickEvent
```
