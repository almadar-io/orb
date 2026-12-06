## What this file is for
Lines: 1-35

This file defines AvlClickTarget, a transparent SVG rectangle overlay that makes AVL atoms clickable. The header explains the problem: AVL atoms render g elements, which do not support bounding box click events natively, so this wrapper adds an invisible rect that takes pointer events and an optional hover glow. It sits in the avl organisms folder of the web renderer and imports only React and two hooks.

AvlClickTargetProps lists the box position and size, a required onClick, an optional onHover callback taking a boolean, a cursor string defaulting to pointer, a glow color, an accessible label and children. The doc comments say that children are the atoms drawn underneath.

## State and handlers
Lines: 36-66

The component is a React.FC with defaults for the cursor and the glow color. It holds a hovering flag with useState. Three handlers are made with useCallback, which returns the same function between renders as long as its dependency list is unchanged. The mouse enter and leave handlers set the flag and call onHover with optional call syntax, which does nothing when no callback was given. The key handler runs onClick for Enter or space and calls preventDefault so the space key does not scroll the page.

## Layers of the drawing
Lines: 67-107

The returned group stacks three layers in drawing order. When hovering, a rounded rect slightly larger than the box shows a faint glow. Then the children, the real atoms. Last, the invisible rect sits on top, so it receives the pointer. It has a transparent fill, pointerEvents set to all, which makes even a transparent fill catch events, the cursor style, the handlers, a tab index of zero and role button with an aria label, so it is also reachable by the keyboard and by screen readers. The last line sets displayName.

```mermaid
flowchart LR
A[Hover glow] --> B[Children atoms]
B --> C[Transparent rect]
C -->|click or key| D[onClick]
```

## How the crate uses it
Lines: 106-106

The file exports the props type and the component. The scenes that wrap atoms with it are defined elsewhere.
