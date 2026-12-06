## What this file is for
Lines: 1-4
This small module resolves a font-family prop on a game component. It imports a JSON file, game-font-families.json, from the core patterns package. Importing JSON as a module is a bundler and compiler feature; the shape of the JSON becomes a type. The data is owned by core, and this file only reads it.

GAME_FONT_KEYS is exported as a Readonly Record from string to string, set to the aliases field of that JSON. The type annotation makes the object read-only and keyed by any string.

## Resolving a font
Lines: 5-16
resolveGameFontFamily takes a string, undefined or null and returns a string or undefined. The comment lists three cases: a known game key becomes a quoted family name followed by the fallback stack; any other value is returned as is, assumed to be a CSS font-family string; and an empty or missing value gives undefined. The first line uses a falsy check to handle both null and an empty string. The result is built with a template string, quoting the resolved name and appending the JSON's fallback list.

```mermaid
flowchart LR
A[font prop] --> B[resolveGameFontFamily]
B -->|known key| C[family and fallback]
B -->|other text| D[unchanged]
B -->|empty| E[undefined]
```

Game components in the renderer, defined elsewhere, pass their font props through this function.
