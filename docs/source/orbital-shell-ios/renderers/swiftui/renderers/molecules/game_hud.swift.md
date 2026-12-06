## What this file is for
Lines: 1-22
This file renders the game heads-up display for the iOS shell: a set of stat badges such as health, mana and score. It belongs to the SwiftUI renderers in the molecules tier.

GameHudMoleculeView is a struct conforming to View with props, an onEvent closure and the theme from the environment. The computed stats property picks its data in priority order using if let, which unwraps an optional only when it holds a value. It prefers a stats array, then an items array, then an elements array converted by convert, and finally a built in sample of four stats for HP, MP, Score and Level.

## Converting elements
Lines: 23-42
The convert function maps a legacy element description to a stat. A switch on the type string supplies a default label: health-bar becomes Health, score-display becomes Score, lives becomes Lives, timer becomes Time, and anything else keeps its own type name. Declaring let fallback without a value and assigning it in every branch is Swift's definite initialization rule.

A mutable dictionary is then filled by looping over the keys value, icon, assetUrl, format and max, copying only those present. The badge function renders one stat with StatBadgeRenderer, defined elsewhere, merging in the size prop.

```mermaid
flowchart LR
A[Stats] --> B[Items]
B --> C[Elements]
C --> D[Sample stats]
```

## Splitting and choosing a layout
Lines: 44-64
The body splits the list into a left half and a right half using a midpoint of count plus one over two, with prefix and dropFirst. The veil, an opacity, is 0.4 when transparent is true and 1.0 otherwise.

The layout function is a ViewBuilder that chooses among three forms. A position of corners gives the corners layout, a variant of bar gives the bar layout, and everything else gives the floating layout. Strings are the dispatch keys, with defaults of top and floating.

## The three layouts
Lines: 66-109
The corners layout is an HStack with a left aligned VStack, a Spacer, and a right aligned VStack. The bar layout uses ViewThatFits, which picks the first child that fits the horizontal space: a row with both groups, or a wrapping AtomFlowLayout when the screen is too narrow. It then adds padding, a translucent card background and a border.

The floating layout puts all badges in an AtomFlowLayout inside a rounded, bordered, translucent card. All spacing, colors and radii come from theme tokens.

```mermaid
stateDiagram-v2
[*] --> Floating
Floating --> Corners : position corners
Floating --> Bar : variant bar
Corners --> [*]
Bar --> [*]
```

## The public renderer
Lines: 111-118
GameHudRenderer is the ViewBuilder entry returning AnyView. It takes props, an unused modifier and an escaping onEvent. The shell's renderer table, defined elsewhere, uses it for the game HUD pattern.
