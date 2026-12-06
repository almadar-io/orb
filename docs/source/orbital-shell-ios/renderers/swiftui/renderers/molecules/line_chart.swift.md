## What this file is for
Lines: 1-18
This file renders the line chart molecule with Apple's Charts framework, which it imports. It is part of the iOS shell's SwiftUI renderers in the molecules tier.

LineChartMoleculeView is a struct conforming to View with props, onEvent and the theme. A private nested struct Sample conforms to Identifiable, a protocol that requires an id, and holds an integer id, x and y doubles and an optional label. Chart marks need identifiable data, so each point gets its array index as an id.

## Preparing the samples
Lines: 20-35
The samples property reads the data array and works out the x axis. If any entry has a date, the data is dated. If none do but some have an x, it is numeric. The ordered array is declared with let and no value, then assigned in each branch of an if else chain, which Swift allows when every path assigns once. Dated data is sorted by parsed time, numeric by x, and other data keeps its order.

The result maps each point with enumerated into a Sample. The x is the real x for numeric data and the index otherwise. The y comes from value and the label from the optional label key.

```mermaid
flowchart LR
A[Data rows] --> B[Dated]
A --> C[Numeric x]
A --> D[By index]
B --> E[Samples]
```

## The chart
Lines: 37-80
The body reads the line and area colors, which default to the primary token, and an aspect ratio from the width and height props. With no points it shows a centered No data available message. Otherwise it builds a Chart over the samples. Inside, a trailing closure per point can emit several marks, because Chart's content is a result builder.

An AreaMark with a vertical gradient appears when showArea is on and there are two or more points. A LineMark with a round, heavy stroke appears for two or more points. A PointMark is always drawn, with an annotation above it showing the label or value when showValues is on or there is only one point. The x axis and the legend are hidden, and the y axis shows grid lines when showGrid is true.

For accessibility the element ignores its children and exposes a label and a value built by joining each label and number. This gives screen readers the data the picture shows.

```mermaid
classDiagram
LineChartMoleculeView --> Sample : builds
LineChartMoleculeView --> Chart : renders
Chart --> AreaMark : area
Chart --> LineMark : line
Chart --> PointMark : points
```

## The public renderer
Lines: 83-90
LineChartRenderer is the ViewBuilder entry returning AnyView. The renderer registry elsewhere in the shell calls it for the line chart pattern.
