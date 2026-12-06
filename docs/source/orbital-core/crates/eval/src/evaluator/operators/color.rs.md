## What this file is for
Lines: 1-28
This file holds the color operators: luminance, contrast and composite. They are pure functions over CSS colours following the WCAG 2.2 definitions. The colour parser is parse_css_color from orbital_core_base::color, shared with the canvas crate, so the file does not parse colours itself.

read_color takes the operator name and a value, reads the text, and calls parse_css_color. The result is an Option of an array of four f32 values, and ok_or_else turns None into an InvalidArgument error that names the operator and the bad text. Using ok_or_else with a closure delays building the message until it is needed.

relative_luminance defines a closure named linear that clamps a channel to zero to one and applies the sRGB to linear transfer: a division for dark values and a power of 2.4 otherwise, using libm::pow so the maths is the same without std. The result weights red, green and blue by 0.2126, 0.7152 and 0.0722.

## Compositing helpers
Lines: 29-60
read_over reads a top colour and a backdrop, rejects a translucent backdrop, and composites the top over the backdrop if the top has alpha below one. It returns a tuple of two arrays. composite_over mixes each channel as t times alpha plus b times one minus alpha, in sRGB space as browsers do, and uses a small closure named mix. The returned array has alpha fixed to one. Arrays of fixed size, f32 with length four, are Copy types, so passing them by value costs nothing.

```mermaid
flowchart LR
A[read color] --> B[read over]
B --> C[composite over]
B --> D[relative luminance]
```

## The three operators and how they are used
Lines: 61-103
ColorLuminanceOp returns the relative luminance as a number. ColorContrastOp reads both colours through read_over, computes two luminances, orders them with a tuple destructuring if expression, and returns the ratio of the lighter plus 0.05 over the darker plus 0.05. ColorCompositeOp returns the composite as a lowercase hex string; its closure byte clamps, scales and rounds to u8, and the format macro uses the 02x spec for two digit hex padded with zeros. All three implement StrictOperator, the trait for operators with evaluated arguments. The registry, defined elsewhere in the operators module, maps color/luminance, color/contrast and color/composite to these structs.

```mermaid
classDiagram
StrictOperator <|-- ColorLuminanceOp
StrictOperator <|-- ColorContrastOp
StrictOperator <|-- ColorCompositeOp
```
