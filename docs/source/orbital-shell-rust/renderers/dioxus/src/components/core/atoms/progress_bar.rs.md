## What this file is for
Lines: 1-29
This file renders the progress-bar pattern in three styles: a linear bar, a circular ring and a stepped bar made of segments. ProgressBarRenderer is a unit struct with an associated NAME constant, and the trait implementation returns it as the pattern name. The view and registry arguments are unused.

## Numbers and colours
Lines: 30-65
render reads value and max, with defaults of zero and one hundred. The percentage is computed only when max is positive, which avoids dividing by zero, and clamped to the range zero to one hundred with clamp. Text forms are prepared: a width string and a rounded percent label, using round and a cast to i64.

The colour comes from the color prop, ignoring an empty string, or from variant. Two match expressions turn the colour word into a Tailwind fill class and a CSS variable used for the SVG stroke, with error and danger sharing an arm. The label shows if showPercentage or showLabel is true. The aria label is the prop, or the label, or the percentage text, using unwrap_or_else with a closure.

## The circular style
Lines: 66-83
For the circular type, a match on the size gives a tuple of a radius and a size class, using tuple destructuring in the let. The circumference is two pi times the radius, and the dash offset is the circumference times the unfilled fraction. An svg draws a muted background circle and a coloured circle with stroke-dasharray and stroke-dashoffset, rotated so progress starts at the top. This is a standard trick: a dashed stroke whose offset hides the unfinished part of the ring. The role progressbar and the aria value attributes make it readable to assistive technology.

## The stepped style
Lines: 84-99
The stepped type reads a step count, at least one, and computes how many steps are filled as a fraction of the total. A Vec of width strings is built with a range, map and collect, where each step is clamped between empty and full. The rsx shows an optional header with the label and percentage, and a row of small bars whose inner fill uses those widths.

```mermaid
flowchart LR
A[value and max] --> B[percentage]
B --> C{progressType}
C -->|circular| D[svg ring]
C -->|stepped| E[segments]
C -->|linear| F[single bar]
```

## The linear style
Lines: 100-108
The default is a single track with an inner bar whose width is the percentage, with an optional header row for the label and percentage text. The registry, defined elsewhere, registers this renderer under the name progress-bar.
