## What this file is for
Lines: 1-50
RangeSlider is a custom-styled slider atom. A transparent native range input handles all interaction, and styled divs draw the track, fill, buffered region, thumb and tooltip on top.

The file begins with a small helper, useSafeEventBus. It calls useEventBus inside try and catch, and on failure returns a stub with emit, on and once that do nothing. This lets the slider work outside an event bus provider, since the hook throws when none exists.

RangeSliderSize is a union of sm, md and lg. RangeSliderProps extends the div attributes without onChange and the A11yProps keys, plus A11yProps. It adds min, max, value, step, showTooltip, showTicks, buffered, size, disabled, an action typed EventEmit with a number payload, actionPayload, an onChange taking a number, and a formatValue function.

## Setup
Lines: 52-108
Two Records map sizes to track and thumb classes. The component is a forwardRef over a div with defaults for min, max, value and step. State holds isDragging and showTip, and a ref points to the input.

The percentage is the position of the value within the range, guarded against max equal to min. The buffered percentage is capped at 100. displayValue uses formatValue when given and String otherwise.

handleChange is memoized with useCallback. It converts the input text to a number, calls onChange, and when action is set emits UI colon action with the actionPayload spread first and the value last. Spreading an optional object is allowed, and undefined spreads as nothing. tickCount is capped at 20 so the tick row stays small.

```mermaid
flowchart LR
A[native range input] --> B[handleChange]
B --> C[onChange callback]
B --> D[eventBus emit]
```

## Layers of the control
Lines: 110-209
The markup is stacked layers inside a relative container. A background track, an optional buffered bar and a filled bar are absolutely positioned and centered with a transform. The native input sits on top with zero opacity and full size, so it receives all mouse and touch events. Its mouse and touch handlers set dragging and tooltip state, and focus and blur show or hide the tooltip. It also carries ARIA value attributes, including aria-valuetext from displayValue.

The visual thumb is a pointer-events-none div positioned at the percentage with a translate, which scales while dragging.

## Tooltip and ticks
Lines: 211-251
A tooltip shows the display value above the thumb when showTooltip and showTip are both true. Ticks render when showTicks is on and the count is above zero: Array.from creates tickCount plus one marks, each positioned by its fraction. Media controls elsewhere in the crate can use the buffered prop for a seek bar.
