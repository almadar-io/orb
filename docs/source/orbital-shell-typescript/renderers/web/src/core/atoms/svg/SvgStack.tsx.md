## What this file is for
Lines: 1-21
SvgStack draws a stack of two to four offset rounded rectangles, like layers, each with an optional label. It is part of the svg atom family. SvgStackProps extends A11yProps. Because its own width and height describe each layer, the standalone svg size uses different names, svgWidth and svgHeight. The other fields are x, y, layers, color, opacity, className, labels as a string array, and asRoot.

## Layer geometry
Lines: 23-45
SvgStack is a React.FC. In the parameter list the layers prop is renamed to rawLayers with a destructuring alias, since the clamped value takes the plain name. The clamp uses Math.max and Math.min so the count stays between two and four. Constants fix the vertical offset at eight and the horizontal offset at four.

## Drawing the layers
Lines: 43-84
Array.from builds one group per layer. The loop index is reversed, so layerIndex runs from the top layer down to zero, which draws back layers first and front layers last. Each layer shifts right and up by its index times the offsets. Its opacity grows from 0.3 to 1.0 with the index, computed as a fraction of layers minus one.

Each rectangle has rounded corners, a fill, and a stroke with a fainter opacity. The label for a layer is read with optional chaining and an index, labels?.[layerIndex], which yields undefined when labels is absent. When a label exists, a centered text is drawn in the diagram surface color at the layer's opacity.

```mermaid
flowchart LR
A[layers clamp] --> B[layerIndex]
B --> C[position and opacity]
C --> D[rect]
E[labels array] --> F[text]
```

## Wrapping
Lines: 86-98
With asRoot the group is placed in an svg whose viewBox and size come from svgWidth and svgHeight. Otherwise the bare group is returned. Architecture diagrams elsewhere in the crate use the stack to show tiers.
