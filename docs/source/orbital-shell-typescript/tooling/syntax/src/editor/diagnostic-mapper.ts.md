## What this file is for
Lines: 1-76
This module maps diagnostics from a virtual TypeScript file back to positions in the original .orb file. The virtual file is made by the sibling virtual-document module, which wraps .orb JSON in a TypeScript prefix so the TypeScript server can validate it. Every position the server reports is therefore shifted by that prefix, and this file undoes the shift.

It imports two offsets from the virtual-document module. Then it declares editor-agnostic types. Position and Range are zero-based. DiagnosticSeverity is a union of the four strings error, warning, info and hint. OrbDiagnostic is the universal result with a message, a range, a severity, an optional numeric code and a source that is the single literal almadar-ts. TsDiagnostic is the minimal input shape: a line, a character, optional end positions, the message text, a code and a numeric category where one means error. Optional fields with a question mark let callers leave out what their TypeScript server does not report.

## Mapping positions and diagnostics
Lines: 77-144
mapPositionToOrb subtracts the line offset from the virtual line. If the result is line zero, the .orb content starts on the same line as the wrapper prefix, so the column also has the column offset subtracted. Math.max keeps both numbers from going negative.

mapDiagnostic maps the start position, then the end position, using the end values if present and otherwise the start line and one character past the start. A Record from number to severity turns the category into a name, and the nullish fallbacks default a missing category to error. The message is cleaned, and the result carries the source tag. mapDiagnostics first filters out diagnostics on lines before the offset, since those are inside the wrapper and not in the user file, and then maps the rest.

```mermaid
flowchart LR
A[TsDiagnostic] --> B[mapPositionToOrb]
B --> C[mapDiagnostic]
C --> D[OrbDiagnostic]
```

## The message cleaner
Lines: 145-161
cleanTsMessage is private. It replaces the internal variable name with the words for an orb file and rewrites the word Type in quotes to Value, so that messages read well for someone editing a schema, not TypeScript. The editor index file re-exports this module, and the VS Code and Zed tooling, defined elsewhere, translate OrbDiagnostic into their own formats.
