## What this file is for
Lines: 1-10
This file renders the health-bar pattern, a game stat shown as hearts, a bar, a progress bar with level, or plain numbers. It is in the atoms tier of the iOS SwiftUI renderers. HealthBarAtomView holds props and onEvent and reads the theme.

## The body
Lines: 11-31
The body reads current (default 3), max (default 5), and computes a fraction clamped between 0 and 1, guarding against a zero maximum. It reads the format (default hearts), the size, the animated flag and builds a summary string such as three slash five.

A Group contains a switch on the format. The bar case calls bar with a tint from barTint, the thickness and a width of twice space12. The progress case calls progress. The numeric case shows the summary text in a monospaced font. The default case shows hearts. Switch arms inside a ViewBuilder may each return a different view type.

An animation applies the theme's transition when animated is true, tracking the fraction. Accessibility ignores the children, labels the element Health and gives the summary as its value.

```mermaid
flowchart LR
A[format] -->|hearts| B[hearts]
A -->|bar| C[bar]
A -->|progress| D[progress]
A -->|numeric| E[summary text]
```

## Hearts and bar
Lines: 33-60
The hearts function loops over a range from zero to the maximum with ForEach, drawing a filled heart in the error color for indexes below current and an outline heart in the muted color otherwise. The font grows with the size.

The bar function reads an optional fillAsset URL. A GeometryReader gives the bar's width. A ZStack draws a muted pill track and then a fill whose width is the full width times the fraction. The fill is a colored pill, or an AsyncImage with the tint as placeholder when an asset is given, clipped to a pill shape.

## Progress, thickness and tint
Lines: 62-98
The progress function reads an optional level and a label suffix. An HStack shows a Lv badge on the accent color when a level exists, then a VStack with the bar, in the accent color and without a fixed width, and a monospaced label of current slash maximum with the suffix when showLabel is true, the default.

The thickness function maps sm, lg and the default to space2, space4 and space3. The barTint function picks the success color above 0.66, warning above 0.33 and error below, using a nested conditional expression.

```mermaid
stateDiagram-v2
[*] --> Healthy
Healthy --> Warning : fraction at most 0.66
Warning --> Critical : fraction at most 0.33
```

## The renderer
Lines: 100-107
HealthBarRenderer wraps the view in AnyView and CorePatternRegistry stores it under health-bar.
