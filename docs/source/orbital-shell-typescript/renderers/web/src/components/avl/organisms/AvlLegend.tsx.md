## What this file is for
Lines: 1-25

This file defines AvlLegend, a compact SVG legend of AVL symbol definitions. The header says each scene passes the set of symbol types it uses and the legend renders only those symbols with labels. In the code the choice is made by the zoom level. The file sits in the avl organisms folder of the web renderer. It imports React, useTranslate and the ZoomLevel type.

AvlLegendProps has a level, an optional color and an optional position. LegendItem is an interface with a label key for translation and a render function. The render function takes x, y and a color and returns a React element, so each legend symbol is a small drawing function and not a component.

## The item lists
Lines: 26-156

Four constant arrays hold the items for each level. APPLICATION_ITEMS has an orbital circle, an entity, a trait ellipse, a page square and an event flow line with an arrowhead. ORBITAL_ITEMS has the boundary, the nucleus, the trait ring, a page and an external link line. TRAIT_ITEMS has a state pill, an initial state with a dot, a transition arrow, an event and effects box and an animated circle for an external emit, whose size is animated with an SVG animate element. TRANSITION_ITEMS has a state, an effect, a slot target and a binding path.

Several drawings repeat between lists, for example the state pill and the page square. ITEMS_BY_LEVEL is a Record keyed by ZoomLevel, so TypeScript requires an entry for every level: application, orbital, trait and transition.

```mermaid
flowchart LR
A[ZoomLevel] --> B[ITEMS_BY_LEVEL]
B --> C[APPLICATION_ITEMS]
B --> D[ORBITAL_ITEMS]
B --> E[TRAIT_ITEMS]
B --> F[TRANSITION_ITEMS]
```

## The component
Lines: 158-207

AvlLegend is a React.FC with defaults: the primary color and a position of 10 by 360. It looks up the items for the level and computes the legend height from the item count and a spacing of 16, plus 16. The outer group has an opacity of 0.6. A rounded background rect is placed above the anchor point by that height. Each item is drawn at a y that depends on its index, by calling its render function with the symbol position and color, and a label drawn next to it with the translated text. The key is the label key, which is unique inside each list. The last line sets displayName.

## How the crate uses it
Lines: 206-206

The file exports the props type and the component. The scenes in the organisms folder are the intended users, but this file does not name them.
