## What this file is for
Lines: 1-50
This module is the TypeScript wrapper trick. It wraps .orb JSON content inside a TypeScript file that imports the OrbitalSchema type from the core package, so the TypeScript language server validates the whole .orb structure with no extra code. It has no imports.

TS_PREFIX is two lines: an import type statement and the start of a constant declaration named _orbital. TS_SUFFIX is the text that closes the expression with the satisfies operator against OrbitalSchema. The satisfies operator checks that a value matches a type without widening the value's own type, and gives good error messages. Both constants are built with template strings joined by plus.

Two exported constants record the shift the prefix causes. WRAPPER_LINE_OFFSET is one, because the .orb content starts on the second virtual line, which is index one when counting from zero. WRAPPER_COL_OFFSET is eighteen, the length of the declaration text before the content starts on that same line.

## The functions
Lines: 51-99
wrapOrbContent concatenates prefix, content and suffix. unwrapOrbContent reverses it: it returns null unless the text starts with the prefix and ends with the suffix, and otherwise slices between them. The null return is a way to say the input is not a wrapper, and callers must check it. getVirtualPath adds the suffix .ts to the .orb path, giving a name like app.orb.ts in the same folder, so relative imports keep working.

```mermaid
flowchart LR
A[orb JSON] --> B[wrapOrbContent]
B --> C[virtual ts file]
C --> D[tsserver]
D --> E[diagnostic-mapper]
```

The diagnostic mapper in the same folder imports the two offset constants to move TypeScript positions back to .orb positions, and the editor index re-exports all five names. Editor extensions, defined elsewhere, use them to feed the TypeScript server.
