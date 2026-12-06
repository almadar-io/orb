## What this file is for
Lines: 1-30

This file builds AvlBehaviorGlyph, a small SVG picture that acts as a visual identity for a behavior. It sits in the avl molecules folder of the web renderer. The header comment gives the encoding: the core shape shows the persistence type, spokes show the field count, rings show the state count, markers show the effect types, color shows the domain, and for larger behaviors the glyph shows child glyphs and the events wiring them together.

The imports bring in React and useMemo, the useTranslate hook and the cn class helper from the renderer core, the avlSeries and effectCategoryOf helpers and the effect color table from the avl theme, and the EntityPersistence type from the core package. A type only import is erased at build time.

DOMAIN_ORDER is an array of eighteen domain names ending in as const, which makes TypeScript treat it as a read only tuple of literal strings. DOMAIN_COLORS is a Record from string to string made by mapping each domain and its index through avlSeries and passing the pairs to Object.fromEntries, so each domain gets a stable color from a series.

## Types and sizes
Lines: 31-90

BehaviorLevel is a union of the literals atom, molecule and organism, and GlyphSize is a union of five size names. A union type limits a value to one of the listed members. BehaviorGlyphChild describes a child with a name and optional counts, persistence and effect types. BehaviorGlyphConnection has from, to and event strings. AvlBehaviorGlyphProps lists the public inputs, each with a doc comment: name, level, domain, a color override, the counts, persistence, effect types, children, connections, size, label and animation switches, a className and an onClick handler.

SIZE_MAP is a Record keyed by GlyphSize, which forces an entry for every size. It maps xs to 32 up to xl at 300 pixels.

## Parts of an atom glyph
Lines: 91-211

PersistenceCore takes center, radius, a persistence value and a color and uses a switch. The runtime case draws a dashed ring and a pulsing inner circle with an SVG animate element. The persistent case, together with default, draws a filled circle. The two labels sharing one block is how a switch falls through.

FieldSpokes returns null when the count is zero, otherwise it builds an array with Array.from and a length object, and for each index places a line at an angle of a full turn divided by the count, shifted by a quarter turn so the first spoke points up. The result is wrapped in a fragment.

StateRings caps the ring count at five with Math.min, spaces the rings by a quarter of the base radius, fades each outer ring, and when animated is true adds an animateTransform that rotates the ring, in alternating directions and at slower speeds for outer rings.

EffectMarkers shows the effect categories. It uses a Set to remember seen categories and a plain loop that skips null categories and duplicates, so each category appears once. Then it maps each category to two small circles placed around a circle, colored from the EFFECT_CATEGORY_COLORS table. effectCategoryOf is defined in the theme module.

```mermaid
flowchart LR
A[AtomGlyph] --> B[PersistenceCore]
A --> C[FieldSpokes]
A --> D[StateRings]
A --> E[EffectMarkers]
```

## Atom, molecule and organism glyphs
Lines: 213-409

AtomGlyph computes radii from the base radius for the core, the spoke range, the ring base and the marker radius, then stacks the four parts in a g element, with an optional name label shown when showLabels is true.

MoleculeGlyph places each child as a smaller AtomGlyph on a circle called the orbit, with a dashed ring for the shared event bus, a faint line to the center and a center dot. Missing child values fall back through the nullish coalescing operator, which uses the right side only when the left is null or undefined: three fields, two states, persistent, and a render-ui effect. The child radius depends on whether there are three or fewer children.

OrganismGlyph lays children on a horizontal line, using a centered offset formula, and builds a nameToIdx record so connections can find their endpoints by name. It draws a dashed boundary rect, then one line and a small polygon arrowhead per connection, skipping any connection whose from or to name is unknown, and then the child atom glyphs. Event names print above the lines when labels are on.

```mermaid
flowchart LR
A[OrganismGlyph] --> B[Boundary rect]
A --> C[Connection arrows]
A --> D[AtomGlyph]
E[MoleculeGlyph] --> D
```

## The main component
Lines: 411-494

AvlBehaviorGlyph is a React.FC. Its parameter list gives defaults: level atom, four fields, two states, persistent, size md. The children prop is renamed to childBehaviors and color to colorOverride in the destructuring, which avoids clashing with React's own children idea.

It calls useTranslate to get the t function. The color is the override, else the domain color, else the primary theme variable, using nested nullish and ternary expressions. The size lookup gives dim, the radius is forty percent of it, and the view box is wider by half for the organism level. useMemo with no dependencies makes a random id once per instance for a radial gradient, so several glyphs on one page do not share a gradient id.

The svg element gets a class name from cn, a button role only when onClick exists, and an aria label from a translation key. A soft glow circle fills with the gradient. Then three conditional blocks using the and operator render the matching glyph level.

## How the crate uses it
Lines: 493-493

The final line sets displayName. The file exports DOMAIN_COLORS, the level, size and child types and the component, so other files in the renderer can draw behavior glyphs. Which files do is defined elsewhere.
