## What this file is for
Lines: 1-89

StatCard is a React organism that shows one headline number, or a row of several, with an optional trend, icon, sparkline and action button. It lives in the web renderer's organisms folder and is one of the display patterns a program can render.

The imports come mostly from one core module of the renderer (layout stacks, Typography, Button, Sparkline, hooks for events, translation and formatting) plus lucide icons for the trend arrows. actionTestId comes from the core package and builds a test id from an event name.

MetricDefinition describes one metric. It is either static, with a value, or computed from rows, with a field, an aggregate of count or sum, and an optional filter that keeps only rows whose field equals a value. Its format is a union of known strings plus the open string type, so any format name type-checks.

StatCardProps extends DisplayStateProps and the aria attributes. The entity prop is typed as one EntityRow or a readonly array of them. value accepts a string, number or an array, because generated code may pass an array. The action prop is an inline object type with label, event, navigatesTo and a legacy onClick.

```mermaid
flowchart LR
A[MetricDefinition] --> B[StatCardProps]
C[DisplayStateProps] --> B
B --> D[StatCard]
```

## Setup, action handler and metric computation
Lines: 91-185

The component destructures props with defaults such as invertTrend false and surface auto. useContentSurface decides the tile class. An icon given as a string is turned into a component by resolveIcon, using typeof to tell the two cases apart.

handleActionClick is a useCallback. It goes to a path with navStack.goTo when navigatesTo is set, emits UI: plus the action's event name on the bus, and calls the legacy onClick if present. The entity is normalized to an array: arrays stay, a single row is wrapped, and anything else becomes empty.

computeMetricValue returns a static value when one exists. Otherwise it filters rows, returns the row count for a count aggregate, returns 0 without a field, and otherwise sums the numeric values with reduce, treating non-numbers as zero. schemaStats maps all metrics through it inside useMemo. calculatedTrend uses a manual trend if given, otherwise computes a percentage change from previousValue and currentValue, with a special case when the previous value is zero. The comment notes these hooks sit before any early return because hooks must run in the same order each render, which is the rules of hooks.

## Multi-metric and single-value layouts
Lines: 187-273

If there is more than one metric, the component renders a grid of tiles. While loading, it shows pulsing placeholder boxes, one per metric. Otherwise each tile shows an overline label and a value formatted by formatValue with the metric's format and the format context from useFormatContext.

For a single value, the label falls back through the metric label, label or title props, and a translated default. An array value is reduced to its first element or its length. The trend direction is the manual one, or neutral for undefined or zero, up for positive and down for negative, using nested conditional expressions. isPositive flips meaning when invertTrend is set, and the trend icon is chosen from three lucide components. Error and loading states each return their own surface-wrapped box.

## The full card
Lines: 275-349

The main card is a Box with pressableProps applied only when navigatesTo is set, so it becomes clickable only then. Inside, an HStack holds the left column (label, formatted value, a trend row with an arrow and an Intl.NumberFormat percent using the locale from useFormatLocale, and the subtitle when there is no trend) and the right column (icon in a tinted box and a Sparkline when there are at least two points).

A ghost Button with the action label appears when there is an action without navigatesTo, and carries a data-testid from actionTestId. displayName is set at the end.

How the crate uses it: StatCard is registered with the other organisms and is reached through the pattern registry when a program renders a stat card. It takes its data through the entity prop and sends events on the bus.
