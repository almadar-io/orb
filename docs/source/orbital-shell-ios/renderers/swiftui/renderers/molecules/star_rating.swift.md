## What this file is for
Lines: 1-10
This file renders the star rating molecule, a row of stars that shows or sets a rating. It is part of the iOS shell's SwiftUI renderers in the molecules tier.

StarRatingMoleculeView is a struct conforming to View with props, onEvent and the theme from the environment.

## Drawing the stars
Lines: 11-29
The body reads the maximum star count, floored at one, the value, the readOnly flag, whether precision is half, and a star side length chosen from the size prop and theme spacing tokens. An HStack holds a ForEach over zero up to the maximum.

For each star, fill is the part of the value that falls on that star, clamped between zero and one. A ZStack layers an outlined AtomStarShape, defined elsewhere, and a filled one in the warning color, masked to a rectangle whose width is the side times the fill. This clips the filled star at the left edge, which draws a half or partial star without extra assets.

A tap gesture calls pick unless the rating is read only. With half precision, tapping the star that is already fully set drops it to a half, and any other tap sets a whole star. Each star is hidden from accessibility because the row speaks for all of them.

```mermaid
flowchart LR
A[value] --> B[Fill per star]
B --> C[Outline star]
B --> D[Masked filled star]
C --> E[Row]
D --> E
```

## Accessibility and the action
Lines: 30-46
The row ignores its children and becomes one element with a label, a value such as 3.5 of 5, and the image trait when read only or the button trait otherwise. The accessibilityAdjustableAction modifier lets VoiceOver users swipe up or down to change the rating. The closure returns early if read only, and otherwise steps by one or one half and clamps between zero and the maximum.

The atomAction modifier registers the action name for tests, only when the rating is editable. The private pick function sends the action event with a payload holding the new value as a double.

```mermaid
stateDiagram-v2
[*] --> Rated
Rated --> Rated : tap star
Rated --> Rated : swipe up or down
```

## The public renderer
Lines: 48-55
StarRatingRenderer is the ViewBuilder entry returning AnyView with props, an unused modifier and an escaping onEvent. The renderer registry defined elsewhere in the shell calls it.
