## What this file is for
Lines: 1-32
This file renders the meter molecule, a value shown against a range as a linear bar, a segmented bar or a radial ring. It belongs to the iOS shell's SwiftUI renderers in the molecules tier.

MeterMoleculeView is a struct conforming to View with props, onEvent and the theme. Computed properties read minimum, maximum and value as doubles. The percentage property turns the value into a fraction of the range, clamped between zero and one, and is zero if the range is not positive. The shown property formats the value as an integer when it is whole, and with one decimal otherwise, and appends the unit.

The color function chooses a color for a percentage. With no thresholds it uses error up to 30, warning up to 70 and success above. With thresholds it returns the color of the first threshold whose value is at or above the amount, using a for loop with a where clause, and falls back to the last threshold's color.

## The body
Lines: 34-63
The body handles loading and error states with LoadingStateRenderer and ErrorStateRenderer, shared molecules defined elsewhere. Otherwise it switches on the variant string. The radial and segmented names pick their own views and everything else uses linear. An actions row follows. The container is surfaced, grouped, and given an accessibility label and value.

The private header view shows the label on the left and the value on the right, each controlled by props.

```mermaid
stateDiagram-v2
[*] --> Loading
Loading --> Error : error text
Error --> Linear : default
Linear --> Segmented : variant
Linear --> Radial : variant
```

## Bar variants
Lines: 65-96
The linear view lays out a header, a GeometryReader, and min and max captions. The track is a muted Capsule with a colored Capsule over it, whose width is the container width times the percentage. The segmented view makes a number of small rounded rectangles, from the segments prop with a floor of one, and fills the first active count, each colored by its own position in the range.

## Radial ring and actions
Lines: 98-139
The radial view picks a side and a stroke width from the size prop using nested conditionals and theme spacing tokens. A ZStack draws a muted circle, a trimmed circle that covers the fraction of the ring, rotated minus ninety degrees so it starts at the top, with a round line cap, and the value text in the middle.

The actions property is a ViewBuilder that filters the actions with AtomKit.actionable and, if any remain, shows a button row. Each button's props come from AtomKit.actionProps, and when the routed action has no payload of its own the current value is merged in as the payload.

MeterRenderer at the end is the ViewBuilder entry returning AnyView, called by the registry defined elsewhere.

```mermaid
flowchart LR
A[Value and range] --> B[Percentage]
B --> C[Threshold color]
C --> D[Linear]
C --> E[Segmented]
C --> F[Radial]
```
