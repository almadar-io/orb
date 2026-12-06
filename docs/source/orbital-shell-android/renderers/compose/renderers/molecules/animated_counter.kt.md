## What this file is for
Lines: 1-24

This file renders the animated counter on Android: a number that counts up to its value, with an optional label. It is a molecule renderer in the Compose shell with the usual props, Modifier and onEvent arguments. The import of the animation core package brings in the animation API.

AnimatedCounterRenderer reads the value as a string. A regular expression splits it into three groups: any leading non-digit text, a number with optional sign and decimals, and the rest. The find call returns a match or null, and the safe-call chain extracts the number as a float with toFloatOrNull and counts the decimal digits with substringAfter. A value that has no number leaves the match null.

## Animation and formatting
Lines: 25-36

animateFloatAsState moves a displayed float toward a target. The target is the parsed number or zero, with a tween of a duration that comes from the props and defaults to 1500 milliseconds. The by delegate makes the animated value readable as a plain float, and each frame of the animation recomposes the function.

The format prop selects how the animated number becomes text, with a when expression: currency uses formatFieldValue, defined elsewhere; percent rounds and adds a percent sign; number uses the device's NumberFormat; the default uses a format string that carries the original decimal count. The final text keeps the prefix and suffix text around the number: if the value had no number it is shown unchanged, otherwise prefix, leading text, formatted number, trailing text and suffix are joined.

```mermaid
flowchart LR
A[value string] --> B[regex split]
B --> C[animateFloatAsState]
C --> D[format]
D --> E[text]
```

## Layout
Lines: 37-46

A centered Column carries an accessibility label, which is the aria-label prop or the label or the final text. The number is drawn large in an h2 variant, and the label, when present, is drawn below in a muted body variant. The pattern registry, defined elsewhere, maps the pattern name to this function.
