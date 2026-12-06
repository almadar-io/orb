## What this file is for
Lines: 1-25
This file renders the svg-ring pattern, a circle outline that can be solid, dashed or have a soft glow, with an optional label above it. It is one of the svg atoms that can be a full svg or a group inside a larger svg.

NEXT_GRADIENT is a static AtomicU64 that starts at one. A glow needs an SVG gradient, and gradients are found by id for the whole document, so each ring needs a unique id. An atomic counter provides that without a lock, and fetch_add with Ordering::Relaxed returns the old value and adds one in a single step. SvgRingRenderer is a unit struct with a NAME constant, and the trait implementation returns it as the pattern name.

## Reading props
Lines: 26-56
render reads the centre, the radius, a variant with a default of solid, a colour, a stroke width, an opacity and a label. The label position is above the circle. The dash pattern is six on and four off for the dashed variant and none otherwise. The gradient id is a fixed prefix followed by the next counter value, and the fill is a URL that refers to it. The asRoot flag, width and height follow the pattern of the sibling svg atoms, and the shared root attributes go on the outermost element only.

## The element
Lines: 57-74
The group draws, for the glow variant only, a defs element with a radial gradient whose two stops fade the colour from a faint tint to transparent, and a filled circle that uses it. Then it draws the ring itself, a circle with no fill, the colour as stroke and the dash array. If a label exists, a text element is centred above the ring. When as_root is true, the group is wrapped in an svg with a view box, otherwise it is returned alone.

```mermaid
sequenceDiagram
participant Render
participant Counter
participant Svg
Render->>Counter: fetch_add
Counter->>Render: gradient id
Render->>Svg: defs and circle
```

The registry, defined elsewhere, registers this renderer under the name svg-ring.
