## What this file is for
Lines: 1-23
This script fails when two themes differ almost only in color. The header explains the method: each theme gets a non-color signature made of display font, body font, radius, corner shape, border style and width, shadow family, heading voice and surface material, and any two themes must differ on at least MIN_DIFF of those axes. It imports file functions, path helpers and fileURLToPath, and derives a dirname from import.meta.url.

Argument parsing is a for loop that sets the themes folder from a dir flag and MIN_DIFF from a min flag. MIN_DIFF defaults to 3 and is declared with let because it can be overwritten.

## Parsing CSS blocks and variables
Lines: 24-53
parseBlocks takes CSS text and returns a Map from a theme name, or the root key, to an object of variables. It loops with exec on a global regular expression, matching either a data-theme attribute selector or the root selector, followed by a brace body. Each declaration in the body is split at the first colon with indexOf and slice, and only names starting with two dashes are kept. The nullish coalescing operator picks the theme name or the root key, and merges into an existing object when the same theme appears twice.

The base file of defaults is read from the themes folder or from the package's own folder, and its root block becomes baseVars. resolveVar replaces var references inside a value, using a replace callback with a regular expression that captures the name and an optional fallback. It looks in the theme's own variables first, then the base, recurses up to eight levels, and uses the fallback or an empty string when nothing is found.

## Describing a theme
Lines: 54-97
firstFamily takes a font stack, splits at the first comma, strips quotes and lowercases it. shadowFamily classifies a shadow recipe: it splits layers at commas that are not inside parentheses using a negative lookahead, then returns none, clay, inset, bevel, neumorphic, hard, glow or soft by counting inset layers and inspecting pixel lengths with a regular expression that first removes color functions. radiusBucket turns a radius into a name: organic for multi-value or slash forms, then size buckets from zero to pill, using parseFloat and Number.isNaN.

signature builds the object of eight axes for one theme using a helper r that reads a variable from the theme or the base and resolves it. Heading voice joins three parts with slashes, and surface material is three characters showing whether each of three surface images is set.

```mermaid
flowchart LR
A[Theme block] --> B[resolveVar]
B --> C[signature]
C --> D[Eight axes]
```

## Comparing every pair
Lines: 98-127
The script lists theme files, skipping underscore files and the index, reads each, and takes the light or dark block named after the file, skipping files with neither. It then compares every pair with two nested loops where the inner index starts after the outer. For each pair it lists the axes whose signature values differ using filter over Object.keys. When fewer than MIN_DIFF differ, it counts a violation and prints which axes differ and which values are shared.

It prints a summary and exits with status 0 only when no pair was too similar, so the script can gate a build.

## How the crate uses it
Lines: 127-127
It is a package script run directly with node, also usable by apps with their own theme folders through the dir flag. It does not import the theme-colors library, and it reads theme CSS files defined elsewhere.
