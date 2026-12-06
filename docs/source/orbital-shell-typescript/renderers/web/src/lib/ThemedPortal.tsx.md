## What this file is for
Lines: 1-16
This file defines ThemedPortal, a React component that is the one way UI leaves the normal tree in the web renderer: modals, menus, tooltips and slots. A portal renders children into a different DOM node, but React context still follows the component tree. The header explains the issue: theme variables come from CSS on ancestor elements, and a portal's DOM node lives elsewhere, so the content is wrapped in the theme scope of the place it was rendered from.

It imports React with some type-only names, createPortal from react-dom, useThemeScope and Box from the renderer core module, and getOrCreatePortalRoot from the portalRoot module, defined elsewhere. ThemedPortalProps has children and an optional container element that defaults to the shared portal root.

## The component
Lines: 18-29
The function reads theme, mode and vars from useThemeScope. The scoped flag is true when a theme or variables exist. It returns the result of createPortal with two arguments: the content and the target DOM node.

If scoped, the content is a Box element carrying a data-theme attribute, a class name of contents plus the mode when present, and the variables as inline style, cast to CSSProperties or undefined. The CSS value contents makes the wrapper generate no box of its own, so layout is unchanged. If not scoped, the children are used as they are. The target is the given container or the shared root, chosen with the nullish coalescing operator.

The return type is ReactPortal, so the component is typed as a function returning a portal, which React accepts as a node.

```mermaid
flowchart LR
A[useThemeScope] --> B[ThemedPortal]
C[getOrCreatePortalRoot] --> B
B --> D[createPortal]
```

## How the crate uses it
Lines: 29-29
Overlay components such as modals and menus call ThemedPortal instead of createPortal, and the slot renderer does too according to the header. Which components do so is defined elsewhere.
