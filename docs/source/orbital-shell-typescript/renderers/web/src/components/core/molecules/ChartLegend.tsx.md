## What this file is for
Lines: 1-27
ChartLegend is a small molecule that shows a colour coded legend for the series of a chart. The header says it is a pure UI molecule with no entity binding. It imports cn and the layout atoms Box, HStack, VStack and Typography from the core barrel, plus A11yProps and domPassthrough.

ChartLegendItem has a label and a colour string. ChartLegendProps extends A11yProps with the items, a className and a direction of horizontal or vertical. Extending A11yProps means the props include the accessibility attributes that domPassthrough later forwards.

```mermaid
classDiagram
ChartLegendProps --|> A11yProps
ChartLegendProps --> ChartLegendItem : items
ChartLegend --> ChartLegendProps
```

## Choosing a wrapper component
Lines: 29-36
ChartLegend is an arrow function typed React.FC<ChartLegendProps>, with direction defaulting to horizontal. The line const Wrapper = direction is horizontal ? HStack : VStack stores a component in a variable. In JSX, a name that starts with a capital letter is read as a component reference, so Wrapper can then be used as a tag. It shows that components are ordinary values in React.

## Rendering the items
Lines: 37-58
The wrapper spreads the safe DOM attributes, sets a medium gap and merges the flex-wrap class with the caller's className, so a long legend wraps onto more lines. For each item it renders a small HStack with a circle and a label. The circle is a Box of 10 by 10 pixels whose background colour comes from the item through an inline style, since the colour is data and a fixed Tailwind class cannot express it. The label uses the small Typography variant in a muted colour. The key of each row is the label, so labels need to be unique within a legend. displayName is set at the end.

```mermaid
flowchart LR
A[items] --> B[Wrapper]
B --> C[HStack row]
C --> D[Color dot]
C --> E[Typography label]
```

## How the rest of the crate uses it
Lines: 58-58
The Chart molecule in the same folder is the natural consumer, drawing a legend beneath or beside a plot. The core barrel and its layout atoms are defined elsewhere.
