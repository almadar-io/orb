## What this file is for
Lines: 1-17

This Vitest file tests how the pattern-sync parser reads the layoutOnly doc tag on a props interface. It imports Node file helpers, the test functions, parseComponent from the parser and toPatternEntry from the writer, both defined elsewhere in the folder.

parseProbe creates a temporary directory, writes a Probe.tsx file with the given source, calls parseComponent with an atoms-level description, and removes the directory in a finally block. The try and finally pair makes the cleanup run even if parsing throws.

```mermaid
flowchart LR
A[probe source] --> B[parseComponent]
B --> C[toPatternEntry]
```

## The three tests
Lines: 19-48

The first test gives an interface a doc comment with only the layoutOnly tag, and asserts that the parsed result has layoutOnly true and that toPatternEntry, called with the parsed value and undefined, produces an entry matching layoutOnly true. The conditional on parsed handles the possibility of an undefined parse result.

The second adds a description line beside the tag, and asserts both layoutOnly true and that the description is exactly Arranges children, so the tag does not swallow the description.

The third has a doc comment with no tag. It asserts layoutOnly is undefined on the parse and that the key layoutOnly is not in the pattern entry, using the in operator, so the field is absent rather than false. That matters for the generated JSON, since an absent key keeps the registry free of noise.

## How the tool uses it
Lines: 48-48

These tests pin the contract between the parser and writer for layout-only patterns, which are patterns that only arrange children. The parser and writer implementations are in this folder.

```mermaid
flowchart LR
A[tagged] --> B[true]
C[untagged] --> D[key absent]
```
