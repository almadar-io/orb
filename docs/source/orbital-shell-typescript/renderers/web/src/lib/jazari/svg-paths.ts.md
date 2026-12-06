## What this file is for
Lines: 1-58
This file generates SVG path strings for the Al-Jazari state machine picture: gear teeth, icons, a star and an arrowhead. The header says it is pure TypeScript with no React or DOM, so it can run on a server. Every function returns a string meant for the d attribute of an SVG path element. Path strings are built from commands such as M for move, L for line, C for cubic curve, A for arc and Z for close.

gearTeethPath takes a center, an inner radius, an outer radius and a tooth count. It divides the circle into equal angle steps and gives each tooth a quarter step on each side. For every tooth it computes four points with cosine and sine: two on the inner circle and two on the outer circle, the outer ones narrower, which makes a trapezoid tooth. It starts the path with a move command for the first tooth, then adds line commands, rounds numbers with toFixed to one decimal to keep the string short, and closes with Z.

## Lock and brain icons
Lines: 59-123
lockIconPath builds three parts from a size: a body rectangle drawn with relative commands h and v, a shackle drawn as an elliptical arc command, and a keyhole drawn with two arc commands that make a circle. A statement with void half silences an unused variable, which is a small leftover. The parts are joined into one string.

brainIconPath draws two hemispheres with two cubic curves that close, plus a dividing curve down the middle. Its comment calls it simplified. Both icons are marked as drawing guards: the lock stands for deterministic guards and the brain for AI guards, which matches the isAI flag in the layout file.

```mermaid
flowchart LR
A[size and center] --> B[lockIconPath]
A --> C[brainIconPath]
B --> D[path string]
C --> D
```

## Pipe, star and arrowhead
Lines: 124-200
pipeIconPath draws a tube rectangle with two flanges, one on each end, for effects. eightPointedStarPath loops over sixteen points, alternating the outer and inner radius by checking whether the index is even, starting at the top by subtracting a quarter turn, and uses move for the first point and line for the rest before closing. The comment ties it to the arabesque border. arrowheadPath returns a small triangle path based on a size, used for transition arm endpoints.

All six functions are re-exported by the jazari index, and the diagram component, defined elsewhere, places them inside SVG elements.
