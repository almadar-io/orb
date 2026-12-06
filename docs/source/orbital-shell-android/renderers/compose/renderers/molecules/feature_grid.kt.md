## What this file is for
Lines: 1-30

This file renders a feature grid on Android by building a simple grid of feature cards. It is a molecule renderer in the Compose shell with props as JSON, a Modifier and an onEvent callback, and it is the smallest kind of renderer: it only translates props and delegates.

## Translating to a grid
Lines: 14-30

FeatureGridRenderer reads the items as JSON objects. It then calls SimpleGridRenderer, defined elsewhere, with a props object built by almadarJson. The column count comes from the columns prop with a default of three, and is passed as cols. The gap defaults to md. The accessibility label and the source trait are passed along, so events keep their origin.

The children are the items, each copied with the type field set to feature-card using merging, a helper defined elsewhere that adds entries to a JSON object. So the grid receives an ordinary list of child nodes, and each is drawn by the renderer registered for feature-card, which is FeatureCardRenderer in feature_card.kt. The Modifier and the event callback are passed through unchanged.

This is the same composition idea the other molecules use: a renderer builds the props of another renderer as JSON, rather than calling a layout directly.

```mermaid
flowchart LR
A[FeatureGridRenderer] --> B[SimpleGridRenderer]
B --> C[feature-card children]
C --> D[FeatureCardRenderer]
```

```mermaid
sequenceDiagram
Props->>FeatureGridRenderer: items and columns
FeatureGridRenderer->>SimpleGridRenderer: cols gap children
SimpleGridRenderer->>FeatureCardRenderer: one node per item
```

The pattern registry, defined elsewhere, maps the pattern name to this function.
