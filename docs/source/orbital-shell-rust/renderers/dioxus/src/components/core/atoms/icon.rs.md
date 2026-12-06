## What this file is for
Lines: 1-13
This file renders the icon pattern as an inline SVG. The icon drawings come from the Lucide set, stored as data files in the crate's assets folder and embedded in the binary. The file works out the name of the icon, finds its drawing nodes, and emits an svg element with the right size, colour and animation classes.

IconNode is a type alias for a tuple of a tag name and a sorted map of attributes. A type alias gives a long type a short name without creating a new type.

## Static lookup tables
Lines: 14-41
LUCIDE_NODES and LUCIDE_ALIASES are statics of type LazyLock. A LazyLock runs its closure once, the first time it is used, and keeps the result, which suits a table that is big and costs time to parse. The include_str macro puts the content of a JSON file into the binary at compile time, and serde_json::from_str turns it into a HashMap. The expect message says the pinned assets must be valid.

LUCIDE_PASCAL maps the PascalCase form of every icon name to its kebab case name, using kebab_to_pascal from core. LUCIDE_ALIAS_PASCAL does the same for aliases, whose keys are sorted first so that when two keys give the same PascalCase the choice is deterministic, using the entry API with or_insert_with.

## Finding and drawing nodes
Lines: 42-96
icon_nodes returns a slice with a static lifetime, which is a reference that stays valid for the whole program because it points into a static table. It tries the alias table by the name, then the PascalCase maps, falls back to the name itself, and then looks up the nodes, with a fallback icon of a circle with a question mark. Chained or_else calls on Option make a search order.

icon_node_attrs converts a map of attribute names and values into Dioxus Attributes. The Attribute::new function needs a static string for the name, so a match maps each known name, such as cx, d and points, to a literal of the same text. An unknown name hits unreachable, which panics, because the assets are pinned. render_icon_node matches on the tag name and emits the right rsx element for path, circle, rect, polyline, line, polygon or ellipse, each with the attributes spread in.

```mermaid
flowchart LR
A[icon name] --> B[aliases]
B --> C[PascalCase maps]
C --> D[nodes]
D --> E[svg elements]
```

## The renderer
Lines: 97-168
IconRenderer is a unit struct with a NAME constant. render takes the icon prop, or the name prop when icon is empty. Three match expressions give the size class, the colour class, where an unknown value is used as a class itself, and the animation class for spin or pulse. The stroke width is a positive number from props or a CSS variable. The svg has a fixed viewBox of twenty four, no fill, a stroke of currentColor, rounded caps and joins, and the shared root attributes. A for loop draws each node.

The registry, defined elsewhere, holds this renderer under icon, and other renderers create icon specs that reach it.
