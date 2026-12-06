## What this file is for
Lines: 1-19
This file renders the range-slider pattern, a draggable slider for choosing a number between a minimum and a maximum. RangeSliderRenderer is a unit struct with an associated NAME constant, and the trait implementation returns it as the pattern name. The registry argument is not needed, so its name starts with an underscore.

## Reading props and sizes
Lines: 20-63
render merges a base class with the className prop. It reads min, max, value, step, disabled, showTicks, showTooltip and size. The value defaults to the minimum, using one call to get_number_or inside another. Two match expressions give the track and thumb size classes for sm, lg and the default.

The percent is the position of the value in the range, computed only if max is greater than min and clamped to zero to one hundred. A buffered amount is an optional number, clamped through Option::map. The tick count is computed only when ticks are shown and the step is finite and positive, as the whole number of steps capped at twenty with min, which keeps the page from filling with marks.

The action name and an optional payload object are read. The payload uses as_object and cloned, so it is an Option of a map, and the event sink is copied from the view.

## The element
Lines: 64-91
The rsx output draws a track, an optional buffered bar, a filled bar with the percent width, and a hidden native input of type range that sits over the whole track with zero opacity and catches mouse and keyboard input. The aria value attributes are set from the numbers. The oninput closure returns early if disabled, parses the text of the event with parse::<f64> and, when it succeeds and an action exists, builds a payload from the clone of the base payload plus a value field and sends it through the sink. unwrap_or_default gives an empty map when no payload was given. A drawn thumb is placed at the percent position, and an optional tooltip shows the value, appearing on focus or press through group classes.

```mermaid
sequenceDiagram
participant User
participant Input
participant Closure
participant Sink
User->>Input: drag
Input->>Closure: oninput
Closure->>Sink: action with value
```

## Ticks and use in the crate
Lines: 92-101
When the tick count is above zero, a row of thin marks is drawn with a for loop over an inclusive range, each with a left offset as a percentage. The registry, defined elsewhere, registers this renderer under the name range-slider.
