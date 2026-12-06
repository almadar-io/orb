## What this file is for
Lines: 1-8
This file has one function, themeKeys, in the themes folder of the TypeScript shell's core package. It returns the data-theme keys a preset defines, which are the selectors that the UI package's generated theme CSS writes. The comment says it follows the same rule as the Rust core function theme_keys, so the two sides agree. The only import is the ThemeDefinition type.

```mermaid
flowchart LR
A[ThemeDefinition] --> B[themeKeys]
B --> C[name light]
B --> D[name dark]
```

## The function
Lines: 9-14
themeKeys starts with an empty string array. If any value in the preset's base tokens is not undefined, it adds the name with the suffix light. Object.values and some give that check in one line. If the definition has a dark variant, read with optional chaining on variants, it adds the name with the suffix dark. The game presets declare only dark, so they produce one key. The function returns the array, which can be empty.

## How the crate uses it
Lines: 14-14
The themes index re-exports it and uses it in builtInThemeKeys. The orb validation of theme names reads that list.
