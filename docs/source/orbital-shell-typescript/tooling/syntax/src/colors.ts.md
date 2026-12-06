## What this file is for
Lines: 1-25
This file holds the color palette for Orb and Lolo syntax highlighting. It contains data only. Shared semantic tokens such as binding, effect and event carry the same color in .orb and .lolo, so the same concept always has the same hue. The header explains four tokens that exist only for .lolo: keyword, constructor, arrow and reference, with colors borrowed from the Haskell scheme in VS Code dark plus.

CODE_SURFACES is a constant object with two arrays of background colors: light has the white block, the cream page card and the highlighted-line tint, and dark has one. The comment states a rule the colors are chosen to meet: every token color holds WCAG AA contrast on each surface of its scheme. The object ends with as const, so the arrays become readonly tuples of literal strings.

## The palette
Lines: 26-91
ORB_COLORS is an object with a dark and a light entry. Each holds the same set of keys, so a theme can be picked by name. The shared keys cover binding, effect, the AVL operator families arithmetic, comparison, logic, control, string, collection, time and async, event, pattern, patternWarning, error, structural keys, literals for string, number, boolean and null, uiSlot, fieldType, persistence and behavior. Trailing comments name the AVL concept each color stands for. The last four are the .lolo specific keys.

The light values are darker than the dark values, which is what keeps contrast on white. As const makes every value a literal type, so a consumer typed against this object gets the exact hex strings and cannot assign to them.

```mermaid
flowchart LR
A[ORB_COLORS] --> B[dark]
A --> C[light]
D[CODE_SURFACES] --> C
D --> B
```

The Prism grammars and editor generators of the syntax package, defined elsewhere, read this palette to color tokens in each theme.
