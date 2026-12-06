## What this file is for
Lines: 1-12
This file renders the social proof molecule, a set of customer logos, quotes or badges used to build trust. It lives in the iOS shell's SwiftUI renderers under molecules, the tier of token styled grouped containers.

SocialProofMoleculeView is a struct conforming to View with props, onEvent and the theme. The body reads the items array.

## The three variants
Lines: 13-47
The body switches on the variant string, defaulting to logos. The case labels are string literals and the switch needs a default for all other strings.

The quotes variant draws an AtomGridLayout, a custom layout defined elsewhere, with up to three columns. Each item is a card with the quote in typographic quotation marks, shown only when non empty, and the name below in a muted caption. The text uses Unicode curly quotes. The surface helper gives each card its border and background.

The badges variant draws a grid of badges, one per item name, in the default style and medium size.

The default logos variant draws a grid where each cell has an optional logo image from ImageRenderer in a fixed square, with contain fit, and a centered muted name. The cell is drawn at sixty percent opacity so the logos stay in the background. Sizes all come from theme spacing tokens times a multiplier.

```mermaid
stateDiagram-v2
[*] --> Logos
Logos --> Quotes : variant quotes
Logos --> Badges : variant badges
```

## The public renderer
Lines: 50-57
SocialProofRenderer is the ViewBuilder entry returning AnyView with props, an unused modifier and an escaping onEvent. The shell's renderer registry, defined elsewhere, calls it.

```mermaid
flowchart LR
A[items] --> B[Variant switch]
B --> C[Quote cards]
B --> D[Badges]
B --> E[Logo cells]
```
