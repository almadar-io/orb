## What this file is for
Lines: 1-33
Container is a layout wrapper that limits a page's width and centres it. The header says it is distinct from Box: Box controls padding, margin, background and shadow on any element, while Container constrains and centres page width and belongs at the layout level, not as a general replacement for a div.

The imports are the A11yProps type, React, cn and domPassthrough. ContainerSize is a union from xs up to 2xl and full, and ContainerPadding is a union from none to xl. ContainerProps extends A11yProps and carries a JSDoc tag @layoutOnly, which marks it for tools as a layout-only component. The props are size, a maxWidth alias, padding, center, className, children and an as prop typed React.ElementType, which lets the caller choose the HTML element or component to render.

```mermaid
classDiagram
ContainerProps --|> A11yProps
ContainerProps --> ContainerSize : size and maxWidth
ContainerProps --> ContainerPadding : padding
Container --> ContainerProps
```

## Style tables
Lines: 35-53
sizeStyles is a Record<ContainerSize, string> mapping each size to a Tailwind max-width class, with the pixel value in a comment. paddingStyles does the same for horizontal padding. The comment explains a design choice: a fixed px-6 on a 360 pixel phone takes about 13 percent of the viewport, so each token starts smaller below the sm breakpoint and steps up from there. Using Records over unions means every size and padding option must have a class.

## The component
Lines: 55-89
Container destructures its props. The line as: Component = 'div' renames the as prop to Component, which starts with a capital letter, with a default of div. It resolves the size from maxWidth first, then size, then lg, using the nullish operator.

Instead of JSX, it calls React.createElement with the component, a props object and the children. createElement is what JSX compiles to, and it is used here because the tag is a variable. The props spread domPassthrough(rest), so only valid DOM attributes arrive, and merge a full width class, the size class, the padding class, mx-auto when center is true, and the caller's className. The center default is true.

```mermaid
flowchart LR
A[maxWidth or size] --> B[resolvedSize]
B --> C[sizeStyles]
D[padding] --> E[paddingStyles]
C --> F[createElement]
E --> F
```

## How the rest of the crate uses it
Lines: 86-88
displayName is set and Container is exported by name and as default. Page layouts and landing page molecules use it to hold content at a readable width. The file has no 'use client' marker, which fits since it has no hooks or browser code.
