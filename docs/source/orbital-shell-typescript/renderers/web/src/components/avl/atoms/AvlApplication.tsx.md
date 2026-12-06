## What this file is for
Lines: 1-10
This file defines AvlApplication, the SVG atom that draws the application boundary in the Almadar Visual Language. It is one of the structural primitives of the AVL atoms folder in the web renderer. The first line is the use client directive, which marks the module as client code for React frameworks that split server and client components.

The imports are React and the type AvlBaseProps from the avl-theme library, brought in with the inline type keyword so it is erased at build time. AvlApplicationProps extends AvlBaseProps, which supplies shared fields such as position, color, opacity and class name, defined elsewhere. An interface extension adds fields to an existing shape. The new fields are an optional width, height and label.

## The component
Lines: 11-21
AvlApplication is a constant typed as React.FC of its props, a function component type. The parameter list destructures the props and gives defaults: position zero, a width of 500, a height of 350, the primary theme color as a CSS variable, and opacity 1. Destructuring with defaults means an omitted prop takes the default value, while an explicit undefined also takes it.

## What it draws
Lines: 22-66
The component returns an SVG group element carrying the class name and opacity. Inside are two rectangles with the same position and size and 12 pixel rounded corners. The first has no fill and a heavy 3 pixel stroke in the chosen color, which is the boundary. The second has a fill in the same color at 2 percent opacity, giving a faint tint.

When a label is given, a text element is placed near the top left corner, 16 to the right and 20 below the origin, in bold, using the inherited font family. The expression label and the text element uses the logical and operator, which renders nothing when the label is empty. Finally the displayName property is set, which names the component in developer tools.

```mermaid
flowchart LR
A[Props] --> B[Group]
B --> C[Border rect]
B --> D[Tint rect]
B --> E[Label text]
```

## How the crate uses it
Lines: 66-66
The atoms index re-exports AvlApplication, and the AVL entry file then exports it publicly. Molecules and organisms compose it inside larger SVG diagrams. It draws pure SVG and keeps no state.
