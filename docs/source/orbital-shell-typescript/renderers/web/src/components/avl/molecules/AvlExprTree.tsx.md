## What this file is for
Lines: 1-27

This file defines AvlExprTree, an SVG drawing of an expression as a tree: operators are boxes, literals are faint circles and bindings are dashed circles. It lives in the avl molecules folder of the web renderer and has no dependencies beyond React.

AvlExprTreeNode is the public input shape: a label, a type that is a union of operator, literal and binding, and optional children, which makes the type recursive. AvlExprTreeProps holds the root expression, a className, a color and an animated flag. A module counter avlEtId is used for unique ids. LayoutNode is a private interface for a node with computed x and y, and with children required.

## Layout and color
Lines: 28-50

layoutTree is a recursive function that turns the input tree into a LayoutNode tree. Leaves return at once with their position. For a parent it computes the total width of its children from the horizontal spacing, starts at x minus half of it so the children are centered under the parent, and maps each child to a recursive call one level lower. The horizontal spacing shrinks by fifteen percent per level, since deeper levels need less room. Recursion here is a function that calls itself on smaller pieces, ending at nodes without children.

nodeColor takes a type and a base color and uses a switch on the three type literals. Each case returns the base color, so the function currently makes no difference between types. The switch covers every member of the union, so TypeScript knows every path returns and needs no default.

```mermaid
flowchart LR
A[AvlExprTreeNode] --> B[layoutTree]
B --> C[LayoutNode]
C --> D[renderNode]
D --> E[svg]
```

## Rendering nodes
Lines: 52-119

renderNode returns a React fragment for a node and its whole subtree. The radius depends on the node type and on the label length so that long names fit. The fragment is keyed by label and position. First it draws a faint line for each child, starting below the parent and ending above the child, with operator boxes using seventy percent of the radius since they are flatter. Then it draws the node shape through nested ternary operators: a rounded rectangle for operators, a dashed circle for bindings and a faint solid circle for literals. Then it draws the label centered, bold for operators, with an at sign added in front of a binding when it is missing. Finally the function calls itself on each child and returns those after the fragment's own marks.

## The component
Lines: 121-151

AvlExprTree is a React.FC. The animated prop is declared in the type but not destructured, so it has no effect here. useMemo with no dependencies creates a glow filter id once. The layout is computed on every render, with the root at x 400, y 60 and spacing of 280 by 100. The svg uses a view box of 800 by 400 and defines a blur filter, and the tree is drawn by the call to renderNode with the id. The glowId parameter is passed down but never used inside renderNode. The last line sets displayName.

## How the crate uses it
Lines: 150-150

The file exports the node type, the props and the component. Which other files draw expression trees is defined elsewhere.
