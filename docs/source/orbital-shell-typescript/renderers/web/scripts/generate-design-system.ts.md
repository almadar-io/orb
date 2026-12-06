## What this file is for
Lines: 1-50
This script is the unified design system generator of the web renderer. From one .orb schema file it produces a client-specific design system. The header lists the steps: generate theme CSS, suggest domain components, generate component stubs, build Storybook, and export a static package.

It imports the fs, path and child_process modules, generateThemeFromSchema from the theme script and suggestComponents with generateComponentStubs from the suggest-components script. GeneratorOptions is an interface with required schemaPath and outputDir and optional name, build and component flags. GeneratorResult reports the theme path, counts and an optional Storybook path. The main function destructures its options object and gives defaults in the pattern, so buildStorybook and generateComponents default to true and clientOnly to false.

## Theme, suggestions and stubs
Lines: 51-102
The function prints a banner, throws if the schema file is missing, reads and parses the JSON, and derives a name from the options or from the lowercased schema name with non-alphanumeric runs replaced by hyphens. It creates the client output folder recursively.

Step one calls generateThemeFromSchema to write a theme CSS file. Step two calls suggestComponents, which returns domains and suggestions, destructured from the returned object. Step three calls generateComponentStubs when stubs are wanted and there are suggestions, and records the count. Step four copies the theme into the design system's themes folder, resolved from the script's __dirname.

```mermaid
flowchart LR
A[Schema file] --> B[generateThemeFromSchema]
A --> C[suggestComponents]
C --> D[generateComponentStubs]
B --> E[Theme copy]
```

## Editing project files
Lines: 103-128
The script edits two existing files by string replacement. In index.css it adds an import for the new theme before the base Tailwind directive, unless the import is already present, which makes the step safe to repeat. In the Storybook preview file it inserts the theme in a map and makes it the default theme by replacing a known text fragment. These edits depend on the exact text in those files, so they break if the files change shape. Each edit checks first with includes, an idempotence guard.

## Building Storybook
Lines: 129-187
When buildStorybook is true, the script picks an output path, one for client-only builds and one inside the client folder otherwise. It runs commands with execSync, which blocks until the command ends, and stdio inherit shows their output. It installs dependencies if there is no node_modules, then either builds Storybook with a client-only config folder and output path, or runs the full build script and copies the static folder to the output. A try and catch turns any build failure into a printed warning and clears storybookPath, so the rest of the run continues. The catch clause names the error but never reads it.

## Portal files and the manifest
Lines: 188-260
The script then generates client portal and deployment files. It computes a display name, an id, a date and a version from the schema, and defines a closure replaceTemplateVars that replaces four double-brace tokens with global regular expressions. A list of template files, each with a source, destination and optional executable flag, is copied from the templates folder. Each existing template is read, filled, written and given mode 755 when marked executable. Missing templates are silently skipped.

It builds a manifest object with the schema name, client name, time, domains, the theme path and CSS variable names from extractCssVariables, the suggested components, the count generated, and the Storybook and portal paths, and writes it as indented JSON.

## Summary, variable extraction and the command line
Lines: 261-345
The function prints a summary and returns a GeneratorResult. extractCssVariables reads the theme file and loops with exec on a global regular expression, a while loop that assigns the match in its condition, collecting unique variable names.

The last block runs only when require.main equals module, meaning the file was started directly as a script, not imported. It prints usage and exits when no argument is given, reads the schema path from the first argument, finds option flags with indexOf, builds the options, and calls generateDesignSystem, attaching console.error with catch.

## How the crate uses it
Lines: 345-345
The function is exported for other scripts and is also a command line tool. It depends on the theme generator and component suggester scripts, both in the same folder, and on the template files and Storybook config outside this file.
