## What this file is for
Lines: 1-22
SvgMark draws a small decorative mark from SVG markup without inserting that markup as HTML. The header explains the method: the markup becomes a data URI used either as a background image or, when the markup paints in currentColor, as a mask filled with the surrounding text color. That way a one-color brand mark follows the theme. It imports React, Box and cn.

SvgMarkSize is a union of sm, md and lg. SvgMarkProps has a required svg string, an optional size and className. The SIZE constant is a Record from size to width and height classes.

## Building the style
Lines: 24-39
SvgMark is a React.FC with a default size of md. It builds a CSS url value: a data URI with the image type for svg, followed by the markup escaped with encodeURIComponent so it is safe inside the quotes.

A regular expression test with the i flag checks whether the markup mentions currentcolor, case-insensitively. When it does, the style uses mask properties, with both the prefixed and standard names, with no repeat, contain sizing and center position. Otherwise it uses the background image properties. The result is typed React.CSSProperties.

The component returns a Box rendered as an inline-block span that is aria-hidden, since the mark is decorative. A data attribute records whether it is tinted or an image, and a tinted mark also gets the bg-current class so the mask has a fill color. The displayName follows.

```mermaid
flowchart LR
A[svg string] --> B[data URI]
A -->|has currentColor| C[mask style]
A -->|else| D[background style]
C --> E[Box span]
D --> E
```

Callers elsewhere in the crate pass brand marks as strings.
