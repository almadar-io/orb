## What this file is for
Lines: 1-42

This file defines Skeleton, the loading placeholder shown while content is on its way. Each variant copies the geometry of the component it stands in for, so swapping the placeholder for the real content does not move the layout. It sits in the web renderer's molecules folder and uses Box, VStack, HStack and the sibling SimpleGrid.

The first import pulls a runtime value, LOADING_STATE_MARKER, and several types from the core package using inline type modifiers in one statement. The line export type with braces re-exports SkeletonVariant, so users of this file can import the type from here. Re-exporting a type with the export type form is erased at compile time.

SkeletonProps extends A11yProps. It has a variant, a spec that, when given, overrides variant, rows, columns and fields, plus rows, columns, fields and className. The doc tags at-role, at-tokens and at-motion are read by tooling elsewhere. pulseClass is the shared shimmer class string.

```mermaid
classDiagram
SkeletonProps <|-- A11yProps
SkeletonProps --> SkeletonVariant : variant
SkeletonProps --> SkeletonSpec : spec
```

## Small pieces
Lines: 43-113

SkeletonLine and SkeletonBlock are tiny components that render a shimmering Box, a line with a fixed height and a block with whatever classes are passed. Everything else is composed of them.

HeaderSkeleton draws a title and subtitle on the left and two button shapes on the right. TableSkeleton takes rows and columns with defaults of five and four and builds a header row and body rows with Array.from and a length object, a standard way to repeat an element N times. A bottom border is drawn on every row except the last. FormSkeleton draws a title, label and input pairs, and action buttons.

## More shapes
Lines: 114-226

CardSkeleton draws an avatar circle, two text lines, body lines and two pill shapes. TextSkeleton draws a number of lines where the last is shorter, chosen by comparing the index with rows minus one. ListSkeleton draws rows with an avatar, two lines and a trailing pill. GridSkeleton places CardSkeleton items inside SimpleGrid, and StatsSkeleton places small tiles in a SimpleGrid. The comments record that the pixel widths come from Tailwind sizes. DetailSkeleton combines a header, three stat blocks, a grid of field pairs capped at three columns, and a text block.

All of them take optional className and default their counts in the parameter list, which uses destructuring defaults on a typed object.

```mermaid
flowchart LR
A[GridSkeleton] --> B[SimpleGrid]
B --> C[CardSkeleton]
D[DetailSkeleton] --> B
D --> E[TextSkeleton]
```

## The Skeleton function and variants
Lines: 227-336

Skeleton is a function declaration, not an arrow function assigned to a const, with the return type React.ReactElement or null. The doc comment shows examples with Suspense fallbacks.

It computes a shape. If spec is given, it calls shapeOfSpec; otherwise it builds a shape from the plain props. A null shape returns null, which draws nothing. The root Box has role status, aria-busy and an aria-label, a data attribute with the variant, and a computed property spread, written as an object with the key in square brackets, that adds LOADING_STATE_MARKER as an attribute. Using a constant from the core package as the key means other code can find loading regions by the same marker.

shapeOfSpec is exported. It returns null for the string none, wraps a plain string in an object with the variant field, and returns an object spec unchanged. The return type SkeletonShape or null models the opt-out explicitly.

renderNode takes a SkeletonNode, a tree type from the core package. The check 'stack' in node narrows the union: a stack renders a VStack of recursively rendered children, otherwise the node holds a shape. SkeletonTree is exported and renders a node as one busy status region, for the predicted skeleton of a server-backed trait that waits for its response.

renderVariant is a switch over the variant union with a case for every member and no default. Because every case returns, TypeScript knows the function returns a value in every path, and adding a new variant to the core union would make the compiler complain here. Finally, displayName is assigned on the function.

```mermaid
flowchart LR
A[Skeleton] --> B[shapeOfSpec]
A --> C[renderVariant]
D[SkeletonTree] --> E[renderNode]
E --> C
```

The rest of the crate uses this through the exported Skeleton, SkeletonTree and shapeOfSpec. Which components choose a skeleton is defined elsewhere.
