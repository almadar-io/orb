## What this file is for
Lines: 1-33
AnimatedCounter shows a number that counts up when it scrolls into view and then eases to any later value. It is a molecule in the web renderer, useful for statistics on landing pages. The imports are React hooks, cn, Box, Typography, useFormatContext, formatValue and the FormatContext type, all from the core barrel, plus the A11yProps type.

AnimatedCounterProps requires a value that is a string or a number. A string may carry affixes such as 500+ or $1.2M. Optional props are label, duration in milliseconds, prefix, suffix, format and className. The format string is documented as number, currency or percent, and unset keeps the value's own decimals.

## Parsing and formatting
Lines: 35-78
ParsedValue records a number or null, a prefix, a suffix and a decimal count. parseValue handles two input types. For a number it finds the decimals by splitting the string form at the dot. For a string it runs a regular expression with three capture groups: a prefix without digits, a signed decimal number, and the rest. If nothing matches, it returns a null number with the whole text as suffix, which later displays the text unchanged. Counting decimals from the digit string lets the animation keep the same precision.

formatNumber is a switch on the format. The currency, percent and number cases call formatValue with the locale context, rounding percent and number values. The default case builds an Intl.NumberFormat with fixed fraction digits and no grouping. prefersReducedMotion checks window and matchMedia safely, with typeof window checks so the code works during server rendering.

```mermaid
flowchart LR
A[value] --> B[parseValue]
B --> C[ParsedValue]
C --> D[formatNumber]
D --> E[display text]
```

## State, refs and the observer
Lines: 80-117
The component reads the format context, creates a ref for the root element, parses the value and uses 0 when the number is null. State has visible and display. Both initial values use lazy functions: if IntersectionObserver does not exist, the counter is visible at once and shows the target, otherwise it starts hidden at 0. Two refs, shownRef and frameRef, hold values that change often but should not cause renders.

The first useEffect, which returns early if already visible, creates an IntersectionObserver with threshold 0. When the first entry intersects it sets visible and disconnects. The cleanup returned from the effect disconnects on unmount.

## The animation effect
Lines: 119-159
The second effect runs when visible, target or duration changes. It starts from the value currently shown, so later changes ease from there instead of from zero. It skips animation when the value is the same, when the user prefers reduced motion, or when requestAnimationFrame is missing. Otherwise a tick function computes progress from performance.now, applies a cubic ease out by one minus the cube of the remaining fraction, updates the ref and the state, and schedules the next frame until progress reaches one. The cleanup cancels the pending frame.

The final text puts the prefix, the formatted number and the suffix together, or only the suffix if parsing found no number. The returned Box shows the text in a heading with tabular numerals, so digits do not jitter, and an optional label.

```mermaid
stateDiagram-v2
[*] --> Hidden
Hidden --> Visible : scrolls into view
Visible --> Animating : target differs
Animating --> Visible : progress reaches 1
```

## How the rest of the crate uses it
Lines: 161-161
displayName is set and the component is exported by name. Pages in the renderer use it for statistic blocks. FormatContext and formatValue are defined elsewhere in the core barrel.
