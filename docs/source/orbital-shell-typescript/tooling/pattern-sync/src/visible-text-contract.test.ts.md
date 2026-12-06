## What this test file is for
Lines: 1-19
This is a vitest file that pins the visible-text contract of the pattern-sync parser. A prop typed with the VisibleText alias from the core package must be recorded as user-visible text, so downstream tools know which strings a person reads. The imports bring in temporary-directory helpers from node fs, path and os, the vitest functions describe, expect and it, and parseComponent from the parser, defined elsewhere.

parseProbe is a helper that writes a source string to a Probe.tsx file in a fresh temporary directory, calls parseComponent with a hand-built scanned-file record, and removes the directory in a finally block. The finally block runs on success or failure, so the test never leaves files behind. CORE_IMPORT is a template string with the import of VisibleText that most probes share.

```mermaid
sequenceDiagram
Test->>parseProbe: source string
parseProbe->>parseComponent: scanned file
parseComponent->>Test: parsed props
```

## The five cases
Lines: 20-70
The first case checks that a VisibleText prop gets types string and kind text, and no itemKind. The second checks three spellings of an array of VisibleText, namely the bracket form, Array of, and a readonly array, and expects types array with itemKind text and no kind. A for loop over names makes one assertion set serve all three.

The third case puts VisibleText on a member of an object inside an array. It expects the caption member to carry kind text while its sibling id has none, which shows the marker is applied per member. The fourth case declares VisibleText locally as a plain string alias and expects no text marker anywhere in the serialized props, so only the alias imported from the core package counts. The fifth case shows an ordinary string prop named label gets no kind, which proves detection is by type identity and not by the prop name.

The matchers toMatchObject, toEqual, toBe and toBeUndefined are vitest assertions, and optional chaining with the question-dot operator keeps the checks from throwing when a parse returns nothing. This file is only run by the test runner. The rest of the tool does not import it.
