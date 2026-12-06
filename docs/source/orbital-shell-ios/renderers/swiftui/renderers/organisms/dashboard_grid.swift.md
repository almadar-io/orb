## What this file is for
Lines: 1-12
This file draws the dashboard grid organism for the iOS shell's SwiftUI renderers: a responsive grid of cells where each cell can span several columns and rows. Instead of using a stock grid it implements its own layout algorithm. The tier comment says organisms are List, Form or ScrollView fragments.

AtomSpanKey conforms to LayoutValueKey, a SwiftUI protocol for passing a per-child value to a parent layout. Its static defaultValue is an array of two ints, the column span and the row span, both one by default.

## Choosing columns and planning placement
Lines: 10-72
DashboardGridLayout conforms to the Layout protocol, which lets a type measure and place its children itself. It stores maxColumns and spacing. The private method columns picks the column count from the width using the breakpoints in AlmadarBreakpoints: one under sm, at most two under md, at most three under lg, otherwise the maximum.

plan returns a tuple of frames and total height. It computes the cell width, then places each subview by first-fit packing. An occupied matrix of booleans grows with rows as needed. For each subview it reads the span from the layout value, clamps it to the column count, and tries rows from the top, scanning columns with allSatisfy to check that every needed cell is free. When found it marks the cells and records a spot, a tuple with named fields. The label break exits the inner loop once placed, and the outer while loop moves to the next row if no column fit.

The second phase computes row heights. Single row cells set the height of their row to the largest content height measured with sizeThatFits. Multi row cells then add extra height spread over their rows if they need more than the rows provide. The last phase turns heights into tops with a running cursor and maps the spots to CGRect frames.

```mermaid
flowchart LR
A[subviews] --> B[Occupied grid]
B --> C[Spots]
C --> D[Row heights]
D --> E[Frames]
```

## The Layout protocol methods
Lines: 74-85
sizeThatFits answers how large the layout wants to be. It takes the proposed width, or a default maximum width when none is proposed, and returns that width with the height from plan. placeSubviews calls plan again with the final bounds width and places each subview at its frame, with a top leading anchor and a proposal of the frame size. The cache parameter has the type of an empty tuple, so no cache is used and the plan is recomputed each time. The inout keyword passes a value by reference that the function may change.

```mermaid
sequenceDiagram
participant SwiftUI
participant Layout
participant Plan
SwiftUI->>Layout: sizeThatFits
Layout->>Plan: plan width
Plan->>Layout: frames and height
SwiftUI->>Layout: placeSubviews
```

## The view and the entry point
Lines: 87-123
DashboardGridOrganismView reads the cells array from props. It builds a DashboardGridLayout with columns clamped between two and four and a gap converted by AtomKit.space. Inside, ForEach draws one BoxRenderer per cell with fixed props for padding, border and rounding, and with the cell content as its only child. The layoutValue modifier attaches the column and row span of the cell as the AtomSpanKey value, which the layout reads in plan.

DashboardGridRenderer is a ViewBuilder function returning AnyView, the type-erased wrapper that lets a registry defined elsewhere store every renderer under one signature.
