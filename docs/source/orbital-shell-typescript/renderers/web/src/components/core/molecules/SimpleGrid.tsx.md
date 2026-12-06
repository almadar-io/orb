## What this file is for
Lines: 1-36

This file defines SimpleGrid, a layout component that arranges children in a responsive grid. It either fits as many columns as the width allows or uses a fixed column count that steps down on smaller screens. It sits in the web renderer's molecules folder and is itself built on the Box atom. Other molecules in this folder reuse it, for example for card layouts.

SimpleGridGap is a union of six size names. SimpleGridProps extends A11yProps and has minChildWidth, which may be a number or a string, maxCols and cols, each a union of the numbers one to six, a gap, className, children and an id. The at-layoutOnly doc tag marks it as pure layout for tooling elsewhere.

The last member of the interface is an index signature with a template literal key type: any key that starts with aria- or data- is allowed, with a primitive or undefined value. Template literal types build string types from patterns, so this accepts all ARIA and data attributes without listing them.

```mermaid
classDiagram
SimpleGridProps <|-- A11yProps
SimpleGridProps --> SimpleGridGap : gap
```

## Style tables
Lines: 37-76

gapStyles maps each gap name to a Tailwind class, and gapLengths maps the same names to CSS lengths, which the column cap needs inside a calc expression. Both are Record types over the gap union.

colStyles is an object keyed by one to six. Each string is a ladder of Tailwind classes that climbs through the breakpoints, so a three-column grid shows one column on phones, two on tablets and three on laptops. The long comment explains the container query variants: those with an at-max prefix fire only when the grid sits inside a container whose own width is narrower than the window, as in a preview that simulates mobile, and the exclamation mark makes them win over the matching viewport rule. The ladder is ordered from largest to smallest so the smallest matching tier wins by source order.

## The component
Lines: 77-126

SimpleGrid defaults minChildWidth to 250 and gap to md. It first computes the passthrough attributes once. If cols is set, it returns a Box with the grid class, the column ladder for that count, the gap and the caller's class. Indexing colStyles with a union of one to six is safe because the object has exactly those keys.

Otherwise it uses auto-fit. A number width becomes a pixel string with a template literal. The grid template is then a string. With maxCols, it builds a repeat with auto-fit and a minmax whose lower bound is the larger of the minimum child width, capped at one hundred percent, and a share of the row computed with calc from the number of columns and the gap length. The comment says this caps the column count while still filling the container, which capping the width did not. Without maxCols, it is a plain repeat of auto-fit minmax with one fr as the upper bound.

The returned Box spreads the passthrough attributes twice, once before the style and once after, which is redundant but harmless. The file has a named export and a default export of the same component.

```mermaid
flowchart LR
A[SimpleGrid] --> B[colStyles]
A --> C[templateColumns]
A --> D[gapStyles]
B --> E[Box]
C --> E
D --> E
```
