## What this file is for
Lines: 1-19
This small module finds the identifier at a position in a piece of code, to support go to definition in an editable CodeBlock. The header defines a dotted path such as AppShell.traits.AppLayout as one identifier: segments of letters, digits and underscore joined by single dots.

CodeIdentifier is an interface with the text and two string indexes, start inclusive and end exclusive. WORD is a regular expression using the u flag and Unicode property escapes, letter, number or underscore, so identifiers in any script count as words.

## Finding the identifier
Lines: 20-40
isWord checks bounds and then tests a single character against the pattern. Reading code[i] ?? an empty string handles the possible undefined value under strict indexing.

identifierAt returns a CodeIdentifier or null. If the character at the offset is not a word character, it tries the one before it, so a caret just after an identifier still finds it, and returns null if that fails too. Two loops with the for-semicolon-semicolon form then expand left and right: each moves over word characters, then steps over a single dot only when word characters sit on both sides, and stops otherwise. The result slices the code between the bounds.

```mermaid
flowchart LR
A[offset] --> B[isWord check]
B --> C[expand left]
B --> D[expand right]
C --> E[CodeIdentifier]
D --> E
```

## How the crate uses it
Lines: 40-40
An editable CodeBlock component, defined elsewhere, would call identifierAt on a click to get the name to jump to. This file knows nothing about what the name refers to.
