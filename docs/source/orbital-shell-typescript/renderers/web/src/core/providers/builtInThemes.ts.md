## What this file is for
Lines: 1-8
This file is generated, as its header says, and must not be edited by hand. It holds one entry for each theme preset in the @almadar/core themes folder, and it is regenerated with the almadar-sync themes command. It imports only the UIThemeDefinition type from the ThemeContext file, using import type so no runtime cycle appears between the two files, even though ThemeContext imports the constant back.

BUILT_IN_THEMES is an exported array typed as UIThemeDefinition[]. Each element is an object literal with a name, a display name and two flags saying whether light and dark modes exist.

## The entries
Lines: 9-70
The list runs alphabetically from almadar through zine, over fifty themes. Most have both modes true. Four game themes, game-adventure, game-rpg, game-sci-fi and game-ui-pack, set hasLightMode to false and hasDarkMode to true, so they only render dark. The themeHasMode function in the ThemeContext file reads these flags.

```mermaid
flowchart LR
A[core theme presets] --> B[BUILT_IN_THEMES]
B --> C[ThemeProvider]
B --> D[useTheme default]
```

ThemeProvider merges this array with an app's own themes and validates stored theme names against it. The core index re-exports the file.
