## What this file is for
Lines: 1-24
This file renders the animated-counter pattern in its settled state: the header says it shows the value at rest, without the web count-up animation. It sits in the core molecules folder of the Dioxus renderer crate. AnimatedCounterRenderer is a unit struct with a NAME constant.

Parsed is a private struct with an optional number, a prefix string, a suffix string and a count of decimals. It models text such as a dollar sign, a number and a unit split apart.

## Parsing text into a number
Lines: 25-72
parse_text takes a string slice and returns a Parsed. Its first line defines a closure, no_match, that builds a Parsed with no number and the whole text as the suffix. A closure can capture the text variable from the function, so the fallback is written once and called from several places.

The function rejects text with line breaks, using contains with an array of chars as the pattern. It collects the characters into a Vec so it can index them. A loop advances to the first digit or minus sign, and the characters before it become the prefix. It then reads an optional minus, the integer digits, and an optional fractional part, counting the decimals. The collected number text is parsed with parse::<f64> inside a let-else, which returns the fallback on failure. The rest of the text becomes the suffix.

```mermaid
flowchart LR
A[text] --> B[prefix]
A --> C[digits]
A --> D[suffix]
C --> E[f64 and decimals]
```

## Values and formatting
Lines: 73-105
parse_value accepts an Option of a Value. A string goes to parse_text. A number is kept as it is, with the decimal count found by turning it into a string and splitting at the dot with split_once, then map_or giving zero when there is no fraction. Anything else gives an empty parse.

format_number picks a format by matching on an Option of a string slice. Currency, percent and number go through format_display_value, defined elsewhere, and the fallback uses format with a width taken from a variable, written as decimals followed by a dollar sign inside the braces, which sets the number of digits after the point.

## Rendering the counter
Lines: 106-160
The render method parses the value. If there is no number, the text is just the suffix. Otherwise it concatenates the prefix prop, the parsed prefix, the formatted number, the parsed suffix and the suffix prop with one format string.

The children are specs: a large h2 typography spec, and a body2 label spec only when the label is not empty. layout_box_spec and dom_passthrough, defined elsewhere in the renderer module, wrap the children in a centered column and carry through caller attributes. The registry draws the final spec.

```mermaid
sequenceDiagram
participant R as Renderer
participant P as parse value
participant G as Registry
R->>P: value prop
P-->>R: Parsed
R->>G: layout box with typography specs
G-->>R: Element
```

The registry, defined elsewhere, uses this renderer for any spec named animated-counter.
