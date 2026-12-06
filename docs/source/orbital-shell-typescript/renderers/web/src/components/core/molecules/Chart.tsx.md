## What this file is for
Lines: 1-38
Chart.tsx defines the Chart component, the data visualization of the web renderer. The header lists the chart types: bar, line, pie, area, donut, scatter and histogram. Multi-series data works natively for bar, line and area through a series prop, pie and donut use the first series only, scatter plots raw x and y points and histogram draws pre-binned data as bars without gaps.

The header also names two bus integrations. A top-level action with an event emits UI: plus the event name on click, and a drillEvent on a data point emits with the label, the value and optionally the series label. With timeAxis on, ISO date labels are formatted through Intl, and the header says positioning stays evenly spaced because real time scaling is deliberately deferred.

The imports include useItemMoves from lib/item-move, React hooks, cn, pressableProps, Skeleton, formatValue, atoms, useContentSurface, the sibling states LoadingState, ErrorState and EmptyState, the bus and nav stack hooks, translation hooks with the TranslateFunction type, UiError, and the core types A11yProps, SkeletonSpec, SurfaceMode and EventKey.

## Type vocabulary
Lines: 39-157
ChartType is a union of the seven legacy kinds. ChartLook is a union of eight kinds that adds bar-vertical and bar-horizontal. The comment explains that look is the primary prop and chartType is a legacy alias, and lists the mapping. ChartStackMode is none, stack or normalize.

ChartSeriesPoint has a label, value and optional colour. ChartScatterPoint has x, y and optional label, size and colour. ChartSeries has a name, a readonly array of points, a colour and a dashed flag. ChartAction has a label, an event of type EventKey, a navigatesTo and a variant.

ChartProps extends Omit<React.AriaAttributes, keyof A11yProps> and A11yProps. Omit with keyof removes from the generic aria attributes any key that A11yProps already defines, which avoids two interfaces defining the same property in conflicting ways. The props include surface, title, subtitle, chartType and look, with JSDoc tags @synonyms and @tier that discovery tools read, series, data and scatterData, height, showLegend, showValues, stack, timeAxis, period, drillEvent, actions, isLoading, a skeleton spec, an error of type UiError or null, and className. Readonly arrays accept both generated constants and normal arrays.

```mermaid
classDiagram
ChartProps --|> A11yProps
ChartProps --> ChartSeries : series
ChartProps --> ChartScatterPoint : scatterData
ChartProps --> ChartAction : actions
ChartSeries --> ChartSeriesPoint : data
```

## Colours, labels and time formatting
Lines: 155-210
pointName builds an accessible name for a point, leaving out the series name when it is default. FOCUS_SVG is a class string for keyboard focus outlines on SVG parts. CHART_COLORS lists six CSS variables, and seriesColor takes the series colour or cycles through that list using the modulo operator. barColor repeats it and the comment explains that one series is one colour, because a rainbow would suggest a legend that is not there.

ChartTimePeriod is a union of day, week, month, quarter and year. Two formatter factories create Intl.DateTimeFormat instances in UTC, because buckets start at 00:00 UTC and a local reading west of UTC would name the previous day or month. formatTimeLabel is an exported function that takes a raw label, a period and an object holding the translate function and the locale. For a period it can read an epoch-millisecond key, tested with a regular expression. If the parsed date is invalid, the raw text is returned unchanged. A switch then formats a day, a translated week of, a translated quarter with Intl.NumberFormat for the digits, a year or by default a month.

## The bar chart
Lines: 212-458
BarChart is a React.FC whose props are written as an inline type. It collects the categories in first-seen order with a Set for membership, which keeps the order stable. valueAt finds a point by label and returns zero if there is none. columnTotals sums across series for stacked modes. maxValue is 100 for normalize, the tallest total for stack, otherwise the largest value, never below 1 to avoid dividing by zero. useItemMoves gives data attributes that make categories glide when they join or leave.

The horizontal branch renders one row per category, with a label, and a bar per series whose width is a percentage. The vertical branch renders columns. For stack mode none, bars sit side by side with a maximum width so a lone category does not fill the plot. For stacked modes, bars are stacked in a column. Every bar is a Box with an inline height or width, a colour from barColor, a title, and pressableProps that call onPointClick when it exists, along with an aria-label only for clickable bars.

