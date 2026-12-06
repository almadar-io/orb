## What this file is for
Lines: 1-56
This file draws charts on iOS using Apple's Charts framework, imported on line 6. It sits in the molecules folder of the SwiftUI renderers, and the comment says a molecule is a grouped container styled by tokens only. It handles bar, histogram, line, area, horizontal bar, scatter, pie and donut charts.

ChartMoleculePoint is a plain struct with a series name, a label, a value and a color. ChartMoleculeView is a View struct with the props as an AnyCodable value, defined elsewhere, an onEvent closure and the theme. A static palette lists CSS variable names such as var(--color-primary), which AtomKit.cssColor turns into theme colors. The computed kind chooses the chart type from the look prop or the chartType prop.

The points property builds the data. With no series it reads a data array, enumerating to cycle colors through the palette with the modulo operator. With series it loops over each series and its data and builds points that carry the series name and a color from the point or the series. The scatter property reads scatterData.

```mermaid
flowchart LR
A[props series or data] --> B[points]
C[props scatterData] --> D[scatter]
B --> E[Chart marks]
D --> E
```

## The body and the plot
Lines: 57-115
The body shows a skeleton while loading, an error state when an error text exists, an empty state when there is no data, and otherwise a card with an optional title and subtitle, the plot, a legend and actions. These states reuse other renderers through helper nodes.

The plot is a ViewBuilder. Pie and donut kinds call pie. All others build a Chart, the framework's view, whose content closure draws a PointMark per scatter item or the mark for each point. The chart legend is hidden because the molecule draws its own. A chartOverlay with GeometryReader and a tap gesture reads the tapped category through proxy.value, using the plot area's origin to adjust the location, and calls drill with the key, for either axis depending on the kind.

## Marks, drilling and pie slices
Lines: 117-191
stacking returns a MarkStackingMethod of normalized or standard from the stack prop, and grouped is true when there are several series and no stacking. The mark method is marked with ChartContentBuilder, a result builder like ViewBuilder but for chart marks. It chooses LineMark, AreaMark, horizontal BarMark, a histogram BarMark with full width, a grouped BarMark positioned by series, or a normal BarMark, each with a color and an annotation that shows a value text when showValues is set.

drill finds the point with the tapped label and sends the drill event with the label, value and series. slices computes pie fractions: it sums the absolute values with reduce, with a small minimum to avoid dividing by zero, and maps each point to start and end fractions by keeping a running total in a captured variable. pie draws an AtomPieShape per slice, with a hole for a donut, and a tap that drills.

```mermaid
stateDiagram-v2
[*] --> Loading
Loading --> Error : error text
Loading --> Empty : no points
Loading --> Plotted : points exist
```

## Legend, actions and the entry point
Lines: 193-233
legend builds entries: for pie-like kinds one entry per point with its value, and otherwise one per distinct series, grouped with Dictionary and sorted by name, skipping the default series. They are drawn in AtomGridLayout with a colored circle and a caption. actions draws a row of buttons for the entries in the actions prop that AtomKit.actionable accepts, through ButtonRenderer. ChartRenderer is a ViewBuilder function that wraps the view in AnyView, with the signature shared by every renderer in this folder, so a registry elsewhere can look it up by pattern name.

```mermaid
classDiagram
class ChartMoleculeView
class ChartMoleculePoint
class AtomPieShape
ChartMoleculeView --> ChartMoleculePoint : points
ChartMoleculeView --> AtomPieShape : pie slices
```
