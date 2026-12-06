## What this file is for
Lines: 1-14
trend_indicator.kt defines TrendIndicatorRenderer, the Compose function for the trend-indicator pattern, a small arrow with an optional percent change, colored green for good news and red for bad. It is in generated.patterns.core under atoms, imports FontWeight and uses the shared renderer signature.

## Direction and meaning
Lines: 15-34
The function reads the palette and the value, with Float.NaN as the absent marker, and a direction prop. direction is the given prop when non empty, and otherwise flat for a missing or zero value, up for positive and down for negative, in a chain of if expressions. Nothing is drawn unless a value or a direction exists, which is the outer if.

good says whether the movement is good news: normally up is good, and the invert flag swaps that so a falling cost can be green. color is the muted foreground for flat, success for good and error otherwise.

The size picks a text key and an icon scale through when expressions. The percent text comes from NumberFormat.getPercentInstance with at most two fraction digits, applied to the value divided by one hundred, with a plus sign added for positive values. The description for accessibility is the label prop or the direction plus the formatted text.

```mermaid
flowchart LR
A[value] --> B[direction]
B --> C[good or bad]
C --> D[color]
```

## Drawing
Lines: 35-46
A Row carries almadarStatus, which merges its children into one accessibility node with a polite live region, so a change in the number is announced. It draws an arrow icon: arrow-up, arrow-down or arrow-right for flat, tinted with the color. When showValue is true, which is the default, and the text is not empty, it draws the formatted text in a medium weight and the same color.

```mermaid
stateDiagram-v2
[*] --> Flat
Flat --> Up : value above zero
Flat --> Down : value below zero
```

The registry maps trend-indicator here, and stat card patterns compose it. The percent formatting is done on the host with the device locale.
