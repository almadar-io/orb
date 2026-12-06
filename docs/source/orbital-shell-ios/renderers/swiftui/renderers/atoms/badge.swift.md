## What this file is for
Lines: 1-10
This file renders the badge pattern, a small pill with a label, an optional icon and an optional remove button. It sits in the atoms tier of the iOS SwiftUI renderers. BadgeAtomView holds props and onEvent and reads the theme from the environment.

## The body
Lines: 11-42
The body reads the variant, defaulting to default, and the size, defaulting to sm. The label comes from AtomKit.text and an optional amount from AtomKit.scalar. The text combines them: Optional map applies a closure only when the amount exists, joining label and amount, and the double question mark falls back to the label alone.

The palette function returns a tuple of three colors, and the code destructures it in one let: fill, ink and edge. A tuple groups values without declaring a type. A font key is chosen from the size.

The badge is drawn only if there is text, an icon or a remove event. An HStack holds an optional image from IconMap.resolve, the text, and a Button for removal that sends the onRemove event with eventEnvelope(props). Modifiers set the bold font, ink color, padding that grows for large sizes, fill, pill clip and a hairline border. Accessibility combines children unless a remove button needs to stay separate.

```mermaid
flowchart LR
A[BadgeAtomView] --> B[icon]
A --> C[label text]
A --> D[remove button]
A --> E[palette]
```

## The palette
Lines: 44-56
The private palette function switches on the variant and returns fill, ink and edge colors from the theme. Primary and secondary use solid theme colors with a clear edge from AtomKit.clear. Success, warning, danger or error, and info use a tint of the status color at 0.1 opacity with that color as the edge. Neutral and the default use muted tones with the border color. A case can list several patterns, as in danger and error sharing one arm.

```mermaid
classDiagram
class palette
palette --> primary
palette --> success
palette --> neutral
```

## The renderer
Lines: 59-66
BadgeRenderer wraps the atom in AnyView and is the entry CorePatternRegistry stores under badge.
