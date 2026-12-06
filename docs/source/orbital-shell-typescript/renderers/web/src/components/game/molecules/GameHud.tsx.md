## What this file is for
Lines: 1-61
This file defines GameHud, a molecule that arranges a set of StatBadge elements as a game heads-up display. It imports StatBadge and its props type from the sibling file, Card and Box from the shared core folder, and core types.

GameHudStat is an interface that extends Omit of StatBadgeProps without size, so the HUD controls the size, and adds optional source and field names. GameHudElement is a schema style description with type, bind, position, label, a direct value, icon, assetUrl, format and max. GameHudProps lists position, stats (a readonly array, so generated const arrays are accepted), items as an alias, elements as an alternative, size, variant of floating or bar, className and transparent.

```mermaid
flowchart LR
A[elements] --> B[convertElementsToStats]
B --> C[stats]
D[DEFAULT_HUD_STATS] --> C
C --> E[GameHud]
E --> F[StatBadge]
```

## Converting elements
Lines: 63-97
positionMap is a Record with one entry for corners. ELEMENT_LABEL_KEYS maps element types such as health-bar and timer to translation keys. convertElementsToStats takes a readonly array of elements and a translate function typed TranslateFunction, and maps each to a stat.

For each element the bind text is split at the dot into a source and a field. The destructuring pattern const of source and field applied to the result of optional chaining, with an empty array as the fallback, is safe when bind is missing. The label is the element label, else a translated name by type, else the type, else an empty string, chained with the or operator. The object spreads conditional objects such as a check that value is not undefined and then a value entry. Spreading false adds nothing, so only defined values pass through.

## Defaults and stat resolution
Lines: 99-126
DEFAULT_HUD_STATS is a readonly array of four sample stats with translation keys. The component maps them to stats with a translated label when it needs defaults. The raw stats come from a chain: stats, else items, else converted elements, else the defaults. The array check at the end makes the result a real array even for malformed input. The position defaults to top.

## Layouts
Lines: 128-206
For corners, the stats are split at the ceiling of half, the left half goes into a top-left column and the right half into a top-right column, both absolutely positioned and re-enabling pointer events while the container does not take them. For top or bottom with the bar variant, a full-width bordered Card splits stats left and right. The background uses a CSS color-mix expression for translucency, applied through inline style when transparent. Anything else gets the default floating pill cluster: one Card with all badges in a row.

Each map uses the array index as a key and spreads the stat into StatBadge with the HUD's size.

```mermaid
classDiagram
StatBadgeProps <|-- GameHudStat
GameHudProps --> GameHudStat : stats
GameHudProps --> GameHudElement : elements
```

## How the crate uses it
Lines: 207-209
The file ends with a displayName. It has no default export. Other components that arrange stats, and the GameShell template, are defined elsewhere.
