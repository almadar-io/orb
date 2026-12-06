## What this file is for
Lines: 1-19
This module converts one finding from orb validate with JSON output into a language server Diagnostic. It imports Diagnostic and DiagnosticSeverity from vscode-languageserver and jsonPathToPosition from the sibling json-path module.

SourceSpan describes the one-based span that orb reports beside a finding. It has line, column, endLine, endColumn and an optional approximate flag. ValidateItem extends Partial of SourceSpan, so each span field is optional, and adds a code, a path, a message and an optional suggestion. Extending a mapped type this way lets one interface cover findings with and without positions.

## diagnosticFor
Lines: 20-58
diagnosticFor takes the source text, an item and a severity. It appends the suggestion to the message with a new line, and builds a base object with the message, the source name orb and the code.

If all four span fields are present it returns a range with the numbers converted to zero-based positions by subtracting one. An approximate span is only the nearest tracked source line, so the severity is lowered to Hint, and this is a hint and not the location of the finding.

Without a span it falls back to the JSON path. jsonPathToPosition gives a start position, the line text is read by splitting the source, and the range runs from that position to the end of the line. The nullish operator supplies an empty string if the line is missing. The two return paths show the difference between positions orb knows and positions that must be guessed from the path.

```mermaid
flowchart LR
A[ValidateItem] --> B[Has span]
A --> C[Only path]
B --> D[Range from span]
C --> E[jsonPathToPosition]
```

The server source, defined elsewhere, calls this function for every error and warning that orb validate returns.
