## What this file is for
Lines: 1-19
This file draws the alert molecule on iOS: a bordered box with an icon, an optional title, a message, optional action buttons and an optional close button. It sits in the molecules folder of the SwiftUI renderers, and the comment says a molecule is a grouped container styled by tokens only. AlertMoleculeView is a struct that conforms to View, with the props as an AnyCodable value and an onEvent closure, both defined elsewhere.

The body reads the variant, which defaults to info, the title, the message, nested child nodes, plain text children joined into prose, and the dismiss event. It then picks a tint from the theme for the variant and makes a rounded rectangle from the container radius. compactMap keeps only the children that are scalars, and filter keeps only those that are dictionaries.

```mermaid
flowchart LR
A[props] --> B[variant tint]
A --> C[title]
A --> D[children or message]
A --> E[actions]
```

## Layout and content
Lines: 20-46
An HStack puts the icon first. The icon name comes from the props or from the private glyph method, which uses a switch on the variant: success, warning, error or the info default. Next comes a VStack with the title as a heading, then either nested children through AtomChildren or a text line made of the prose or the message, and a horizontal wrapping StackRenderer for actions. When a dismiss event is set, a ghost close button is built through ButtonRenderer. All of these are other renderers or helpers defined elsewhere, which shows composition: the alert builds its pieces from the same nodes any page uses.

The container then gets padding, a surface background, a clip to the shape, a border in the tint and a card shadow. For accessibility it contains its children, and errors and warnings carry the updatesFrequently trait, so assistive tools announce changes. The trait expression uses a conditional that returns an empty array for no trait.

```mermaid
stateDiagram-v2
[*] --> Info
Info --> Success : variant
Info --> Warning : variant
Info --> Error : variant
```

## The renderer entry point
Lines: 48-65
The glyph method sits at the end of the struct. AlertRenderer is a ViewBuilder function with the shared signature of renderers in this folder. It wraps the view in AnyView so a registry elsewhere can call it by pattern name.
