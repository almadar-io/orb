## What this file is for
Lines: 1-21
Overlay is the fixed backdrop behind modals and drawers. It depends on the event bus and on usePresence from the Presence atom, which supplies the enter and exit animation. OverlayProps extends A11yProps with isVisible, onClick, className, blur and an action typed EventKey, a declarative event name.

## The component
Lines: 23-59
Overlay is a React.FC with isVisible true by default. usePresence is called with the animation name overlay and returns mounted, a class and an onAnimationEnd handler. Destructuring renames className to animClass to avoid a clash with the prop of the same name.

When mounted is false the component returns null, which is how the exit animation can finish before the node leaves the tree. handleClick emits UI colon action on the bus when action is set, then calls onClick if present, using optional call syntax.

The rendered div is fixed, covers the screen, uses a scrim color, optionally blurs, and merges the animation class. The click handler is attached only when action or onClick exists. It is always aria-hidden, since a backdrop has no meaning for assistive tech. The file also has a default export of the same component.

```mermaid
flowchart LR
A[isVisible] --> B[usePresence]
B -->|mounted| C[fixed div]
C -->|click| D[eventBus emit]
```

Modal and drawer molecules elsewhere in the crate render it behind their panels.
