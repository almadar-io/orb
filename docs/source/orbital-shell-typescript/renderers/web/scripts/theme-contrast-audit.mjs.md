## What this file is for
Lines: 1-31
This script is a WCAG contrast audit for theme CSS files. The header says it checks the canonical foreground and background token pairs that every component relies on, in every theme mode, and that a sibling script checks the pairs components actually paint. It accepts an optional folder flag and a file filter, and by default reads the package's own themes folder, so apps with their own theme files can run the same audit against them.

It imports path helpers and fileURLToPath, and loadThemeModes and pairContrast from the theme-colors library. Because an ES module has no dirname, it derives one from import.meta.url. The argument loop uses a classic for loop with ++i inside the body, so the folder flag consumes its value, and any other argument becomes the filter.

## The pairs to check
Lines: 32-58
PAIRS is an array of two-element arrays naming a foreground variable and a background variable, such as the card foreground on the card, the primary foreground on both the primary and primary hover colors, and the semantic foregrounds on error, success, warning and info. A comment explains that surfaces with no foreground token of their own carry page text.

The diagram constants split drawing colors in two: DIAGRAM_TEXT holds the label color, which needs the text ratio, and DIAGRAM_GRAPHICS holds ink, axis, highlight and eight series colors, built with Array.from and a mapping callback. The comment cites WCAG 1.4.11, which asks for 3:1 on graphics.

```mermaid
flowchart LR
A[Theme CSS files] --> B[loadThemeModes]
B --> C[PAIRS check]
B --> D[Diagram check]
C --> E[Violations]
D --> E
```

## Measuring every mode
Lines: 59-87
For each mode loaded from the folder, the script computes the contrast ratio of each pair with pairContrast, passing parsed colors from mode.color. A ratio under 4.5 is a failure and is recorded with the raw values for the report. The ground for drawing checks is the diagram surface variable when the theme defines one and the card color otherwise, chosen with a conditional expression.

A nested loop over two tuples, text with a minimum of 4.5 and graphics with a minimum of 3, checks the diagram colors. Destructuring in the for-of headers unpacks each tuple. A failing mode prints its name and file and one line per failure, and a counter adds the total.

The script prints a summary and exits with 0 only when no violation was found, so it can gate a build.

## How the crate uses it
Lines: 87-87
It is a package script run directly with node. The color math comes from the theme-colors library file, and the theme CSS files it reads are defined elsewhere. A null ratio, from a missing color, is skipped rather than failed.
