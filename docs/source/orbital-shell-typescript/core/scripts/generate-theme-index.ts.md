## What the script is for
Lines: 1-23
This script generates src/themes/index.ts, which exports THEME_PRESETS, from the JSON files in the themes folder. The doc comment says the directory is the registry and never a hand written list, and that it runs as part of the build before the fixture step and the bundler. A new theme is added by dropping in a JSON file and rebuilding.

The script computes the package root, the themes directory and the output path. It lists the folder with readdirSync, keeps names ending in json, strips the suffix with slice and a negative length computed from the literal, and sorts so the output is stable. Two small functions build names. identifier turns a kebab case theme name into a camel case import name followed by Theme, using a regular expression with a replace callback that upper cases the letter after each dash. key leaves a name as it is when it is a valid camel case identifier and wraps it in quotes otherwise, so every object key is valid TypeScript.

```mermaid
flowchart LR
A[themes folder] --> B[sorted names]
B --> C[identifier]
B --> D[key]
```

## Emitting the module text
Lines: 24-58
The output is an array of strings, one per line, joined with newlines. The first lines are a doc comment that says the file is generated and the JSON files are the source, which other tools read: the pattern sync step regenerates the CSS presets from them, and orb reads the same directory from the installed package. Then come one import per theme using the with type json import attribute, so the JSON is loaded as a module. The schema and type imports follow, and one import of themeKeys.

The exported THEME_PRESETS is a record from names to ThemeDefinition, each value passed through ThemeDefinitionSchema.parse. The comment says this validates at load time, so a malformed preset fails the moment the module is imported, not silently. The array then adds re-exports of contrast helpers and themeKeys, and a function builtInThemeKeys that flat maps every preset through themeKeys and sorts, which is the set orb checks a theme name against. writeFileSync writes the file and the script prints the number of presets.

```mermaid
flowchart LR
A[Imports] --> B[THEME PRESETS]
B --> C[Re exports]
C --> D[builtInThemeKeys]
```
