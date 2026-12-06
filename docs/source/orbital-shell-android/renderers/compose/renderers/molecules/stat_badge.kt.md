## What this file is for
Lines: 1-20
This file defines StatBadgeRenderer, a Compose renderer in the molecules tier of the Android shell's generated patterns package. It draws a small badge with an optional icon, a label and a value shown as a number, a health bar or plain text. The imports bring in Compose layout, material3 and kotlinx serialization JSON types, plus the border modifier.

Like every renderer in this folder it takes props as a JsonElement, a Modifier, and an onEvent callback. The badge never calls onEvent; it is display only.

## Reading the value and choosing a tint
Lines: 21-41
The palette comes from LocalAlmadarTheme.current, a composition local, which is Compose's way of passing ambient values down the tree without threading parameters. The raw value is fetched from the props object with a safe cast. hasValue is true when the entry exists and is not JsonNull. The number is parsed from the primitive as a float, or from its text as an int converted to float, with zero as the fallback; this chain of nullable calls with the elvis operator is Kotlin's null-safe error handling.

Size, format, max and variant are read with defaults. A when expression on the variant picks a palette colour for primary, success, warning and danger, or null for the default. Horizontal and vertical padding come from almadarSpaceFor, chosen by another when on the size. Icon, asset URL and label are read last; the asset falls back from iconUrl to assetUrl with ifEmpty.

```mermaid
flowchart LR
A[props] --> B[variant]
A --> C[size]
A --> D[format]
B --> E[tint]
C --> F[padding]
```

## Drawing the badge
Lines: 42-66
A Surface from material3 gives the badge its shape, a translucent tint or card colour, and a border whose width comes from LocalAlmadarGeometry. Inside it a Row arranges the parts. If an asset URL exists it shows a coil SubcomposeAsyncImage with an error slot that falls back to a glyph; otherwise a named icon glyph is drawn. Then the label appears as caption text.

The value is rendered by format. For hearts or bar with a positive max it calls HealthBarRenderer, and for number it calls ScoreDisplayRenderer, passing JSON built by almadarJson and a no-op event handler. For text it prints the primitive's content in bold. Reusing other renderers this way keeps the badge small; those renderers are defined elsewhere in the package.

```mermaid
flowchart LR
A[Surface] --> B[icon or image]
A --> C[label]
A --> D[HealthBarRenderer]
A --> E[ScoreDisplayRenderer]
```

## How the crate uses it
Lines: 66-66
The shell resolves pattern names to renderer functions with this common signature. StatBadgeRenderer is called whenever the kernel emits the stat badge pattern, and it relies on theme locals and helper functions defined in sibling files.
