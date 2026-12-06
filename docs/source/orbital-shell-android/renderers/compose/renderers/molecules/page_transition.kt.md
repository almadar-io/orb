## What this file is for
Lines: 1-23
This file defines PageTransitionRenderer, a container that animates its children in when a page appears. It is a molecule in the Android shell and has the usual signature of props, modifier and onEvent, where onEvent is only passed on to the children.

The body is a single Column. Its modifier chain fills the width, adds an accessibility label, and then calls almadarSurfaceEnter with the animation name pageEnter, the timing constant AlmadarEnterTiming.Page and a replayKey taken from the locationKey prop. almadarSurfaceEnter is a Modifier extension defined elsewhere. The replay key is how the animation runs again: when the location key changes, the modifier treats it as a new page and replays the enter animation, in the same way remember keys reset Compose state.

Inside the Column, each child node of the pattern is drawn with RenderChild at full width. The renderer owns no content or logic of its own; it only adds motion around what the program placed inside it.

```mermaid
flowchart LR
A[locationKey] --> B[almadarSurfaceEnter]
B --> C[Column]
C --> D[RenderChild]
```

The shell's renderer registry maps the page transition pattern to this function, and pages wrapped in it animate whenever the route changes.
