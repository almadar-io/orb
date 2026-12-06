## What this file is for
Lines: 1-58

LineChart is a React molecule in the web renderer of the TypeScript shell. It draws a line chart, with an optional filled area below the line, as SVG. The header calls it a pure UI molecule with no entity binding: the data arrives as props and nothing is emitted.

ChartDataPoint is an exported interface. Its comments describe three ways to place a point on the horizontal axis. A date sorts the points in time order without spacing them by elapsed time. A numeric x sorts and also spaces points by true position. With neither, the points are plotted in the order the author gave, labelled by their label. The value is required. LineChartProps extends A11yProps with the data, a viewBox width and height, flags for grid, values and area, two color strings and a className. NormalizedPoint is an internal interface for a point after its coordinates are computed.

```mermaid
classDiagram
LineChartProps --> ChartDataPoint : data
LineChart --> NormalizedPoint : computes
```

## Sorting and normalizing the data
Lines: 59-127

The component destructures its props with defaults of 400 by 200, grid and area on, values off, and the primary color variable for both colors. useId supplies a gradient id that is unique per chart. The data is guarded with the nullish coalescing operator.

sortedData is a useMemo. It sorts a copy of the data by date when any point has a date, using Date and getTime, otherwise by numeric x when any point has one, and otherwise keeps the order. Copying with a spread before sort avoids mutating the caller's array.

points is another useMemo. It finds the minimum and maximum values with Math.min and Math.max over a spread, uses a range of one if all values are equal, and applies padding of twenty. It detects a numeric x axis when no point has a date and some have an x. A single point is placed in the middle of the plot, because a line and a scale need at least two points. Otherwise each point gets an x from either its true numeric position or its index, and a y that is flipped, since SVG y grows downward.

## Path strings
Lines: 128-143

linePath maps the points to an SVG path, with M for the first point and L for the others, joined with spaces. areaPath returns an empty string when there are no points or the area is off, and otherwise extends the line path down to the bottom, across to the first x and closes with Z. Each is a useMemo with its own dependency list, so the strings are rebuilt only when needed.

## Rendering
Lines: 144-233

With no data the component returns a Box with a translated no data message at the requested size. Otherwise it renders a Box holding an SVG with a viewBox and a fit to width. A linearGradient fades the area color from thirty percent opacity to none. Three grid lines are drawn at a quarter, a half and three quarters of the height, using a border color variable with a fallback. The area path is filled with the gradient, and the line path is stroked with rounded joins and caps. Each point is a circle with a ring.

A lone point also shows a text label above it with the label and value. When showValues is true and there is more than one point, every point gets a text label with its label or value. Note that the grid lines use fixed positions and the chart has no axis labels, so it is a sparkline style chart.

The file sets displayName. Dashboards in the renderer use this molecule. The Box atom and domPassthrough are defined in the renderer core.

```mermaid
flowchart LR
A[data] --> B[sortedData]
B --> C[points]
C --> D[linePath]
D --> E[areaPath]
C --> F[SVG circles and labels]
```
