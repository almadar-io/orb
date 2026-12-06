## What this file is for
Lines: 1-12
This file defines useCanvasTheme, a hook for surfaces that paint imperatively on a canvas and so cannot read CSS directly. It resolves the theme's drawing axes inside a scope element and returns them with a version number. The version changes on every resolution, so a canvas puts it in its draw dependencies and repaints when the theme switches.

The imports are React's useLayoutEffect, useState and the RefObject type, the CanvasTheme type from core, useTheme and useThemeScope from the core folder and resolveCanvasTheme from the canvasTheme library, which does the actual CSS reading and is defined elsewhere. The doc comment says the result is null until the scope mounts, and a second comment explains the scopePresent flag: it is false while the scope element is not rendered, such as in a loading or empty state, and the theme resolves when it turns true.

## The hook
Lines: 12-25
The function takes a ref to an element and the flag with a default of true. It reads appliedTheme from useTheme and turns the theme scope into a string with JSON.stringify, so a change in the scope object by value, not by identity, triggers the effect. State starts as a null theme and version zero. A useLayoutEffect, which runs before paint, reads the scope element, returns when it is absent, resolves the theme and updates state with an updater that increments the version. The dependency array lists the applied theme, the scope key, the ref and the flag. The hook returns the state object.

```mermaid
flowchart LR
A[useTheme] --> D[useCanvasTheme]
B[useThemeScope] --> D
C[resolveCanvasTheme] --> D
D --> E[theme and version]
```

Canvas components elsewhere in the renderer call this hook and include the version in their draw dependencies.
