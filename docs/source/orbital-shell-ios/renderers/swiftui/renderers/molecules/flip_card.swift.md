## What this file is for
Lines: 1-21
This file draws a flip card on iOS: a card with a front face and a back face that turns over. It sits in the molecules folder of the SwiftUI renderers, and the comment says a molecule is a grouped container styled by tokens only. FlipCardMoleculeView is a struct that conforms to View with the props as an AnyCodable value, defined elsewhere, and an onEvent closure. It has no State and does not read the theme.

The body returns a FlipContainerRenderer, a renderer defined elsewhere that holds the flip behavior, and builds its props with AtomKit.child, which carries over context from the owner props. The flipped flag comes from the props, so the host decides which face is up. The click event is the onFlip event name, so tapping sends it and the kernel changes the flag. The children are two nodes, the front and back faces. A frame sets the height from a Tailwind-style name such as h-64, converted by AtomKit.tailwindSize, and the default is h-64.

```mermaid
flowchart LR
A[props flipped] --> C[FlipContainerRenderer]
B[front and back] --> C
D[onFlip] --> C
```

## Faces and the entry point
Lines: 23-44
The private face method reads the content for a key, front or back, from the props, and falls back to null. It returns a node dictionary of a box with large padding, rounded corners and a large shadow, filling the width and height, which holds a center node that centers the content. So each face is a plain description of a view tree, and the registry elsewhere draws it. A dictionary literal with a string key and an AnyCodable value is accepted because AnyCodable can be written as a literal.

FlipCardRenderer is a ViewBuilder function that wraps the view in AnyView with the signature shared by every renderer in this folder, so a registry elsewhere can look it up by pattern name. The molecule keeps no flip state, so the flip animation lives in FlipContainerRenderer, and this view only prepares its faces.

```mermaid
stateDiagram-v2
[*] --> Front
Front --> Back : flipped true
Back --> Front : flipped false
```
