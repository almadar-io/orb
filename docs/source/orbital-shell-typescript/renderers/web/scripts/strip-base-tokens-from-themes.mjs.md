## What this file is for
Lines: 1-22
This one-off maintenance script removes typography and density tokens from general-purpose theme files so they inherit the shared base defaults. The header says personality themes such as terminal, wireframe and neon, and the atelier theme, are left untouched. It runs with node and imports file functions, path helpers and fileURLToPath.

Because an ES module has no __dirname, the script computes one from import.meta.url. GENERAL_THEMES lists the three files to edit, and themesDir is the folder beside the scripts folder.

## The token sets
Lines: 23-81
TYPOGRAPHY_VARS is a Set of custom property names: font families, weights, letter spacing, line height, the text size scale with matching leading names, and many intent tokens for headings, body, caption and numeric text. DENSITY_VARS lists the spacing scale, control heights, row heights, card and dialog padding and the section gap. SHARED_VARS is the union, made by spreading both sets into a new Set. A Set gives constant-time membership tests.

STRIPPABLE_COMMENTS is an array of regular expressions matching section header comments such as Typography or Density, so a header can be removed when everything beneath it is gone.

## stripBlock
Lines: 94-160
stripBlock takes an array of lines and returns the kept lines. It keeps a boolean array named keep, one entry per line, so decisions are recorded first and applied at the end. The first pass finds a line that declares a shared variable with a regular expression capturing the name, marks it dropped, and, if the line does not end in a semicolon, keeps dropping following lines until one ends in a semicolon, stopping at a closing brace so malformed CSS does not eat the next block.

The second pass looks at kept section comments and scans forward past blank lines to the first variable declaration. If that declaration was dropped, the header is dropped too. The third pass copies kept lines to the output while collapsing runs of blank lines so at most one remains. The three-pass structure is how the function avoids leaving orphan headers.

```mermaid
flowchart LR
A[Theme lines] --> B[Mark shared vars]
B --> C[Mark orphan headers]
C --> D[Collapse blank lines]
D --> E[Kept lines]
```

## Running it
Lines: 161-180
The top-level code loops over the theme files, reads each, splits on newlines, runs stripBlock, and compares line counts. If nothing changed it prints that. Otherwise it writes the file and adds the difference to a running total, printing the before and after counts. This script edits theme source files in place and has no dry run, so it is meant to be run once.

## How the crate uses it
Lines: 180-180
It is a standalone script run by hand. Nothing imports it. The shared base CSS file that the themes then inherit from is defined elsewhere in the themes folder.
