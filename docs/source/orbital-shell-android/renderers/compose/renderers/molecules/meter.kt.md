## What this file is for
Lines: 1-43
This file defines MeterRenderer, a gauge that can be shown as a linear bar, a segmented bar or a radial circle, with thresholds that choose its color. It is a molecule in the Android shell with the usual signature of props, modifier and onEvent. The OptIn annotation covers the experimental FlowRow.

The function reads value, min, max, label, unit, the variant and the segment count. thresholds is a list of Pair of Float and String, built from the thresholds prop by mapping each object to a value and a color name with the CSS variable wrapper stripped, and falling back through ifEmpty to three default thresholds: error, warning and success. toneFor is a lambda that converts a value into a percentage of max and returns the color of the first threshold that is not exceeded, or the last one. firstOrNull and the Elvis operator make that safe.

range and percentage are computed with guards against a zero range, and coerceIn clamps the percentage between 0 and 100. formatted drops the decimal part for whole numbers and uses one decimal otherwise.

```mermaid
flowchart LR
A[value] --> B[percentage]
C[thresholds] --> D[toneFor]
B --> E[display]
D --> E
```

## Actions and states
Lines: 44-60
actionRow is a composable lambda showing ghost buttons for each action that has an event, each sending the current value as payload. The description for accessibility joins the label and the display text. An if chain shows LoadingStateRenderer while loading, ErrorStateRenderer on an error, and otherwise the meter inside an AlmadarPanel.

## Radial, segmented and linear
Lines: 61-115
The radial variant shows the label, a circular ProgressBarRenderer and the value in the middle. The linear and segmented variants share a header row with the label on one side and the value on the other. In the segmented variant, lit is the rounded number of segments to fill with Math.round, and a for loop over a range draws segment boxes, each lit one colored by toneFor at its own position and unlit ones muted. Optional threshold labels sit below. The plain linear variant draws a linear ProgressBarRenderer with the min and max values below it.

```mermaid
stateDiagram-v2
[*] --> Loading
Loading --> Error : error set
Loading --> Radial : variant radial
Loading --> Segmented : variant segmented
Loading --> Linear : default
```

The renderer registry of the shell maps the meter pattern to this function.
