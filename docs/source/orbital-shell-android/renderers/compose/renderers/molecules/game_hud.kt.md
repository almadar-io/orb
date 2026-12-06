## What this file is for
Lines: 1-29
This file defines GameHudRenderer, the Compose renderer for a game heads-up display of stats such as health, score and lives. It is in the molecules tier of the Android shell. The annotation OptIn with ExperimentalLayoutApi acknowledges that FlowRow, used later, is an experimental Compose API; Kotlin makes callers opt in explicitly to unstable features.

The function reads position, size, variant and transparent props with defaults. elementLabels is a mapOf from element type names to display labels, built with the to infix function.

## Finding the stats
Lines: 30-47
stats is one expression with fallbacks chained by the Elvis operator. It tries the stats array, then items, filtering to JSON objects. If neither exists it maps an elements array, splitting each bind string such as source.field into source and field entries and copying value, icon, format and max keys when present, with a label falling back to elementLabels. As a last resort it uses four hard-coded sample stats built with almadarJson. The Elvis operator returns the right side only when the left is null, which keeps the null handling to a few lines.

badge is a composable lambda that renders a StatBadgeRenderer, defined elsewhere, with the size merged into its props. mid is half the stat count, rounded up.

```mermaid
flowchart LR
A[stats] --> D[stats list]
B[items] --> D
C[elements] --> D
E[sample data] --> D
```

## Three layouts
Lines: 48-88
cardColor depends on transparent, using a copy with alpha 0.35 for a see-through look. Three branches follow. With position corners, two Column groups are aligned to the top start and top end, the first half and second half of the stats. With top or bottom position and the bar variant, a full-width Surface holds a Row with the halves spread apart. Otherwise a rounded Surface holds a FlowRow that wraps all stats.

```mermaid
flowchart LR
A[position] --> B[corners]
A --> C[bar]
A --> D[floating]
```

The renderer registry maps the game HUD pattern to this function.
