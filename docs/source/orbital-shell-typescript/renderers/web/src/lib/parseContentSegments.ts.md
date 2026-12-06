## What this file is for
Lines: 1-16
This file parses rich lesson content into segments for rendering. Its header says it handles code blocks and quiz tags, and marks orbital schemas found in JSON blocks so a state machine drawing can render them. It imports the types FieldValue and OrbitalSchema from core. ContentSegment is a discriminated union with four members: markdown, code, orbital, which also carries a parsed schema, and quiz with a question and an answer.

## Detecting an orbital schema
Lines: 18-37
tryParseOrbitalSchema takes code text and returns an OrbitalSchema or null. It runs JSON.parse inside try and catch, and the empty catch just means the text is not JSON. The parsed value is typed as an OrbitalSchema intersected with optional states and transitions. A value counts as orbital when it has both a states and a transitions key, which looks like a trait, or an orbitals array, which looks like a full schema. The in operator tests for a key on an object.

```mermaid
flowchart LR
A[code text] --> B[tryParseOrbitalSchema]
B -->|has states and transitions| C[OrbitalSchema]
B -->|has orbitals array| C
B -->|otherwise| D[null]
```

## Splitting markdown and code
Lines: 39-84
parseMarkdownWithCodeBlocks accepts a string, undefined or null and returns an empty list for a falsy value. It scans with a global regular expression for fenced blocks with an optional word language. For each match, text before it becomes a markdown segment when non-blank. The language defaults to text, and for json or orb blocks the code is tried as a schema; success pushes an orbital segment and continues the loop, otherwise a code segment is pushed. Text after the last match becomes a final markdown segment.

## Quiz tags
Lines: 86-127
parseContentSegments is the outer parser. A case-insensitive regex finds question and answer tag pairs. Text before each pair is run through parseMarkdownWithCodeBlocks and the results are spread into the output with the spread operator, then a quiz segment with trimmed question and answer is added. The remaining text after the last pair is parsed the same way. Nesting works in this order: tags first, fences inside the surrounding text.

```mermaid
flowchart LR
A[parseContentSegments] --> B[parseMarkdownWithCodeBlocks]
B --> C[tryParseOrbitalSchema]
A --> D[quiz segment]
```

## How the crate uses it
Lines: 126-127
Lesson and chat renderers elsewhere call parseContentSegments and draw each segment by its type, using the schema in orbital segments for the state machine view. Those components are defined elsewhere.
