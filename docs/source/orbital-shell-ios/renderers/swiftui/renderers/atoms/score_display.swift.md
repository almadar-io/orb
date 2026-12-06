## What this file is for
Lines: 1-10
This file renders the score-display pattern, a number with an optional label and icon, for game scores. It is in the atoms tier of the iOS SwiftUI renderers. ScoreDisplayAtomView holds props and onEvent and reads the theme.

## The body
Lines: 11-38
The body reads the number from the value prop, falling back to the score prop and then to zero, using the double question mark chain on optionals. A NumberFormatter formats it in the decimal style. An immediately called closure sets the style, applies the locale prop if one is given and returns the formatted string, or the plain number when formatting fails.

An HStack shows an optional asset image, or an icon from IconMap.resolve, then the label in a muted color, then the number with monospacedDigit so the width does not jump while the score changes. The font size comes from sizeKey, applied bold. For accessibility the children are ignored, the label is the label prop or Score, and the value is the formatted text.

```mermaid
flowchart LR
A[value or score] --> B[NumberFormatter]
B --> C[shown text]
C --> D[HStack]
```

## Size and renderer
Lines: 40-57
The private function sizeKey maps sm, lg and xl to the type scale keys sm, 2xl and 4xl, and anything else to lg. ScoreDisplayRenderer wraps the view in AnyView and CorePatternRegistry stores it under score-display.

```mermaid
stateDiagram-v2
[*] --> sm
[*] --> lg
[*] --> xl
```
