## What this file is for
Lines: 1-16
This file renders the lightbox molecule, a full screen image viewer with previous and next buttons, a close button, a caption and a counter. It is part of the iOS shell's SwiftUI renderers, molecules tier.

LightboxMoleculeView is a struct conforming to View. Its State property index holds the current image and is declared without a default, so a custom init sets it. The init copies props and onEvent, then writes _index, the synthesized storage of the property wrapper, with State(initialValue:) taken from the currentIndex prop. This is how SwiftUI seeds a State value from input.

## The body
Lines: 18-58
The body reads the images array and renders only when isOpen is true and the list is not empty. The current index is clamped with min and max. A ZStack layers a scrim color, the ImageRenderer with the image source, which may be a plain string or an object with a src, and three overlay groups.

The first group is an HStack with previous and next buttons, each shown only when a neighbor exists. The second is a VStack with a close button at the top right, wired to the closeAction prop, and at the bottom an optional caption and an optional counter such as one of five. The container fills the screen, groups its accessibility children and carries the modal trait.

```mermaid
flowchart LR
A[Images] --> B[Clamp index]
B --> C[Image layer]
B --> D[Step buttons]
B --> E[Caption and counter]
```

## The step helper
Lines: 60-66
The private step function builds a secondary small icon button. Its action is the local lightbox-step marker, and its onEvent closure ignores the event and assigns index to the target. Because the closure captures the view and mutates State, navigation happens inside the shell with no round trip to the runtime.

```mermaid
stateDiagram-v2
[*] --> Closed
Closed --> Open : isOpen
Open --> Open : step
Open --> Closed : closeAction
```

## The public renderer
Lines: 69-76
LightboxRenderer is the ViewBuilder entry returning AnyView with props, an unused modifier and an escaping onEvent. The renderer registry, defined elsewhere, calls it.
