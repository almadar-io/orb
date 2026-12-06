## What this file is for
Lines: 1-36
This module maps a canonical Lucide icon name to a native platform glyph for the compiled iOS and Android shells. The header explains the split: another file resolves a name to a React component for the web path, while native shells have no React DOM and need a platform symbol name. The mapping is hand-curated, with no fuzzy matching, and covers alias keys, icon names from the pattern registry, icons used by the first wave of native patterns, and the common Lucide vocabulary.

The table itself lives in a JSON file next to it, iconNativeMap.json, which the header calls the one source that the orb shell-renderers icon-map command also reads to emit IconMap.swift and IconMap.kt. This file imports that JSON as iconTable. NativeIconGlyph is an interface with an sfSymbol name and a materialSymbol name. ICON_FALLBACK is the table's fallback entry, and ICON_NATIVE_MAP is a Readonly Record from name to glyph, taken from the table's map field.

## Aliases and resolution
Lines: 37-58
ICON_ALIASES is a ReadonlyArray of ten names that do not convert from kebab case to Pascal case into a real Lucide export, such as close, trash and loader. The comment says each is also a key in the map and that exporting the list gives tests one pinned source of truth.

resolveNativeIcon takes a name and returns a glyph. It tries an exact key match first. If that fails and the name is in the alias list, it looks up the map again with the same key, which gives the same result as the first lookup, so that branch cannot find anything new. The last step returns the fallback. The result is always a glyph, so callers never handle a missing icon.

```mermaid
flowchart LR
A[icon name] --> B[exact match]
B -->|found| C[NativeIconGlyph]
B -->|missing| D[alias check]
D --> E[ICON_FALLBACK]
```

The lib index re-exports this module, and the pattern-sync tool's icon-map command reads the JSON to generate the Swift and Kotlin tables.
