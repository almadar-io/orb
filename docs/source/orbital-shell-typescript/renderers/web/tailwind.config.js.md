## What this file is for
Lines: 1-4

This is the Tailwind CSS configuration for the web renderer package. It is an ES module, so it imports createRequire from node:module and the container queries plugin from the tailwindcss container-queries package. The line that follows creates a require function from import.meta.url. An ES module has no built-in require, and createRequire builds one so that a CommonJS file can be loaded.

## The preset
Lines: 5-14

A long comment explains that the preset is the single source of truth for two layers. Layer one is the token surface: spacing, font sizes, heights, font families, colors, border radius and width, shadows, weights and transitions. Layer two is the intent utilities such as rounded-container, h-button, h-input, h-row, p-card, p-dialog, p-section and shadow-elevation. The comment warns that Storybook and consumers must both go through this preset, because inlining a shadow theme here once made Layer two look the same across variants, a regression recorded with a date. The preset itself is loaded with require from tailwind-preset.cjs, a file defined elsewhere.

## The exported configuration
Lines: 16-27

A JSDoc type comment gives the object the Tailwind Config type, which gives editor checking in a plain JavaScript file. The default export sets presets to the loaded preset, content to four glob patterns that tell Tailwind which files to scan for class names, darkMode to class, and plugins to the container queries plugin. The content globs cover the components folder, the core source folder of the web renderer, the clients folder and the Storybook folder. Tailwind generates only the classes it finds in these files, so a missing glob means missing styles.

```mermaid
flowchart LR
A[tailwind-preset.cjs] --> B[tailwind config]
C[content globs] --> B
D[container queries] --> B
```

Storybook and the renderer's own build read this configuration. The preset contents are defined in the preset file and not here.
