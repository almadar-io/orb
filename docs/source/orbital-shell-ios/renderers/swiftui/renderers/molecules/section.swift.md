## What this file is for
Lines: 1-10
This file renders the section molecule, a content block with an optional title, description, action and divider, in one of several visual variants. It is part of the iOS shell's SwiftUI renderers in the molecules tier.

SectionMoleculeView is a struct conforming to View with props, onEvent and the theme from the environment.

## The body
Lines: 11-38
The body reads the title, description, an optional action node and the variant. It builds a rounded rectangle shape from the container radius token and a hasHeader flag that is true when any of the three header parts exists.

A VStack holds the header, an optional divider and the children. The header is an AtomFlowLayout so the action wraps below the text on narrow screens. The text group has an h4 title and a muted description. The action is a node drawn by RenderChild, defined elsewhere, which turns a node back into a view.

After the stack, modifiers apply the look. Padding comes from the inset function, the background is the card color for the card variant, muted for filled, and clear otherwise, and the shape clips the result. The border overlay is drawn only for the bordered and card variants, otherwise its color is clear. Using a clear color instead of removing the overlay keeps the view structure the same.

```mermaid
flowchart LR
A[Title and description] --> B[Action]
B --> C[Divider]
C --> D[Children]
D --> E[Variant styling]
```

## Padding tokens
Lines: 40-48
The private inset function maps a padding token to a number with a switch. None gives zero, sm gives space3, lg gives space6, xl gives space8, and anything else gives space4. All numbers come from the theme's spacing scale, so the section never uses raw numbers.

```mermaid
stateDiagram-v2
[*] --> Default
Default --> Card : variant card
Default --> Filled : variant filled
Default --> Bordered : variant bordered
```

## The public renderer
Lines: 51-58
SectionRenderer is the ViewBuilder entry returning AnyView with props, an unused modifier and an escaping onEvent. The shell's renderer registry, defined elsewhere, calls it.
