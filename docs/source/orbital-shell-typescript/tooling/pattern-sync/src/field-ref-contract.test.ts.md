## What this file is for
Lines: 1-18

This Vitest file tests how the pattern-sync parser marks props that refer to entity fields, and how it reads the changedBy doc tag. It imports file system, path and OS helpers from Node, the test functions from vitest, and parseComponent from the local parser module, which is defined elsewhere.

The helper parseProbe takes a source string, creates a temporary directory with mkdtempSync, writes the source to Probe.tsx, and calls parseComponent with an object that names the absolute path, a relative path, a file name and the level organisms. A try with finally removes the directory with rmSync whether or not the parse threw. The finally block is the standard cleanup guarantee.

CORE_IMPORT is a template string with an import type line for EntityFieldName and EventEmit from the core package. The tests splice it into probe sources, because the parser only treats a type as special when it is imported from core.

```mermaid
flowchart LR
A[source string] --> B[temp file]
B --> C[parseComponent]
C --> D[parsed props]
```

## Field reference props
Lines: 20-54

The first test says a prop typed EntityFieldName gets types string and kind field-ref, with no itemKind. The second says that EntityFieldName[], Array of EntityFieldName and a readonly array form all produce types array with itemKind field-ref and no kind. The third parses a prop that is an array of objects and checks that the struct member typed EntityFieldName gets kind field-ref inside items.properties while its sibling label string has none. Optional chaining with question dot is used throughout, because the parse result may be undefined.

## Local types are ignored
Lines: 56-86

The fourth test declares EntityFieldName locally as an alias of string and asserts that the serialised props, from JSON.stringify, do not contain the text field-ref. This pins down that the parser tracks where the type comes from, not just its name. The fifth test covers RowFieldName, a generic type with a string parameter. When imported from core, a key typed RowFieldName of rows gets kind field-ref and of set to rows, while an EntityFieldName gets no of. The sixth test again checks that a local declaration of RowFieldName is ignored.

```mermaid
flowchart LR
A[imported from core] --> B[field-ref kind]
C[declared locally] --> D[no kind]
```

## Plain strings and changedBy
Lines: 88-134

A test confirms that a plain string prop named field gets no kind. Two tests then cover the changedBy tag in a doc comment on a prop. One shows the tag value is read into a changedBy array, an untagged prop has none, and an EventEmit prop gets kind event-ref. The other shows repeated tags are collected in order with duplicates dropped, so the values onChange, onValueChange and action come out in that order and a duplicated onChange appears once.

## How the tool uses it
Lines: 134-134

The tests document the parser's contract for the generated registry. Their subject, parseComponent, lives in the parser module of this folder.

```mermaid
sequenceDiagram
participant T as Test
participant P as parseComponent
T->>P: probe source
P->>T: props with kinds
```
