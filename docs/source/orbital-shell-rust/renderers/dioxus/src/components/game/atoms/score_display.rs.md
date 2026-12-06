## What this file is for
Lines: 1-9
This file is the native Dioxus body of the score-display pattern, which its doc comment says mirrors the web ScoreDisplay atom. It lives in the game atoms folder of the Dioxus renderer in the Rust shell. It shows an optional icon, an optional label and a formatted number.

The imports bring in shared_root_attrs, the registry, merge_class_name, pattern_spec, the renderer trait and view, the Dioxus prelude, a few helpers, Value and ValueMap. ScoreDisplayRenderer is a unit struct.

```mermaid
flowchart LR
A[grouped] --> D[ScoreDisplayRenderer]
B[typography spec] --> D
C[atlas-image or icon] --> D
```

## Grouping digits
Lines: 11-35
grouped formats a number with commas between thousands and up to three decimals. A non-finite value is returned as plain text through to_string. Otherwise the absolute value is formatted with three decimals, and split_once splits the whole and fraction parts, with a fallback tuple through unwrap_or.

A loop over chars with enumerate pushes a comma before every third digit counted from the end, using the remaining length. The fraction loses trailing zeros with trim_end_matches. The sign is added only when the value is negative and not rounded to zero, so a tiny negative number does not show as minus zero. The function builds the result with format. All of it is string work on a copy, so there is no ownership trouble.

## Rendering
Lines: 37-114
The render method picks a text size class from a match on the size prop, and merges it into the class. It reads an optional label and the value. A displayValue string wins, and otherwise the number comes from value or score, filtering out NaN, with a default of zero.

The icon is an atlas-image spec when an assetUrl exists, an icon spec when an icon name exists, and an empty element otherwise. Each spec is rendered through the registry with the entity. The label and the value are typography specs with the as key set to span, and the value uses tabular numerals. The label node is an Option made with map.

The final rsx draws a flex div with shared root attributes, and the icon, the optional label and the value in order. The game registry registers this renderer by its name, and the typography, icon and atlas-image patterns are defined elsewhere.

```mermaid
flowchart LR
A[displayValue] -->|present| C[value text]
B[value or score] --> D[grouped]
D --> C
```
