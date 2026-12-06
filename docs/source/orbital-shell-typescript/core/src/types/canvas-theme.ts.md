## What this file is for
Lines: 1-9
This file defines the canvas theme: the theme's drawing axes, diagram colours and canvas ground, resolved to concrete values for surfaces that cannot evaluate CSS, which are canvas 2D, three.js and the native painters. A mark names a role such as tone, stroke, text or font, and the surface asks the resolved theme what that role looks like. It sits in the types folder of the TypeScript shell's core package, and imports zod and five diagram types from the domain module.

## Tones and palette keys
Lines: 11-58
DiagramTone is a union of twenty-two colour roles, including ink, label, series-1 through series-8 and the status colours. DIAGRAM_TONES lists the same names and is declared with as const satisfies readonly DiagramTone[]. The satisfies operator checks the array against the type without widening its literal type. DiagramToneSchema is z.enum of that list.

THEME_PALETTE_KEYS lists thirty-four theme colour keys, each read from a CSS variable named color-key, and ThemePaletteKey is derived from it. CanvasFont holds a family, a font file and a generic family.

## Tone mapping and other axes
Lines: 60-108
DIAGRAM_TONE_COLOR_KEYS is a readonly Record from DiagramTone to the theme colour key each tone draws with, for example ink maps to diagram-ink and muted maps to muted-foreground. Because the key type is the union, a missing tone fails to compile.

The same pattern repeats for stroke weight, text size and text case: a union, a list, a zod enum. Then a helper type Covers takes a union U and a list type L and evaluates to true if Exclude of U by the list's element type is never. Four constants are typed with Covers and assigned true, so if a list misses a union member the assignment fails to compile. The void statements keep unused-variable rules quiet. This is a compile-time completeness check with no runtime cost.

```mermaid
flowchart LR
A[DiagramTone] --> B[DIAGRAM_TONES]
B --> C[DiagramToneSchema]
B --> D[Covers check]
A --> D
```

## Mark roles and shadows
Lines: 110-137
DiagramMarkRoles lists the roles a mark can carry: tone, fillTone, stroke, textSize, font, textCase and fillStyle, all optional. The comment sets the priority: a role overrides the theme default, and a literal style field on the same mark overrides the role. CanvasShadow reduces a theme shadow to an offset pair, a blur and a colour string.

## The resolved theme
Lines: 139-193
CanvasTheme is a large interface. It carries the ground colour, chrome surfaces, a tones record, a list of unresolved tones, series colours, stroke widths, line cap and join, dash and dot patterns, fill style and opacity, roughness, glow and an optional shadow. It also holds the marker, faces, label settings, a type scale in pixels, corner radius, motion timings, scene lighting values, the resolved palette and the font families.

Readonly wrappers such as Readonly of Record and readonly arrays stop consumers from changing a shared resolved theme. Partial of Record makes palette and fonts hold only keys that resolved.

```mermaid
classDiagram
CanvasTheme --> DiagramTone : tones
CanvasTheme --> CanvasShadow : shadow
CanvasTheme --> CanvasFont : fonts
CanvasTheme --> ThemePaletteKey : palette
```

## How the crate uses it
Lines: 193-193
The header names canvas 2D, three.js and the native painters as consumers. The code that resolves a CanvasTheme from CSS variables, and the domain types it imports, are defined elsewhere.
