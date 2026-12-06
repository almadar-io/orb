## What this file is for
Lines: 1-32
This is the Dioxus renderer for the trend-indicator pattern, a small arrow with a percentage that shows whether a number is going up, down or flat. The header says a generator wrote it from a template, so changes belong to that template. It sits in the core atoms folder of the Dioxus renderer crate.

TrendIndicatorRenderer is a unit struct with a NAME constant, and the DioxusPatternRenderer trait impl supplies pattern_name and render.

## Deciding the direction
Lines: 33-62
The value prop is read as an Option of a number and filtered with is_finite, so NaN and infinity count as absent. If there is neither a value nor a declared direction, the function returns an empty rsx block early, so nothing is drawn.

The direction is the declared string if present, else it is computed from the value in a closure passed to unwrap_or_else. The closure uses match with guards, the if conditions after a pattern, to choose up, down or flat from the sign. unwrap_or_else delays that work until it is needed.

The invert flag swaps the meaning of good and bad. A match on the tuple of direction and invert gives text-success for up without invert or down with invert, using an or-pattern with the bar to join two cases. Flat is muted, and everything else is error. The size class and the arrow glyph come from further matches on strings.

```mermaid
flowchart LR
A[value] --> B[direction]
C[direction prop] --> B
B --> D[color class]
B --> E[arrow glyph]
F[invert] --> D
```

## Formatting and markup
Lines: 63-81
The percentage is built with Option::map. The number is multiplied by 100, rounded and divided by 100, giving two decimals. A zero result becomes the text 0 percent, and anything else uses the format spec plus sign, which prints an explicit plus for positive numbers.

The label for assistive tech is the label prop or a string made from the direction and the formatted number. The match on a reference to the Option avoids moving it. The rsx span has role status, an aria-label, the shared root attributes, the arrow and, when showValue is true, the number in a nested span. The registry, defined elsewhere, runs this whenever a spec names trend-indicator.

```mermaid
sequenceDiagram
participant P as Props
participant R as Renderer
participant E as Element
P->>R: value and direction
R->>R: round and format
R->>E: span with arrow and text
```
