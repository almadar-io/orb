## What this file is for
Lines: 1-14
range_slider.kt defines RangeSliderRenderer, the Compose function for the range-slider pattern. Despite its name it draws a single thumb Material Slider over a numeric range, with an optional value tooltip and tick marks. It is in generated.patterns.core under atoms, imports FontWeight and uses the shared renderer signature.

## Range and state
Lines: 15-37
The function reads the minimum (default 0), the maximum (default 100, forced to at least minimum plus one with coerceAtLeast so the range is never empty), the step (default 1), disabled and the incoming value. The current value is var value by remember(incoming), clamped with coerceIn, so a new value from the host resets it.

ticks is the number of step marks the Slider needs: when showTicks is true and the step is positive, it is the range divided by the step, minus one, converted to an Int and kept at zero or above. Material counts the interior marks, which is why it subtracts one. shown prints the value without a decimal when it is whole.

emit is a lambda that sends the action. It builds merged as the existing actionPayload object, or an empty object, plus a value entry, using the plus operator on maps. The envelope is built with eventEnvelope over props.merging, which replaces the actionPayload. So the declared payload and the value reach the app together.

```mermaid
flowchart LR
A[min max step] --> B[value state]
B --> C[Slider]
B --> D[emit payload]
```

## The slider
Lines: 38-61
A Column carries the aria label. With showTooltip it draws the current value above the slider in the xs size. The Slider takes the value, a valueRange written as minimum..maximum, the steps count, enabled and colors from SliderDefaults.colors based on the palette.

onValueChange snaps the raw float to the step grid: subtract the minimum, divide by the step, round, multiply back and add the minimum, then clamp. Without a step the raw value is used. This runs on every drag movement and only updates local state. onValueChangeFinished calls emit, so the app is notified once, when the finger lifts, not on every move. That keeps event traffic low.

```mermaid
sequenceDiagram
participant User
participant Slider
participant App as onEvent
User->>Slider: drags
Slider->>Slider: snap to step
User->>Slider: lifts finger
Slider->>App: action with value
```

The registry maps range-slider here.
