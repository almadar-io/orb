## What this file is for
Lines: 1-25
typography.kt defines TypographyRenderer, the Compose function for the typography pattern, the general text atom. It resolves a variant, a size, a weight, a color, alignment, truncation and number formatting into one Compose Text. It is in generated.patterns.core under atoms. Imports add FontWeight, TextAlign, TextOverflow and the semantics heading helper. The signature is the shared one.

AtomKit.kt calls this renderer through AlmadarText, and almost every other atom's text ends up here or in Material's Text directly.

## Variant and size
Lines: 26-54
The function reads the palette, the variant prop and a level. The variant is the prop if given, else h plus the level when the level is within 1..6 (the in operator checks a range), else body1. A when on the size prop maps names to type scale keys, giving an empty string for none. isHeading is true when the variant is in a list of heading names, using the in operator on a List.

variantKey maps variants to scale keys: h1 to 4xl, h2 to 3xl, h3 and heading to 2xl, and so on down to caption and overline at xs. style is a var TextStyle from almadarType using the explicit size key when there is one and the variant key otherwise. Headings pass through almadarHeadingStyle for the theme's heading voice. large and label get a medium weight, and overline gets bold.

```mermaid
flowchart LR
A[variant] --> B[variantKey]
C[size] --> D[sizeKey]
B --> E[TextStyle]
D --> E
```

## Weight, color, alignment and clamp
Lines: 55-83
Four when expressions follow. weight maps names such as light, medium and bold to FontWeight, and keeps the style's own weight otherwise. color maps secondary, muted, error, success, warning and inherit to palette colors, with the foreground as default. align maps center, right and left to TextAlign, or null for none. maxLines comes from a when without a subject: one line for truncate, two or three for the clamp-2 and clamp-3 overflow values, and Int.MAX_VALUE otherwise.

## Content and drawing
Lines: 84-112
childText reads a plain string child. raw is the content prop or the child text. number is raw converted with toDoubleOrNull. shown is raw unless it is numeric and a format is asked: number, currency or percent, each through a java.text.NumberFormat for the device locale, with percent dividing by one hundred. text is then uppercased for overline and run through almadarHeadingText for headings, which applies the theme's text transform.

semantic is a var Modifier that fills the width when an alignment is set, and adds the heading semantics for headings. If the text is empty, no string child exists and children nodes exist, a Column draws the children through RenderChild. Otherwise a Text is drawn with the style, color, weight, alignment and line limit. The overflow mode is Ellipsis when lines are limited and Clip otherwise.

```mermaid
sequenceDiagram
participant Props
participant Typography
participant Text
Props->>Typography: content variant format
Typography->>Text: style color maxLines
```

The registry maps typography here.
