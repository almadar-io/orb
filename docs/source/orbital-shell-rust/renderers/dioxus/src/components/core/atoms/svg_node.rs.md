## What this file is for
Lines: 1-22
This file renders the svg-node pattern, a single circle for diagrams that can be filled, outlined or surrounded by a pulse ring, with an optional text label below it. It is one of the svg atoms that can be a full svg or a group inside a larger svg. SvgNodeRenderer is a unit struct with an associated NAME constant, and the trait implementation returns it as the pattern name.

## Reading props and style
Lines: 23-50
render reads the centre, the radius, a variant with a default of filled, a colour, an opacity and a label. Two if expressions choose the fill and stroke from the variant. A stroked node has no fill and a coloured stroke, and every other variant has a coloured fill and no stroke. The fill and stroke are string slices that borrow from the colour String with as_str, so no extra allocation is needed, and the borrow lasts as long as the colour is in scope. The stroke width is an integer, two or zero. The pulse radius is twice the node radius, and the label sits below the circle.

## Root or group
Lines: 51-72
The asRoot flag, size and shared attributes follow the pattern of the sibling svg atoms. The group has an optional pulse ring, drawn only for the pulse variant with a class that a stylesheet animates, the main circle, and an optional text element with the label centred under the node. The text uses the same colour as the node and a fixed font size. When as_root is true the group is wrapped in an svg with a view box, otherwise it is returned alone.

```mermaid
flowchart LR
A[variant] --> B[fill and stroke]
A --> C[pulse ring]
B --> D[circle]
C --> D
D --> E[label text]
```

The registry, defined elsewhere, registers this renderer under the name svg-node.
