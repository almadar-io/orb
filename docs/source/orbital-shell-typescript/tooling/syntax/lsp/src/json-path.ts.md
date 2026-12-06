## What this file is for
Lines: 1-27
This module maps a JSON path, such as orbitals[0].traits[0].guard[1][2], to a line and character position in raw JSON text. The language server uses it to place a diagnostic when orb reports only a path and no source span. JsonPosition is an interface with zero-based line and character.

jsonPathToPosition takes the text and the path. An empty path returns the start of the file. Otherwise the path is normalized with a regular expression that rewrites each bracketed index as a dot index, then split on dots and filtered to remove empty strings, giving segments like orbitals, 0, traits, 0.

## Walking the path
Lines: 28-74
The function keeps a cursor offset into the text and visits each segment in order. A segment of digits is an array index. The code finds the next open bracket after the cursor, then scans forward tracking depth: opening braces and brackets increase it, closing ones decrease it, and at depth zero a closing one ends the array. Each comma at depth zero increments a count, and when the count equals the index the cursor moves just after that comma and skips whitespace. Index zero skips whitespace after the bracket. If the array is too short, the loop breaks.

A name segment builds a regular expression for the quoted key followed by a colon, searches the text from the cursor, and moves the cursor to the match. This works because the cursor only moves forward, so each key is found inside the part of the text already narrowed down. The approach is a text scan and not a real JSON parse, so it is a heuristic position and not an exact one.

```mermaid
flowchart LR
A[Split path] --> B[Index segment]
A --> C[Key segment]
B --> D[Cursor]
C --> D
D --> E[offsetToPosition]
```

## Helpers
Lines: 75-92
escapeRegex escapes every character that has meaning in a regular expression, so a key can be put in a pattern safely. offsetToPosition counts lines by newlines up to the offset and resets the character count at each one. The diagnostic module in the same folder imports jsonPathToPosition for findings that have no span.
