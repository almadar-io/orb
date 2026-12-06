## What this file is for
Lines: 1-10
This file renders the input group molecule, a text input with optional addons on its left and right sides. It is part of the iOS shell's SwiftUI renderers in the molecules tier.

InputGroupMoleculeView is a struct conforming to View with props, onEvent and the theme from the environment.

## The addon helper
Lines: 11-20
The private addon function is marked ViewBuilder and takes a key. If the props hold a node under that key, found with if let, it renders it with AtomSlot in a small variant, padded horizontally, stretched to the available height, given a muted background and a bordered rectangle overlay. When no node exists the function emits nothing, which a ViewBuilder allows.

```mermaid
flowchart LR
A[Addon key] --> B[Node present]
B --> C[AtomSlot]
C --> D[Muted bordered box]
```

## The body
Lines: 22-32
The body copies the props dictionary into a mutable local, removes the leftAddon and rightAddon keys, and re-adds the action and onChange names as strings only when they are non empty. The reason is that the inner InputRenderer should see ordinary input props and not the addon nodes.

It returns an HStack aligned at the bottom with no spacing: the left addon, the InputRenderer built from the cleaned dictionary, and the right addon. The explicit return follows statements in the body. The whole group stretches to the full width.

## The public renderer
Lines: 35-42
InputGroupRenderer is the ViewBuilder entry returning AnyView with props, an unused modifier and an escaping onEvent. The renderer registry, defined elsewhere, calls it for the input group pattern, and InputRenderer itself is another shared renderer outside this file.

```mermaid
sequenceDiagram
participant R as InputGroupRenderer
participant V as InputGroup view
participant I as InputRenderer
R->>V: props
V->>I: props without addons
```
