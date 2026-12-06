## What this file is for
Lines: 1-15
This module holds the shared helpers for the orb and lolo highlighters. Both grammars are registry-driven: operator, pattern and behavior names come from tokens.json, and this file builds the regular expression strings from those lists. The tokens file is imported with the with type json attribute, which loads JSON as a typed module, and is then re-exported by name so other modules get it from here.

## Alternation helpers
Lines: 16-38
escapeRegex backslash-escapes the characters that have meaning in a regular expression. wordsToPattern copies the list, sorts it longest first so a longer word wins over a prefix, escapes each word and joins with a bar. The copy with the spread operator matters, since sort works in place and the input is a readonly array. wordsToHyphenSafePattern has the same body, and its comment explains the reason the helper exists: the standard word boundary breaks at a hyphen in names like render-ui, so boundaries must come from character classes.

## Unicode boundaries
Lines: 39-65
UNICODE_WORD_EDGE is a character class string of letters, numbers, underscore and hyphen, using Unicode property escapes. The comment says the ASCII-only word boundary can never match an Arabic word and also breaks at the hyphen, so this class generalizes the lookaround to any script. unicodeBoundaryRegExp builds a regular expression with a negative lookbehind and a negative lookahead around an alternation, with the u flag that property escapes require. wordsToUnicodePattern composes the two helpers for a word list. wordsToAnchoredPattern builds a start-to-end anchored pattern used by the classify functions.

## Registry sets
Lines: 66-71
allOpsSet and patternsSet are Sets built from the token lists. They give constant-time membership checks for the unknown-operator detection and for the registered-pattern check.

```mermaid
flowchart LR
A[tokens.json] --> B[wordsToPattern]
B --> C[unicodeBoundaryRegExp]
C --> D[wordsToUnicodePattern]
B --> E[wordsToAnchoredPattern]
```

The two Prism modules, prism-orb and prism-lolo, use these helpers, and the i18n module imports the tokens object from here.
