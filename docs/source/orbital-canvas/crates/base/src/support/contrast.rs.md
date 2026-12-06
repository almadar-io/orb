## What this file is for
Lines: 1-3
This small file computes WCAG 2.2 contrast for sRGB colours whose components run from zero to one. WCAG is the web accessibility standard that sets minimum contrast between text and its background. Colours are four-number f32 arrays: red, green, blue and alpha.

## Relative luminance
Lines: 3-13
relative_luminance takes a colour and returns a value from zero for black to one for white, ignoring alpha. A closure named linear converts one channel from its sRGB encoding to a linear one: a small straight segment below 0.04045 and a power curve above. The closure captures nothing, so it is just a local function. The three linear channels are weighted by 0.2126, 0.7152 and 0.0722, the standard luminance weights.

```mermaid
flowchart LR
A[colour] --> B[linear]
B --> C[weights]
C --> D[luminance]
```

## Contrast ratio
Lines: 14-27
wcag_ratio takes a foreground and an opaque background. It clamps the foreground alpha into zero to one and composites the foreground over the background channel by channel, so a translucent colour is judged as it appears. It computes both luminances, sorts them into light and dark by comparing, and returns light plus 0.05 over dark plus 0.05. The ratio runs from one to twenty-one. The tuple binding with an if expression picks the order without mutation.

## Tests and how the crate uses it
Lines: 28-57
The tests check that black on white is 21 and a colour on itself is 1, that grey 153 on white is about 2.85 and grey 118 passes 4.5, and that a half-transparent black on white equals the opaque mid grey. The functions are public, so other code in the canvas crate, defined elsewhere, can use them to check text contrast against its backdrop.
