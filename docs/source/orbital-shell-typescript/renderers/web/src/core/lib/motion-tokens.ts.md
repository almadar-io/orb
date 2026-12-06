## What this file is for
Lines: 1-31
This file reads the theme's motion tokens, which are CSS custom properties, at the moment a script driven animation starts. CSS transitions read tokens on their own; code that calls the Web Animations API needs numbers, so these helpers resolve them. The file imports isMotionEnabled from the Presence atom, defined elsewhere, which reports whether theme motion is on.

cssTimeMs trims a CSS time string and converts it to milliseconds: it parses a value ending in ms directly and multiplies one ending in s by a thousand, returning NaN otherwise. The order of the two endsWith checks matters because ms also ends in s.

tokenAt walks from an element up through its parents with a for loop whose cursor has the type Element or null, and returns the first non empty computed value of a named property. Custom properties inherit in CSS, so this is mostly a defensive walk. motionTiming takes the two token names and an optional scope, resolves the duration and easing, checks the prefers-reduced-motion media query, and returns an object with duration and easing or undefined when motion should be off. The return type is a union with undefined, which forces callers to handle the off case.

```mermaid
flowchart LR
A[tokenAt] --> B[motionTiming]
C[cssTimeMs] --> B
D[isMotionEnabled] --> B
```

## Layout scale
Lines: 33-42
layoutScale returns how much transforms above an element scale it on screen, as screen width divided by offsetWidth, and 1 when it is not laid out. The instanceof HTMLElement check narrows the type so offsetWidth is available. Script driven motion measures in screen pixels but animates in layout pixels, so it divides by this value.

The animate-changes module calls both functions, and the core index re-exports the file.
