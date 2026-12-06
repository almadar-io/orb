## What this file is for
Lines: 1-56

Grid is a layout primitive in the web renderer of the TypeScript shell. It wraps CSS Grid with typed props for columns, gaps, alignment and flow, and supports a different column count at each screen width. It is the grid counterpart of Flex, which wraps flexbox.

The file defines four union types: GridCols, which is the numbers one to twelve or the word none, GridGap, GridAlign and GridJustify. ResponsiveGridCols is an interface with an optional columns value for base, sm, md, lg and xl, and each comment gives the pixel breakpoint. GridProps extends A11yProps with the columns, which may be a plain value or a responsive object, rows, three gap props, alignment, justify, flow, className, style, children and an as prop typed React.ElementType. A union such as GridCols or ResponsiveGridCols lets one prop take either form, and the code must tell them apart at run time.

```mermaid
classDiagram
GridProps --> GridCols : cols
GridProps --> ResponsiveGridCols : cols
GridProps --> GridGap : gap
ResponsiveGridCols --> GridCols : each breakpoint
```

## Class lookup tables
Lines: 57-189

The largest part of the file is a set of Record constants that map each union member to a Tailwind class. There is one table for base columns and one each for the sm, md, lg and xl prefixes, then tables for gap, row gap, column gap, align, justify and flow. A comment explains why the tables spell out every class: Tailwind only generates classes it can read in the source, so a class built by joining a prefix and a number would be missing from the output.

Typing each table as Record of the union to string makes the compiler require an entry for every member. The flow table is a plain object with no annotation, and its keys match the flow prop's union.

## Choosing the column classes
Lines: 190-215

getColsClass takes the union of a column value and a responsive object. A typeof check for number, or an equality check for the string none, narrows to the simple case and returns the base class. Otherwise it treats the value as a responsive object, adds a class from the matching table for each breakpoint that is not undefined, and joins them with spaces. The check for not undefined, instead of a truthy check, keeps any value that is falsy but valid.

## The component
Lines: 216-266

Grid destructures its props with defaults of one column and a medium gap, and renames as to Component with a default of div. When rows is given, the code builds an inline grid template rows value with repeat and minmax, and merges the caller's style after it so the caller can override. A comment explains the use of React.createElement: with JSX and a bare ElementType, the compiler infers the props as never and would need a cast, while createElement's generic signature accepts the props as they are.

The class list is built by cn. The gap logic is a little tangled: a row gap alone applies the row table, a column gap alone suppresses the general gap and applies the column table, and both together add both classes. The align, justify and flow classes apply only when set. The file sets displayName and has a named and a default export.

Layout code in the renderer, and wrappers like SimpleGrid used by FeatureGrid, build on grids like this one. The cn helper and domPassthrough are defined in the renderer core.

```mermaid
flowchart LR
A[cols prop] --> B[getColsClass]
C[gap props] --> D[class list]
B --> D
D --> E[createElement]
```
