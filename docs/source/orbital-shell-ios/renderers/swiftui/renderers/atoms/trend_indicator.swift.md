## What this file is for
Lines: 1-10
This file renders the trend-indicator pattern, an arrow and percentage that show whether a number is going up, down or staying flat. It is in the atoms tier of the iOS SwiftUI renderers. TrendIndicatorAtomView holds props and onEvent and reads the theme.

## The body
Lines: 11-30
The body reads the optional value and the declared direction. Nothing is drawn unless a value or a direction is given. The direction is the declared one, or, when empty, up for a positive value, down for a negative one and flat for zero. The good flag says whether the movement is positive: up is good unless the invert prop flips it, so a falling cost can show green. The tint is muted for flat, success for good and error otherwise. The icon is trending-up, trending-down or arrow-right.

The percent text comes from Optional map, so it is nil without a value. An HStack shows the icon and, when showValue is true, the default, and a value exists, the text. The pattern if showValue, let shown = shown joins a bool and an optional binding in one condition. The accessibility label is the label prop or the direction with the text.

```mermaid
flowchart LR
A[value] --> B[direction]
B --> C[good or bad]
C --> D[tint]
B --> E[icon]
```

## Percent formatting
Lines: 32-38
The private function percent makes a NumberFormatter in the percent style with a plus sign as the positive prefix and at most two fraction digits. It divides the value by 100, because the formatter multiplies by 100, and falls back to the plain number if formatting fails.

## The renderer
Lines: 41-48
TrendIndicatorRenderer wraps the view in AnyView and CorePatternRegistry stores it under trend-indicator.

```mermaid
stateDiagram-v2
[*] --> up
[*] --> down
[*] --> flat
```
