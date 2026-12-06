## What this file is for
Lines: 1-9
This file defines the manifest a server hands the program-independent web client at startup, served as client.json. The header says it holds the program's locale and text direction, its themes with the default theme and mode, and the paths of the client program and of the kernel's language data. Those paths are named by their content so a host can cache them as immutable. The TypeScript shell writes it for both orb compile and orb serve. The file imports zod and the JsonValue type.

## The schemas
Lines: 10-32
ClientThemeSchema is a strict zod object with a non-empty name, a display name and two booleans for light and dark mode support. ClientManifestSchema is also strict and holds locale, a direction enum of ltr and rtl, a list of themes, a nullable default theme, a default mode enum, and the program and language paths, all non-empty strings. The strict call rejects unknown keys, so a manifest from a different version fails loudly.

The two exported types come from z.infer, so the type is always whatever the schema accepts.

```mermaid
flowchart LR
A[ClientThemeSchema] --> B[ClientManifestSchema]
B --> C[parseClientManifest]
```

## Parsing
Lines: 34-37
parseClientManifest takes a JsonValue and returns a ClientManifest by calling parse on the schema. Parse either returns the typed value or throws an error naming what is wrong. The comment states exactly that.

## How the crate uses it
Lines: 37-37
The web client reads the manifest at startup. The code that writes the file is in the TypeScript shell's compile and serve paths and is defined elsewhere.
