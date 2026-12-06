## What this file is for
Lines: 1-14
score_display.kt defines ScoreDisplayRenderer, the Compose function for the score-display pattern, a number shown in a large monospaced style, with an optional label and icon, used for game scores. It is in generated.patterns.core under atoms, imports FontWeight and uses the shared renderer signature.

## Formatting the number
Lines: 15-27
The function reads the palette and the value, which falls back from value to score to zero. The locale comes from the locale prop: an empty string gives the device default with Locale.getDefault, and otherwise Locale.forLanguageTag builds one. NumberFormat.getInstance(locale).format then writes the number with the right grouping and digits for that locale, so a score of one thousand shows as 1,000 or 1.000 as appropriate.

The label and icon names are read next. The text style comes from almadarType with a key chosen by a when on size: sm, 2xl, 4xl, and the default lg.

```mermaid
flowchart LR
A[value] --> B[NumberFormat]
C[locale] --> B
B --> D[formatted]
```

## Drawing
Lines: 28-37
A Row carries a description that is the aria-label or the label plus the formatted number, spaced by the sm token. It draws an optional icon at one and a quarter of the default size, an optional label in bold and the muted color, and the number in bold with the theme's monospaced family. A monospaced face keeps digits the same width so the score does not jitter while it counts up.

```mermaid
sequenceDiagram
participant Props
participant Renderer
participant Screen
Props->>Renderer: value and locale
Renderer->>Screen: formatted number
```

The registry maps score-display here, and game HUD patterns compose it. The number formatting is done on the host, which is an exception the code accepts since it is display only.
