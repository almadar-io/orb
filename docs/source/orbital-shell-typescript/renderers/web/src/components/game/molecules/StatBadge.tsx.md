## What this file is for
Lines: 1-45
This file defines StatBadge, a game stat display molecule. The comment says it is distinct from the core Badge atom: Badge shows a text label or status, while StatBadge shows a numeric value with an optional heart row, bar or score and a named label, made for HUD stat rows. It composes the HealthBar and ScoreDisplay atoms.

StatBadgeProps extends the aria attributes minus A11yProps and A11yProps. Fields are assetUrl, iconUrl (preferred for a board image), label, value as number or string, displayValue, max, source and field (kept for schema binding), format, icon, size, variant and className. Several fields are typed as a union of known literals and string, so any string is accepted while editors still suggest the known names.

```mermaid
flowchart LR
A[StatBadge] --> B[HealthBar]
A --> C[ScoreDisplay]
A --> D[GameIcon]
```

## Style tables
Lines: 47-60
sizeMap and variantMap are plain objects of Tailwind classes. Since they are not typed as a Record over the prop type, the component later indexes them with a cast to keyof typeof the map and falls back to a default with the nullish operator, which handles unknown strings.

## The component
Lines: 62-81
The function renames source and field to names with an underscore prefix and does not use them, because they exist only for schema binding and must not leak to the DOM through rest. hasValue is true when value is neither undefined nor null. numValue is the number itself or parseInt of the text in base ten, or zero when parsing gives NaN, using the or operator to catch NaN. The asset used is iconUrl, else assetUrl.

## Rendering
Lines: 83-133
A Box with inline flex classes gets the size and variant classes. Next comes the icon: a GameIcon for an asset, otherwise a span with an Icon, using the string or object form. The label is a muted span.

Four conditional blocks follow, each a logical and expression, so React renders false as nothing. Hearts and bar formats need a max and render HealthBar with the number. The number format renders ScoreDisplay with the optional preformatted text and the display font. The text format shows the raw value. Large badges get a medium inner size and others small. The file ends with a displayName.

```mermaid
sequenceDiagram
GameHud->>StatBadge: stat props and size
StatBadge->>HealthBar: bar or hearts format
StatBadge->>ScoreDisplay: number format
```

## How the crate uses it
Lines: 135-135
GameHud, defined in the sibling file, spreads its stats into this component. There is no default export.
