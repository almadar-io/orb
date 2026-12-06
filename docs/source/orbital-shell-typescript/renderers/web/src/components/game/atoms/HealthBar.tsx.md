## What this file is for
Lines: 1-34
This file defines HealthBar, a generic ratio and progress bar. The comment above the props says it covers health as hearts, a bar or numbers, and experience or progress with an optional level badge. It is a pure presentational atom built on Box and Typography from the shared core folder.

HealthBarProps extends the aria attributes without A11yProps, plus A11yProps. Required fields are current and max. Optional fields are format (a four-way literal union), level, showLabel, labelSuffix, size, className, animated, frameAsset and fillAsset. The two asset fields are sprite images for the frame and the fill, with a CSS fallback.

```mermaid
flowchart LR
A[HealthBarProps] --> B[HealthBar]
C[heartIcon] --> B
D[sizeMap] --> B
B --> E[Box]
B --> F[Typography]
```

## Helpers and sizes
Lines: 36-52
heartIcon is an arrow function returning an inline SVG. It takes a filled flag and a size class, and fills the heart path with the current colour when filled or only strokes it when empty. The colours are theme classes such as text-error and text-muted-foreground.

sizeMap is an object keyed by sm, md and lg, with class names for heart, bar, text, label and badge. Indexing it with the size prop gives the class set, and the keys match the union of the prop, so the lookup cannot miss.

## Setup and the hearts format
Lines: 54-85
The function gives defaults of 3 for current, 5 for max, hearts for format, true for showLabel and animated, and md for size. The percentage is guarded: when max is positive it is current divided by max times 100 clamped between 0 and 100, otherwise zero.

The hearts branch is an early return. It builds an array of length max with Array.from and maps over it. Each index below current gets a filled heart. A key is set to the index, which is fine for a static list.

## The bar format
Lines: 87-116
The bar branch is a Box with relative position and hidden overflow, rounded, with a fixed width class. When a frameAsset exists, it becomes the background image and the default muted colour is dropped. The inner Box is positioned absolutely, its width is the percentage, and without a fillAsset the colour depends on thresholds: above 66 is success, above 33 is warning, below is error. The expression uses nested conditional operators. An animated flag adds a transition class.

## The progress format
Lines: 118-164
The progress branch has an optional Lv.N badge shown when level is not null, using the loose check that also rejects undefined. A column holds the track and the fill, which uses an accent-to-info gradient unless a fill asset is set, with a longer easing transition. When showLabel is true a text label shows current over max with the optional suffix. tabular-nums keeps digits from jumping.

```mermaid
stateDiagram-v2
[*] --> Hearts
[*] --> Bar
[*] --> Progress
[*] --> Numeric
Bar --> Bar : fill color by percentage
```

## The numeric format and use
Lines: 166-174
Anything else falls to the last return: a mono Typography span showing current and max. The file ends by setting displayName. The header comments of other files, such as DialogueBubble, point to this as the idiom for CSS-driven animation. The consumers, such as the game HUD molecule, are defined elsewhere.
