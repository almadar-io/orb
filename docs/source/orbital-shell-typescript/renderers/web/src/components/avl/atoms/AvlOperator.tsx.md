## What this file is for
Lines: 1-12
This file defines AvlOperator, the SVG atom that draws an operator node of an expression in the Almadar Visual Language as a rounded rectangle holding the operator name, colored by the operator's category. It belongs to the expression primitives tier. After the use client directive it imports React, AvlBaseProps and the OPERATOR_CATEGORY_COLORS table from the avl-theme library, and the OperatorCategory type from std.

AvlOperatorProps extends AvlBaseProps with a required name, an optional namespace typed as OperatorCategory, and an optional size.

## Choosing the color
Lines: 13-24
AvlOperator destructures its props with defaults: position zero, the namespace arithmetic, a size of 16 and opacity 1. The color has no default in the parameter list, because the next line decides it with the nullish coalescing operator: an explicit color wins, and otherwise the category color is read from the table using the namespace as the key. The operator ?? only falls back on null or undefined, so an explicit empty string would still win.

## What it draws
Lines: 25-57
The output is a group with a rectangle centered on the point: its width is twice the size and its height 1.4 times the size, with 4 unit rounded corners, a fill at 15 percent opacity and a 1.5 pixel stroke, both in the operator color. A bold text element centered on the same point shows the name, with a font size of 10 for sizes above 14 and 8 otherwise. The displayName line ends the file.

```mermaid
flowchart LR
A[namespace] --> B[Category color]
C[color prop] --> D[Chosen color]
B --> D
D --> E[Rect and name text]
```

## How the crate uses it
Lines: 57-57
The atoms index re-exports it and the AVL entry exports it along with the color tables. The expression tree molecule draws one operator node per call in an expression. The std package defines OperatorCategory.
