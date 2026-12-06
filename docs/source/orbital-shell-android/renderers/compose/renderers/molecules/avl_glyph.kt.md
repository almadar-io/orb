## What this file is for
Lines: 1-64

This file draws the glyphs of the AVL diagram language on Android: small vector pictures for an application, orbital, entity, trait, state, event, guard, effect and the other parts of a program. The glyphs are built from path strings and drawn on a Compose Canvas. The file belongs to the molecules folder of the Compose shell.

The top declares private helpers. GLYPH_PAD is a private const val. GlyphBox, GlyphStroke and GlyphLabel are private classes: a bounding box, a stroke with path data, width, fill, dash pattern, alpha and a solid flag, and a text label. Default parameter values on GlyphStroke let most strokes name only the path. The private modifier makes each of these visible only in this file. The function gn formats a float to two decimals with the ROOT locale so that path strings do not change with the device language.

gCircle, gEllipse and gRound build SVG path strings from arcs and lines. gPoly takes a vararg of floats, pairs them into points and builds a move and line path, closing it when asked. gLine is a two-point polyline. Writing shapes as path strings means one parser draws everything.

```mermaid
flowchart LR
A[gCircle] --> D[path string]
B[gRound] --> D
C[gPoly] --> D
D --> E[GlyphStroke]
```

## Boxes and effect pictures
Lines: 65-162

glyphBox returns the bounding box for each kind with a when expression, with a computed radius for a binding reference that depends on label length. glyphEffect returns a list of strokes for one effect operator: render-ui draws a divided square, persist a stacked cylinder, fetch a down arrow, emit radiating arcs, call-service two arrows, and so on, with a dashed circle as the else case.

glyphEffectStrokes decides which picture an effect uses. A set of own names uses its own picture. Otherwise it looks up a category in AVL_EFFECT_CATEGORY, falling back to a family found by taking the text before a slash in AVL_EFFECT_FAMILY, using the elvis operator. A when over the category maps ui, data, communication, lifecycle, control, async, compute and system to a representative picture. So a new effect only needs a table entry to get a glyph.

## Field types and kinds
Lines: 163-251

glyphFieldType maps a field type name to a shape name in one when, then to strokes in a second when: circle for text types, triangle for numbers, square for boolean, diamond for dates, ring for enums, bars for arrays, link for relations and a hexagon computed with a loop and trigonometry for the rest. The spread operator, written with a star, passes the array as the vararg.

glyphStrokes is the main table by kind. Entities are drawn differently for runtime and persistent storage, using a dashed outline for runtime. Each kind has a precise set of strokes. glyphLabels adds text for bindings, binding references, operators and literals.

## Drawing and tables
Lines: 252-423

AvlGlyphCanvas is a private composable. It maps tone names to palette colors with a local function, and mixes two tones with lerp for operators using the AVL_OPERATOR_TONE table keyed by namespace. Results are cached with remember keyed on the inputs: the strokes, the parsed paths from PathParser, and the labels. The canvas is sized from the box aspect ratio. Inside the draw scope, withTransform scales and translates, then each stroke is filled and stroked, with a PathEffect for dashes, and labels are measured with a text measurer and drawn centered.

glyphCaption maps a kind to its caption. Three private lookup maps close the section: AVL_EFFECT_CATEGORY, AVL_EFFECT_FAMILY and AVL_OPERATOR_TONE. The operator table holds a base tone, a mix percentage and a second tone for each operator namespace, such as arithmetic or std-time.

```mermaid
flowchart LR
A[AvlGlyphRenderer] --> B[AvlGlyphCanvas]
B --> C[glyphStrokes]
B --> D[glyphLabels]
C --> E[glyphEffectStrokes]
```

## The renderer
Lines: 424-449

AvlGlyphRenderer is the public entry. It reads the kind (default state), label and a size that maps to a height token. It draws a Column with the canvas and, unless showCaption is false, a muted caption that is the label or the default caption of the kind. The effect type, field type, persistence and namespace props go straight to the canvas. Other AVL renderers in this folder call it, and the pattern registry, defined elsewhere, maps the pattern name to it.
