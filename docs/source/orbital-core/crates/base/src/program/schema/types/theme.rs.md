## What this file is for
Lines: 1-224
theme.rs defines the typed shape of a theme: the skin axes that describe how an application looks. It mirrors the token types of the TypeScript package @almadar/core, so a theme JSON file written there reads here without loss. The file is a submodule of the schema types module, and the parent re-exports its items.

Almost every struct here is a bag of optional strings. The pattern is the same throughout: derive Debug, Clone, Serialize and Deserialize, use rename_all camelCase so snake_case Rust fields map to camelCase JSON keys, and put skip_serializing_if equal to Option::is_none on each field, so a theme that declares only a few tokens writes only those. A header comment explains the casing rule.

SpacingScale holds space0 to space12. DensityTokens holds a spacing scale plus heights and paddings for buttons, inputs, rows, cards and dialogs. For type there is TypeScaleEntry with a size and line height, the enum TypeSlot with Display, Body and Mono, TypeSizeKey with explicit serde renames for names that are not valid identifiers such as 2xl and display-1, and TypeWeight. TypeIntent combines a slot, a size key and a weight. TypeScale holds an entry for each size key. TypeIntentMap holds named intents such as headingMajor and caption. TypeScaleTokens ties them together with font families, font import and font file locations, heading style fields, the scale and the intents, and it also derives Default.

```mermaid
classDiagram
ThemeTokens --> DensityTokens : density
ThemeTokens --> TypeScaleTokens : typeScale
TypeScaleTokens --> TypeScale : scale
TypeScaleTokens --> TypeIntentMap : intents
TypeIntentMap --> TypeIntent : each intent
```

## Motion
Lines: 225-391
The motion axis starts with key enums for duration and easing, MotionIntent pairing one of each, and palettes that map keys to CSS strings. MotionIntentMap names six intents: enter, exit, hover, press, expand and transition. MotionTokens holds the palettes, the intents, per-surface shapes, element entry tokens, a busy delay string and an awaiting skeleton flag.

BASE_BUSY_DELAY_MS is a const of 300. MotionTokens::busy_delay_ms reads the optional string with as_deref and the question mark and passes it to css_time_ms. css_time_ms trims the text, strips an ms suffix, or else strips an s suffix with the question mark returning None for anything else, parses the number as f64, and returns Some only for finite non-negative values. The final step uses bool::then with a closure that rounds and casts to u64, so a value like var of x or minus five milliseconds gives None. It never guesses.

EnterAnimation is a Copy enum of none, fade, rise, scale and slide. MotionEntryTokens holds the default entry and the stagger delay. MotionShapeTokens holds enter and exit transforms for modal, popover, toast and page, and the rise, scale and slide entries. Both derive Default.

## Icons, elevation, geometry and surface
Lines: 392-495
IconFamily is an enum in kebab-case for the icon sets. IconographyTokens has the family, stroke width and default size. ElevationTokens gives a shadow per layer: card, popover, dialog, toast, interactive and pressed. GeometryTokens covers radii, border widths, corner shapes and border styles. SurfaceTokens covers panel and page material: backdrop, card and page images, diagram ground, edge mask and height, texture mask and size, accent image and scrim. Doc comments on the fields explain what each is for. Several derive Default so a partial token set can be built with struct update syntax.

## A macro for token enums
Lines: 496-600
token_enum is a declarative macro, defined with macro_rules. Its pattern takes optional doc attributes, a name, and a comma separated list of variant and string pairs written as variant, an arrow, and a literal. The repetition syntax with a dollar and a plus sign, and an optional trailing comma, lets the macro accept one or more pairs. The expansion declares a Copy enum with derives and kebab-case serde naming, and an as_str method that matches each variant to its literal.

It is invoked six times for the diagram enums: line cap, line join, fill style, marker, label font and label case. The macro avoids writing six near-identical enums by hand. DiagramTokens then uses them with strokes, dash and dot patterns, fill, roughness, glow, shadow, marker, label settings and corner. SceneTokens holds 3D material and light tokens.

```mermaid
flowchart LR
A[token_enum macro] --> B[DiagramLineCap]
A --> C[DiagramFillStyle]
A --> D[DiagramMarker]
A --> E[3 more enums]
B --> F[DiagramTokens]
C --> F
D --> F
```

## Colors, illustration and the theme tree
Lines: 601-916
ColorTokens is the typed color axis: primary, secondary, accent, muted, background, foreground, card, surface, border, input, ring, feedback colors with foregrounds, table colors, hover states, placeholder and scrim. All are optional so a partial set can layer onto a default. IllustrationStyle and IllustrationTokens select the imagery style for empty, loading, error and onboarding states with optional assets.

ThemeMap is a type alias for an IndexMap from string to string, which keeps authored order so the emitted CSS is deterministic. ThemeTokens keeps the older free-form maps for colors, radii, spacing, typography and shadows for backward compatibility, and adds all the typed axes. ThemeVariant mirrors the same fields as overrides, for example a dark variant. ThemeDefinition has a name, an optional display name, base tokens and named variants in an IndexMap.

ThemeRef is an untagged enum with Inline and Reference variants, like the other reference types in this module, and carries an allow attribute for clippy's large_enum_variant lint with a comment that boxing would change match sites across the tree. Its helper methods return Option values by matching the enum.

OrbitalSchema and Orbital hold ThemeRef values, and the schema also carries a list of ThemeDefinition values written by the compiler. Hosts and the web shell, defined elsewhere, read these tokens to produce CSS variables, and the test module checks that installed theme presets round trip without loss.
