## What this file is for
Lines: 1-122
This file defines domain classification types and the whole theme vocabulary of the language. The header calls it self-contained and says it was copied from an older schema file. It sits in the types folder of the TypeScript shell's core package and is long, so this lesson covers it in two parts. It imports only zod.

The first types are string unions paired with zod enums. DomainCategory lists fifteen application domains, from healthcare to game and custom, and DomainCategorySchema repeats them in z.enum. AGENT_DOMAIN_CATEGORIES is a shorter constant tuple for the agent tools, ended with as const, and AgentDomainCategory is derived from it with an indexed access type. Its schema spreads the tuple into z.enum. GameSubCategory lists twelve genres, and NodeClassification is domain or system. A union type of literals and its enum schema carry the same fact at compile time and at run time.

## Roles, vocabulary and the domain context
Lines: 124-288
StateSemanticRole, EventSemanticRole and EntitySemanticRole are unions with matching schemas. Each separates domain roles from system roles, such as domain_workflow and system_loading. DomainVocabulary is an object type with a few optional labels and an index signature that allows extra string keys, so authors can add custom vocabulary.

UserPersona and DomainContext are object types with schemas. DomainContext holds the verbatim request, an optional requestFragment explaining which part of the request produced one orbital, a category, a sub-domain, personas and vocabulary. The long comment on requestFragment says it gives traceability, so a reader can tell why an orbital exists and regenerate with the original context. The schema requires a non-empty request and uses the agent category schema.

## UX hints, guards and design preferences
Lines: 290-400
UXHints holds flexible string hints for flow, list, form and detail patterns and a list of related links. The comment says these are hints and not strict requirements, so the schema uses plain strings. Its schema refers to RelatedLinkSchema through z.lazy because that schema is declared below it, and lazy defers the lookup until use. RelatedLink names a relation field, a label and an optional list or detail target view.

SuggestedGuard holds a natural language guard description and the events it applies to, which the generator later turns into S-expressions. DesignPreferences has an optional style union, a primary colour checked by a hex regular expression, a device union, a dark mode flag and UX hints.

```mermaid
classDiagram
DomainContext --> UserPersona : personas
DomainContext --> DomainVocabulary : vocabulary
DesignPreferences --> UXHints : uxHints
UXHints --> RelatedLink : relatedLinks
```

## Density and type axes
Lines: 402-681
The theme section begins. Each visual axis of a theme is a type of optional string tokens with a zod twin. SpacingScale has thirteen steps. DensityTokens holds a spacing scale and heights and paddings for buttons, inputs, rows, cards and dialogs. TypeScaleEntry pairs a size and a line height. TypeSlot, TypeSizeKey, TypeWeight, TypeIntent, TypeScale and TypeIntentMap describe the type scale, where an intent such as headingMajor maps to a slot, size and weight, so authors write intent and the skin resolves it.

TypeScaleTokens holds the font families, a font import URL, font files for canvases and heading voice settings such as weight, transform, tracking, style and shadow. isWellFormedFontStack is a small hand-written scanner. It loops over each character with for-of, tracks an open quote and a parenthesis depth, splits on commas at depth zero, and then checks every item against one of four regular expressions: a double-quoted name, a single-quoted name, a bare identifier sequence or a var function. The comment explains why: a malformed stack invalidates the whole CSS declaration, so the theme font silently falls back. FontStackSchema wraps it in refine, and LegacyTypographySchema uses superRefine to add one issue per bad font-family key. TypeScaleTokensSchema uses them.

## Motion tokens
Lines: 683-862
MotionDurationKey and MotionEasingKey are unions with schemas. MotionIntent pairs a duration key with an easing key, and MotionIntentMap maps six actions, enter, exit, hover, press, expand and transition, to intents. The duration and easing palettes map the keys to CSS values. MotionShapeTokens holds raw CSS transform values for each surface's enter and exit, such as modalEnter and toastExit. A stray doc comment about the motion axis sits above the shape comment and documents the shape type instead.

ENTER_ANIMATIONS is a constant tuple of five names, with a derived type and schema. ENTER_DELAY_STEPS lists eight stagger steps. MotionEntryTokens holds a default entry and a stagger time. MotionTokens collects durations, easings, intents, shapes, entry, a busy delay and a flag for the awaiting skeleton. Its schema composes the earlier schemas.

