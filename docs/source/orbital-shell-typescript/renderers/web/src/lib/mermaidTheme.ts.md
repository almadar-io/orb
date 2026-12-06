## What this file is for
Lines: 1-23
This file maps the renderer's canvas theme onto the variables of mermaid's base theme, so diagrams share the ground color, tones, series and label face of every other drawing surface. It imports DIAGRAM_TONE_COLOR_KEYS, CanvasTheme and DiagramTone from core and the ResolvedMode type from the renderer's core module. PIE_SLOTS is twelve, READ_TONES lists the seven tones mermaid reads, and SERIES_TONE_IDS lists eight series tones.

UnresolvedThemeToneError extends Error, which is class inheritance. Its constructor takes a readonly tones field as a parameter property, which declares and assigns the field in one step, and calls super with a message naming the missing CSS variables. It also sets the name field, so catch sites can tell it apart.

## The variables interface
Lines: 25-66
MermaidThemeVariables lists every key the function fills in: dark mode, background, font family and size, primary, secondary and tertiary colors with borders and text, line, cluster, title, note, actor, signal, label box, activation and pie colors. The last member is an index signature with a template literal type, pie followed by a number. It lets any key such as pie1 hold a string while the typed keys stay checked.

```mermaid
classDiagram
CanvasTheme --> MermaidThemeVariables : mapped by
Error <|-- UnresolvedThemeToneError
```

## mermaidThemeVariables
Lines: 68-117
The function reads tones and series from the theme. It computes the series tones that will be drawn, capped by the series length and the pie slots, and collects the tones in READ_TONES and that list that appear in theme.unresolvedTones. If any are missing it throws UnresolvedThemeToneError, because mermaid's color parser would otherwise throw on an empty value. The helper seriesAt wraps around with a modulo and falls back to the highlight tone.

The returned object assigns each mermaid variable from a theme field: fill and ink tones for primary colors, grid and guide for secondary, the ground for background and tertiary, the label tone for text, axis for lines and highlight for note borders. A loop then sets the twelve pie slot keys from the series.

## How the crate uses it
Lines: 115-117
The diagram component that initializes mermaid calls this function with the current theme and resolved light or dark mode. That component is defined elsewhere.

```mermaid
flowchart LR
A[CanvasTheme] --> B[mermaidThemeVariables]
C[ResolvedMode] --> B
B --> D[MermaidThemeVariables]
B -->|missing tone| E[UnresolvedThemeToneError]
```