```mermaid
flowchart LR
A[series] --> B[categories]
A --> C[columnTotals]
C --> D[maxValue]
B --> E[Bars]
D --> E
```

## The pie and donut chart
Lines: 460-577
PieChart takes one series of points. The size is capped at 200 pixels, the radius leaves a margin, and a donut has an inner radius of 60 percent. useMemo computes the segments. It returns an empty list unless the total is a finite positive number, which guards against division by zero. It starts at the top, minus a quarter of a turn, and for each point turns its share into an angle, computes the start and end points with cosine and sine, and a large arc flag when the angle exceeds half a circle.

A comment explains a special case: a slice that is 100 percent has identical arc endpoints, and SVG would drop it, so it is split into two half arcs. The code builds an SVG path string for four cases: donut or full pie, each with or without a full circle. Each segment keeps its path, colour, label, value and a percentage. The render shows an svg with a path per segment, a total in the centre of a donut, and a legend with percentages formatted by Intl.NumberFormat.

## The line, area and scatter charts
Lines: 579-859
LineChart uses a fixed width of 400 and padding, with width scaled by the viewBox. It collects the labels, finds the largest value, and defines xFor and yFor as memoised functions. A single category sits in the middle because there is no line to draw. Tick values are zero, half and the maximum, dropping duplicates. The SVG draws dashed grid lines, and for each series a path built with M and L commands, plus a closed area path when fill is on, and circles at each point that are clickable when a handler exists. Values show when asked or when there is a single point.

ScatterChart finds the minimum and maximum of x and y with a loop in useMemo, with defaults for an empty list, and uses a range of 1 when the span is zero, via the operator ||. It draws a circle for each point, with a title element for hover and an axis label at each end. These renderers are constants typed as React.FC with inline prop types.

```mermaid
flowchart LR
A[Chart] --> B[BarChart]
A --> C[PieChart]
A --> D[LineChart]
A --> E[ScatterChart]
```

## The map from chartType to look
Lines: 861-900
LOOK_FROM_CHART_TYPE is a Record<ChartType, ChartLook> that translates each legacy type to the look it equals, with bar becoming bar-vertical. The Chart component starts here. It destructures many props with defaults, for example a height of 200, showLegend true, stack none, and a skeleton default of card. It resolves the look from the look prop first and then from chartType, defaulting to bar-vertical, and gets the surface, the event bus and the translate function.

## Actions and point clicks
Lines: 901-936
useNavStack is read just before this part. handleAction is a useCallback that calls navStack.goTo when an action has navigatesTo, then emits UI: plus the event when it has an event. handlePointClick emits the drill event with the label and value, adding seriesLabel only for a named series, through a conditional spread.

normalizedSeries is useMemo: the series if given, otherwise the simple data wrapped as a series called default, otherwise empty. firstSeriesData is the first series' data for pie. hasContent depends on the look: scatter needs scatter data, others need some series with data.

## Early states and the header
Lines: 938-988
The component returns early for three states. Loading shows a Skeleton with the spec. An error shows an ErrorState with a translated title and the error message. No content shows an EmptyState. Otherwise the output passes through contentSurface.provide, a Box with role group and an aria-label.

The header row shows a title and subtitle in a VStack and the actions as Badge elements that call handleAction on click.

```mermaid
stateDiagram-v2
[*] --> Loading
Loading --> Error : error set
Loading --> Empty : no content
Loading --> Drawn : has content
```

## Choosing the renderer and the legend
Lines: 990-1093
Eight conditional blocks pick the renderer by the resolved look. bar-vertical, bar-horizontal and histogram use BarChart, with histogram forcing stack none and no time axis. line and area use LineChart, with fill for area. pie and donut use PieChart on the first series, and showValues is wired to showLegend. scatter uses ScatterChart with the scatter data. Each passes onPointClick only when a drill event exists, so that charts without one are not clickable.

A shared legend appears below when showLegend is on and there is more than one series, listing a coloured dot and a name for each. displayName is set at the end. The Chart is used by dashboards and report patterns, and the sibling ChartLegend component draws a similar legend separately. Skeleton, ErrorState and EmptyState are defined elsewhere in this folder.
