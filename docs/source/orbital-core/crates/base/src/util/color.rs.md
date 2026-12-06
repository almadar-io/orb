## What this file is for
Lines: 1-40
This file holds one function, parse_css_color, which turns CSS color text into RGBA floats from 0 to 1, the way the web hosts paint colors. It is a utility in the util module of the base crate. The doc comment lists the forms handled: three to eight digit hex, comma-separated rgb and rgba, and, through the csscolorparser crate, space-syntax rgb, hsl, hwb, named colors and transparent. Anything else gives None, and the caller decides what that means, which is how Rust marks an absent result without a sentinel value.

The function trims the input, then checks for a leading hash with strip_prefix. A hex string must be all ASCII hex digits, parsed with u32::from_str_radix and the question mark operator on the Option. A match on the length then uses shifts and masks to pull out each channel. Short forms of 3 or 4 digits multiply a nibble by 17 so that f becomes 255, and long forms divide a byte by 255. Other lengths return None.

```mermaid
flowchart LR
A[parse_css_color] --> B[hex forms]
A --> C[comma rgb]
A --> D[csscolorparser]
```

## Function syntax and fallback
Lines: 41-58
For rgb and rgba text the code chains Option combinators: strip the rgba prefix or the rgb prefix with or_else, strip the closing parenthesis, then split on commas, trim and parse each part as f32. collect into Result<Vec<f32>, _> stops at the first parse error, and ok turns that into None.

A match on the optional slice, using as_deref, then pattern matches on a slice of three or four numbers. Three channels get alpha 1, four use the given alpha, and the red, green and blue values are divided by 255. Slice patterns like this check the length and bind the elements in one step. Any other shape falls to csscolorparser::parse, which handles the remaining CSS forms and returns a color whose fields are copied into the array.

## Tests and how the crate uses this
Lines: 59-101
One test covers each accepted form, including a hex with alpha, named colors such as rebeccapurple, and transparent. Controls show that a CSS variable like var(--tone) is not parsed, because a theme variable is for the web host to resolve, that nonsense text is None, and that a plus sign is not accepted as a hex digit.

Rendering code elsewhere in the crate and the canvas layers call this to convert authored color strings to the float arrays that drawing code uses. Those callers are defined outside this file.

```mermaid
flowchart LR
A[color text] --> B[parse_css_color]
B --> C[RGBA floats]
B --> D[None]
```
