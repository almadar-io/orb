## What this file is for
Lines: 1-21
This file draws the counter template for the iOS shell's SwiftUI renderers: a count with increment, decrement and reset buttons. The tier comment says templates are content only. The file does not draw views directly: it builds a tree of pattern nodes and hands the tree to the generic renderer.

CounterTemplateView is a View struct with props and an onEvent closure. The computed property entity returns the entity prop only when it is a dictionary, using guard with an optional binding, and size reads the size prop with a default of md. body draws only when an entity exists, calling RenderChild, defined elsewhere, on the tree built by the method tree.

## Building nodes
Lines: 23-46
node builds one pattern node: it merges the given values with a type key, using the dictionary merging method with a closure that keeps the new value on a clash, and wraps the result with AtomKit.child, so every node inherits the parent props.

step builds an increment or decrement button node. It is a function of a minus flag, a label flag and a variant. The event name comes from the decrementEvent or incrementEvent prop, falling back to the onDecrement or onIncrement callback prop. The disabled state is read from the entity. A var dictionary lets it add a label only when requested. reset builds a ghost button with the reset event. count builds the large number as a typography node, with a size that depends on the size prop, and the count read from the entity with a default of zero.

```mermaid
flowchart LR
A[props and entity] --> B[node]
B --> C[step]
B --> D[reset]
B --> E[count]
```

## Choosing the layout
Lines: 48-78
tree picks a layout from the variant prop. The minimal variant is a horizontal stack of minus, count and plus. Otherwise a column is built from a title and the count, with a range text under the count for the full variant, then a horizontal stack with the two step buttons, and a reset button when showReset is true, which is the default. Everything is wrapped in a vertical stack and a small container with padding. Gaps and sizes are token names such as lg and xl, not numbers.

```mermaid
stateDiagram-v2
[*] --> Minimal
[*] --> Standard
[*] --> Full
Standard --> Full : label and range text
```

## How the rest of the crate uses it
Lines: 81-88
CounterTemplateRenderer is a ViewBuilder function returning AnyView. Type erasure lets a registry defined elsewhere store every renderer under one signature of props, optional modifier and onEvent. The event names that the buttons send come from props, so the program that mounts this template decides what a press means.
