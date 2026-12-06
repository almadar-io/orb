## What this file is for
Lines: 1-11
This module is about reading values from objects by dot-notation paths, which display components use for relation fields such as company.name. It imports isFileValue and the FieldValue type from core. The header comment describes the file as a utility for safely retrieving nested values.

## The re-export
Lines: 12-20
getNestedValue is not defined here. The comment says its single owner moved to core, because emitted server code cannot import this render-substrate package, so the shared implementation lives upstream. This file re-exports it with the export brace-from form so the renderer's own consumers keep their import path. This is the rule of keeping one copy in the most upstream package that all users can reach.

```mermaid
flowchart LR
A[Display component] --> B[getNestedValue module]
B -->|re-export| C[core getNestedValue]
```

## Resolving an image URL
Lines: 21-35
resolveImageUrl takes a FieldValue or undefined and returns a string or undefined. The comment explains the history: image tiles used to render only raw strings, and after a field was promoted to the structured file type, a FileValue holds the URL. So the function returns the value when it is a string, calls the type guard isFileValue and returns its url field when the value is a file value, and returns undefined otherwise. A type guard narrows a union at the point of use, which lets the compiler know that value.url exists in the second branch.

Gallery and card grid components in the renderer, defined elsewhere, call both functions.
