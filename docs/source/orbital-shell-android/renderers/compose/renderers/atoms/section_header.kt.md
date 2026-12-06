## What this file is for
Lines: 1-17
section_header.kt defines SectionHeaderRenderer, the Compose function for the section-header pattern, a heading with an optional subtitle, aligned left, center or right. It is in generated.patterns.core under atoms. Imports add TextAlign and the semantics heading helper. The signature is the shared one.

## Alignment and level
Lines: 18-38
The function reads the palette, the subtitle, the heading level and the alignment. level defaults to 2 and is clamped to the range 1 to 6 with coerceIn, mirroring HTML heading levels. align defaults to center.

Two when expressions convert the same string into two different Compose types: horizontal is an Alignment.Horizontal used by the Column, and textAlign is a TextAlign used by each Text. They are separate because Compose uses one type to place a child in a column and another to align lines inside a text block.

titleKey maps the level to a type scale key by a when on an Int: 1 gives 4xl, 2 gives 3xl, down to base for six.

```mermaid
flowchart LR
A[level] --> B[titleKey]
C[align] --> D[horizontal]
C --> E[textAlign]
```

## The header
Lines: 39-53
A Column fills the width with an accessibility label, the chosen horizontal alignment and an xs gap. The title is drawn through almadarHeadingText and almadarHeadingStyle, both in AtomKit.kt, which apply the theme's heading voice: font family, weight, tracking and text transform such as uppercase. The Text has a semantics block that calls heading(), marking it for screen readers as a heading so users can jump between headings.

When a subtitle exists, a second Text draws it in the base size and the muted color with the same alignment.

```mermaid
sequenceDiagram
participant Props
participant Header
participant Reader as Screen reader
Props->>Header: title and level
Header->>Reader: heading semantics
```

The registry maps section-header here. Note that the level changes only the type size, as no other semantics are attached.
