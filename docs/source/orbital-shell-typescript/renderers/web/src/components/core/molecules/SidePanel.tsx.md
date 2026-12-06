## What this file is for
Lines: 1-21

This file defines SidePanel, a fixed panel that slides in from the left or right edge to show contextual detail on top of the page layout. The header says it differs from Drawer: Drawer is driven by the UI slot system through render_ui, while SidePanel is rendered directly and has its own close event, for places where the panel is always in the component tree. It sits in the web renderer's molecules folder.

Imports bring in the Aside, Box, Button and Typography atoms, the Presence component and the usePresence hook for enter and exit animation, SurfaceBoundary, the event bus and translation.

## Props
Lines: 22-74

SidePanelProps extends A11yProps. It requires a title, children, isOpen and onClose. It also has an optional width given as a Tailwind class string, a position of left or right, a showOverlay flag, className, and a closeEvent typed EventEmit of an empty record.

The long comment on width explains a Tailwind constraint: the JIT compiler scans source text for complete class names, so a class built by concatenating strings at runtime would be missing from the generated CSS. A caller who passes a custom width should give the whole class string, including a full-width mobile fallback.

## Behavior
Lines: 75-100

The component destructures defaults: width full on phones and w-96 above, right position and an overlay. handleClose emits UI: plus the close event when configured, then calls onClose, so both a direct callback and the event bus path are supported.

usePresence takes the open flag and the animation name drawer and returns mounted, a class name for the animation and an animation-end handler. This keeps the panel in the tree while it plays its exit animation, and unmounts it afterward. drawerSign is one for right and minus one for left, a number that later becomes a CSS variable so the same keyframes slide in the right direction.

An early return gives null when the panel is not mounted. This return comes after the hook calls, which is required, since hooks must always run in the same order.

```mermaid
stateDiagram-v2
[*] --> mounted : isOpen true
mounted --> panelAnim : usePresence
panelAnim --> [*] : onAnimationEnd
```

## Markup and the crate
Lines: 101-153

The result is a fragment with an optional overlay and the Aside. The overlay is wrapped in a Presence component with the overlay animation, so it fades in and out with the panel. It is a fixed blurred layer, hidden on large screens, and a click on it closes the panel.

The Aside is fixed to the viewport, starting below the top bar on small screens and at the top on large ones. Its class list joins the surface classes, a border on the inner side that switches with position, the animation class, the width and the side. The style prop sets the CSS custom property --motion-drawer-sign, cast to React.CSSProperties because the type does not know custom properties.

Inside, a sticky header shows the title and a close Button with an x icon and a screen-reader-only label. The body is a scrolling Box containing the children inside SurfaceBoundary.

The component is exported by name with a displayName. The pages that mount it are defined elsewhere.

```mermaid
flowchart TD
A[SidePanel] --> B[Presence]
A --> C[Aside]
C --> D[handleClose]
C --> E[SurfaceBoundary]
```
