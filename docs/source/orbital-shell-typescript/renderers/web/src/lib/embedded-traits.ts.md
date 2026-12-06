## What this file is for
Lines: 1-9
This file is a re-export shim. The header says the renderer-agnostic analysis of embedded trait references, the at-trait notation, is now owned by the runtime's ui module, and the file stays here for backward compatibility during the proof of concept.

## The re-export
Lines: 7-9
It uses the export brace-from form to re-export one name, collectEmbeddedTraits, from the sibling runtime module, written as a relative path. A re-export makes the name part of this module's public surface without copying the function, so callers keep their import path and there is one implementation. The function itself is defined elsewhere, and this file does not say what it does beyond its name and the header.

```mermaid
flowchart LR
A[Caller] --> B[embedded-traits]
B -->|re-export| C[runtime module]
```

## How the crate uses it
Lines: 9-9
Older renderer code imports collectEmbeddedTraits from this path. Because the shim adds no logic, removing it later only requires changing those imports to the runtime module.
