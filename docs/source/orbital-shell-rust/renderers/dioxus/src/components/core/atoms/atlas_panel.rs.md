## What this file is for
Lines: 1-31
This file renders the atlas-panel pattern, a container whose background skin comes from a texture atlas. AtlasPanelRenderer is a unit struct with an associated constant NAME set to atlas-panel, and it implements DioxusPatternRenderer. The imports bring in the class merger, the shared root attributes, the style helper style_with_props and the core client helpers.

render starts by reading the children with child_patterns. After that the function splits by build target using cfg attributes on two blocks, one for native and one for the rest.

## The native path
Lines: 32-57
In a native build, a panel with no children is drawn entirely by crate::game::atlas_panel, defined elsewhere. When there are children, the code computes a border size: zero for the repeat mode and otherwise the borderWidth prop with a default of sixteen. The style is the base position and padding string passed through style_with_props, which merges in the style from props.

It then asks the game module for the skin with its third argument true, which means draw only the skin. The result is a span with a nested span that is absolutely positioned, ignores pointer events and holds the skin, followed by the children rendered through view.render_child. The early return statement leaves the function, so the second block is never reached in that build.

```mermaid
flowchart LR
A[children] --> B{any}
B -->|none| C[panel skin only]
B -->|some| D[skin plus children]
```

## The web path
Lines: 58-71
Without the native feature the panel is a plain inline block span with the merged class, the props style and shared root attributes, and its children. The renderer is registered by the pattern registry, defined elsewhere.
