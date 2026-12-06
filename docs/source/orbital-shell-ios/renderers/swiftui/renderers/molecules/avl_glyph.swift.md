## What this file is for
Lines: 1-17
This file draws a small symbol for each kind of thing in the Almadar visual language, such as an orbital, an entity, a trait or a transition. It sits in the molecules folder of the SwiftUI renderers, and the comment says a molecule is a grouped container styled by tokens only. The file has a drawing shape, a view that frames it and a renderer function.

AvlGlyphShape is a struct that conforms to Shape, the SwiftUI protocol for vector outlines. It stores a kind string. The protocol asks for one method, path in rect, which returns a Path built from the rectangle SwiftUI offers. Because the shape reads only the rectangle, it scales to any size.

## Drawing each kind
Lines: 9-96
The method starts with an empty Path and computes the center, a radius from the smaller side and a corner size. A switch on the kind string then draws each glyph with path commands: addRoundedRect, addEllipse, move, addLine, addArc, addQuadCurve and closeSubpath. An application is two nested rounded rectangles; an orbital is a circle with a flattened ellipse; an entity is two concentric circles; a trait is an ellipse; a page is a rectangle with a folded corner; a state is a pill; a transition or binding is an arrow; an event is a bolt; a guard is a diamond; an effect is a triangle; a field is a line with a small circle; a field type is a hexagon built with a for loop of trigonometry; persistence is a cylinder; an s-expression is a box between two parentheses; and a binding reference or literal is a rounded box. The default case is a circle. Switch statements in Swift must be exhaustive, so the default is required.

```mermaid
flowchart LR
A[kind] --> B[switch]
B --> C[Path]
C --> D[stroke]
```

## The glyph view
Lines: 98-153
AvlGlyphMoleculeView holds the props as an AnyCodable value, defined elsewhere, an onEvent closure and the theme from the environment. The computed kind reads the kind prop and caption defaults to the capitalized kind. The body draws a VStack with a ZStack of the shape, stroked with the tone color, a heavy line width, round caps and joins, and a dash pattern for bindings. For binding references, operators and literals, a sample text sits inside. The frame width is the glyph height times an aspect, and an optional caption shows below. Accessibility ignores the children and uses the caption as label.

Three computed properties choose values with switch statements: glyphHeight picks a size from the theme or from AlmadarSizes, defined elsewhere, aspect gives a width ratio per kind, and tone maps a kind to a theme color such as warning for guards, accent for events and effects, primary for entities, orbitals and applications, and info for persistence and field types.

```mermaid
classDiagram
class AvlGlyphMoleculeView
class AvlGlyphShape
AvlGlyphMoleculeView --> AvlGlyphShape : draws
```

## The renderer entry point
Lines: 155-162
AvlGlyphRenderer is a ViewBuilder function that wraps the view in AnyView and has the signature shared by every renderer in this folder, so a registry elsewhere can call it by pattern name.
