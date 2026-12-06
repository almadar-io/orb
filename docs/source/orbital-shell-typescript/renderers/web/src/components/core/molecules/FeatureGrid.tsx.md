## What this file is for
Lines: 1-26

FeatureGrid is a small React molecule in the web renderer of the TypeScript shell. It lays out several FeatureCard components in a responsive grid. The header says it composes SimpleGrid and FeatureCard.

The imports bring in A11yProps from the core package, cn and domPassthrough from the renderer core, SimpleGrid from a sibling file, and FeatureCard together with its props type. The type is imported inline with the type modifier in the braces, so it vanishes at compile time. FeatureGridProps extends A11yProps and has items, an array of FeatureCardProps, a column count that is a union of 2, 3, 4 and 6, a gap, and a className. The numeric literal union limits the columns to supported widths.

```mermaid
classDiagram
FeatureGridProps --> FeatureCardProps : items
FeatureGridProps --> SimpleGrid : renders
SimpleGrid --> FeatureCard : children
```

## The component
Lines: 27-49

FeatureGrid destructures its props with defaults of three columns and a medium gap. It returns a SimpleGrid with the column count passed as cols, the gap, and the class name run through cn. The leftover props pass through domPassthrough.

The children come from a map over the items. Array.isArray guards against a caller passing something that is not an array, in which case an empty array is used, so the grid renders nothing instead of throwing. Each item becomes a FeatureCard with the item spread as props. The key joins the title and the index, which stays unique even if two cards share a title.

```mermaid
flowchart LR
A[Items list] --> B[Array check]
B --> C[Map to cards]
C --> D[SimpleGrid]
```

Pages that show a list of product features use this grid. How a program supplies the items is defined elsewhere in the renderer.