## Iconography and elevation
Lines: 864-900
IconFamily is a union of six icon sets, with a schema. IconographyTokens holds a family, a stroke width and a default size. ElevationTokens maps each layer, card, popover, dialog, toast, interactive and pressed, to a shadow token or a raw CSS shadow value. Each has a matching schema.

## Geometry, surface, diagram and scene tokens
Lines: 901-1130
GeometryTokens holds radius and border width values and CSS corner-shape and border-style values for boxes, pills and interactive controls. SurfaceTokens describes a theme's material: backdrop filter, card and page images, a ground for diagrams, band masks and heights, texture masks, an accent image and a scrim. All values are raw CSS strings.

The diagram axis defines small unions for line cap, join, fill style, marker, label font and label case, each with a schema, and DiagramTokens for stroke weights, dash patterns, fill opacity, roughness, glow, shadow, marker and label settings. DIAGRAM_TOKEN_KEY_LIST is a constant tuple that satisfies readonly keyof DiagramTokens, so it can hold only real keys. DIAGRAM_TOKEN_KEYS is typed with KeysComplete, a helper type defined later in the file, which also rejects a list that misses a key. SceneTokens and its key list follow the same pattern, describing material roughness, metalness, flat shading, outline, lighting and fog, all as strings.

```mermaid
flowchart LR
A[KEY_LIST tuple] -->|satisfies keyof| B[No stray keys]
A -->|KeysComplete| C[No missing keys]
B --> D[TOKEN_KEYS]
C --> D
```

## Colour and illustration tokens
Lines: 1132-1265
ColorTokens lists the semantic, surface and feedback colours, each optional, each mapping to a CSS custom property. KeysComplete takes a type T and a list of keys, and evaluates to the list type only when Exclude of the keys of T by the list's elements is never. The comment calls it the completeness half of deriving one list from a type, where satisfies stops a non-key.

COLOR_TOKEN_KEYS is the one list, and the comment says the zod twin, the native theme accessors and a fixture for the Rust mirror all derive from it. ColorTokensSchema builds its object with Object.fromEntries over that list, so adding a key updates the schema automatically. IllustrationStyle is a union of five presets, IllustrationTokens holds a style and four asset paths, and its keys follow the same list pattern.

## Theme tokens, variants and definitions
Lines: 1267-1424
ThemeTokens gathers every axis: color, density, typeScale, motion, iconography, elevation, geometry, illustration, surface, diagram and scene. It also keeps legacy free-form maps for colours, radii, spacing, typography and shadows, each marked deprecated in its doc comment. ThemeTokensSchema mirrors it. ThemeVariant has the same shape, for overrides such as a dark mode. ThemeDefinition has a name, an optional display name, tokens and named variants, and ThemeDefinitionSchema requires a non-empty name.

## Navigation, theme references and skin aliases
Lines: 1426-1563
ThemeRef is a union of a definition or a string. NavItem is an interface with a label and href and optional icon, badge, nested children and roles, and the comment explains the one-level nesting and how the pages sigil produces entries. NavStackEntry holds one level of the client navigation stack, with an href and a label.

isThemeReference is a type predicate for the string form. THEME_REGISTRY_KEY_PATTERN is a regular expression source for kebab-case keys, compiled into a RegExp. isThemeRegistryKey checks a key, and themeDataKey maps a theme reference to its data-theme key, the twin of a Rust function. ThemeRefStringSchema accepts either the older Alias.theme form or a registry key, and ThemeRefSchema is a union of a definition and that string. SkinSpec is an alias of ThemeDefinition, and the comment says no separate type exists, so the two cannot drift. A set of Slice aliases rename each token type and schema for the design docs.

## Legacy tokens, custom patterns and use in the crate
Lines: 1565-1677
DesignTokens is a deprecated interface of Tailwind class collections with an index signature. ALLOWED_CUSTOM_COMPONENTS lists twenty-five safe HTML element names ended with as const. CustomPatternDefinition has a literal type custom, a component from that list, a class name, slots and props. CustomPatternMap is a record of names to definitions. The last lines export z.input types for the context, preferences, persona, tokens and custom pattern schemas.

Other modules import this file widely. The themes folder parses JSON presets with ThemeDefinitionSchema, the contrast helpers use ThemeDefinition, the canvas theme imports the diagram types, and the app types import DomainContext. The Rust mirrors of the token types are defined in orbital-core.
