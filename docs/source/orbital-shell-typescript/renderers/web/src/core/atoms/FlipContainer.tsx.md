## What this file is for
Lines: 1-24
FlipContainer is an atom that implements a card-flip mechanic with CSS 3D transforms. The header comment separates it from the FlipCard molecule: this atom owns only perspective, preserve-3d and rotateY, and leaves the faces to its children.

It imports Box, cn, pressableProps and domPassthrough. FlipContainerProps extends A11yProps and has a required boolean flipped, an optional className, children as React.ReactNode, and an optional onClick.

## The two nested boxes
Lines: 26-53
FlipContainer is an arrow function taking the destructured props, with the rest object holding the other attributes. The outer Box sets a perspective of 1000 pixels through an inline style and is made pressable when onClick is given, through pressableProps, defined elsewhere. The inner Box carries transformStyle preserve-3d, which keeps children in 3D space, and a transform that is rotateY of 180 degrees when flipped and zero otherwise. A transition class animates the change. The choice between the two transforms is a ternary expression.

```mermaid
flowchart LR
A[flipped prop] --> B[inner Box transform]
C[onClick] --> D[outer Box]
D --> B
B --> E[face children]
```

Molecules such as FlipCard elsewhere compose this atom and supply the faces. The displayName line names it in tools.
