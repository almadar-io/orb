## What this file is for
Lines: 1-37
This file defines LoadingStateRenderer, a centered spinner with an optional title and message. It belongs to the molecules tier of the Android shell and has the usual signature of props, modifier and onEvent, although it never calls onEvent.

The function reads the theme palette and a title. The frame is an if expression that returns one of two Modifier values: when fullPage is true it fills the whole screen with the background color at 80 percent alpha, like a scrim, and otherwise it only fills the width. The Column combines the incoming modifier with the frame through then, adds vertical padding and an accessibility label, and centers its content.

Inside, AlmadarSpinner shows a large spinner labelled with the message, defaulting to Loading. A heading is drawn only when a title exists, and the message text follows in small muted type, with the gap above it chosen between small and medium depending on whether a title is present.

```mermaid
flowchart LR
A[fullPage] --> B[frame]
B --> C[Column]
C --> D[spinner and text]
```

Other renderers call LoadingStateRenderer directly, for example the meter renderer uses it while its data is loading. The shell's registry also maps the loading state pattern to it.
