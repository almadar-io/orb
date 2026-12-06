## What this file is for
Lines: 1-46

This file defines Split, a two-column layout with a chosen width ratio. The header says it suits sidebar and content layouts or side-by-side comparisons. It sits in the web renderer's molecules folder and is built on the Box atom with the cn class joiner.

Two string unions are exported. SplitRatio lists nine ratios from 1:1 to 4:1. SplitGap lists five gap sizes. SplitProps extends A11yProps and has ratio, gap, reverse, stackOnMobile, stackBreakpoint, align, class names for the whole, left and right panels, isLoading and error fields, and children.

The children prop has the type of a tuple of two React nodes. A tuple is a fixed-length array type with a type for each position, so the compiler enforces exactly two children, left and right. The at-layoutOnly doc tag marks it as pure layout for tooling elsewhere.

```mermaid
classDiagram
SplitProps <|-- A11yProps
SplitProps --> SplitRatio : ratio
SplitProps --> SplitGap : gap
```

## Style tables
Lines: 47-85

gapStyles is a Record keyed by the gap union. alignStyles is a plain object keyed by the four alignment words. ratioStyles is a Record from each ratio to a tuple of two Tailwind width classes, such as one third and two thirds, so the pair of widths is tied to the ratio in one entry.

breakpointPrefixes maps the breakpoint names to Tailwind container query prefixes with an at sign, not the usual viewport prefixes. The comment explains why: stacking follows the split's own width, using container queries, whose sizes equal the viewport breakpoints, so the thresholds are unchanged. A split inside a scaled desktop demo or a narrow column lays out by the room it has.

## The component
Lines: 86-145

Split destructures its props, with defaults for a one to one ratio, medium gap, stacking on mobile at the md breakpoint, and stretched alignment. Array destructuring splits children into left and right, and splits the ratio tuple into leftRatio and rightRatio.

The responsive width classes are built with template strings: when stacking, each panel is full width and takes its ratio width at the breakpoint prefix; otherwise it takes the ratio width directly. Tailwind finds these classes because the full class names appear in the tables, and the prefix is added in front.

The row is a flex Box. When stacking, it is a column that turns into a row at the breakpoint; the reverse flag adds the reverse row class at the breakpoint. Passthrough attributes and the class name go to the row only when not stacking.

Container queries match an ancestor, so a stacking split needs its own container. The function returns a wrapper Box with the at-container class around the row when stacking, passing the attributes and class name there, and returns the row alone otherwise. The ternary at the end picks the shape.

```mermaid
flowchart LR
A[SplitProps] --> B[ratioStyles]
A --> C[breakpointPrefixes]
B --> D[row]
C --> D
D --> E[stackOnMobile]
```

The file has a named export and a default export of the same component, and the pages that use it are defined elsewhere.
