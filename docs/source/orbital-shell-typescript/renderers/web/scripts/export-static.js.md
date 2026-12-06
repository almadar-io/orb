## What this file is for
Lines: 1-13
This script packages a Storybook build into a client-ready export. Its header says it runs after the Storybook build. It is a CommonJS file: it uses require for the fs and path modules and the global __dirname, unlike the ES modules next to it. Two constants name the input folder, the Storybook static build, and the output folder, both one level above the script.

## The export function
Lines: 14-37
exportDesignSystem is an async function. It creates the output folder if it is missing, using the recursive option, and exits with status 1 and an error message when no Storybook build exists. It builds a dated name from the ISO date, takes the part before the T, and copies the whole build folder with fs.cpSync, recursively, into the exports folder under that name. It then prints where to open the result.

```mermaid
flowchart LR
A[storybook static] --> B[Check exists]
B --> C[Copy with date]
C --> D[Write manifest]
```

## The manifest
Lines: 38-62
A manifest object lists a name, version, export time, theme names, and component groups: atoms, molecules, organisms and templates, each as an array of names. These lists are hard-coded in the script, not read from the build, so they must be kept in step with the real components by hand. The manifest is written as indented JSON next to the copy.

The last line calls exportDesignSystem and attaches console.error as the rejection handler with catch, so a failure is printed rather than becoming an unhandled rejection.

## How the crate uses it
Lines: 62-62
It is run by a package script after the Storybook build. No other file imports it.
