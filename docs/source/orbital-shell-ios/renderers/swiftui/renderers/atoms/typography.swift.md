## What this file is for
Lines: 1-10
This file renders the typography pattern, the text atom used for headings, body copy, captions and labels. It is in the atoms tier of the iOS SwiftUI renderers. TypographyAtomView holds props and onEvent and reads the theme. Many other renderers reach it through AtomKit.typo, which builds props and calls TypographyRenderer.

## The body
Lines: 11-44
The body picks a variant: the variant prop, or h plus the level prop when a level above zero is given, or body1. The style function turns it into a spec with a size key, an optional weight, an uppercase flag and a heading flag. The size prop can override the size key, and the weight prop, converted by AtomKit.weight, can override the weight. Overflow and truncate decide a line limit of 1, 2 or 3, or nil for no limit.

If the children contain nested nodes, the view is an HStack of AtomChildren. Otherwise the raw text is the content prop or the joined children, and AtomKit.formatted applies the format prop, such as currency or date. A heading variant uses AtomKit.headingText, which applies the theme's heading font, tracking, case and style, plus the theme's heading shadow. Other variants use a plain Text with the body font and an uppercase transform for overline.

Modifiers set the color through AtomKit.typographyColor, where nil for inherit lets the parent color through, the text alignment from the align prop, a frame that stretches only when an alignment was requested, and the header trait for headings.

```mermaid
flowchart LR
A[variant] --> B[style]
B -->|heading| C[headingText]
B -->|other| D[Text with font]
```

## The style table
Lines: 46-66
The private function childText joins the children that are scalars. The private function style is a switch from variant to a tuple of four values. h1 is 4xl, h2 is 3xl, heading and h3 are 2xl, h4 is xl, h5 and subheading are lg and h6 is base, all as headings. Caption is xs, overline is xs and bold in uppercase, body2 and small are sm, large is lg and medium, label is sm and medium, and anything else is base and regular. The tuple has labeled elements, so the caller reads spec.size and spec.heading by name.

## The renderer
Lines: 69-76
TypographyRenderer wraps the view in AnyView and CorePatternRegistry stores it under typography.

```mermaid
classDiagram
class TypographyAtomView
class style
TypographyAtomView --> style : variant
TypographyAtomView --> AtomKit : headingText
```
