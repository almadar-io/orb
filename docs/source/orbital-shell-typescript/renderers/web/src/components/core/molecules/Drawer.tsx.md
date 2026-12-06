## What this file is for
Lines: 1-43

Drawer is a React molecule in the web renderer of the TypeScript shell. It is a slide-in panel for secondary content, used by the UI slot system when a render_ui effect targets the drawer slot. The header comment lists its features: left or right placement, configurable width, overlay backdrop, click outside to dismiss, slide animation, and Escape to close.

The imports pull the primitives and several behavior hooks from the renderer core: usePresence for enter and exit animation, useVisibleBand for contained previews, and useDialogBehavior for focus and Escape handling. ThemedPortal comes from a local lib folder and carries the theme into a portal. actionTestId comes from the core package.

## Types and size presets
Lines: 44-102

DrawerPosition and DrawerSize are string literal unions. DrawerProps extends A11yProps and documents every knob in doc comments: isOpen, onExited, contained, onClose, title as any React node, children, footer, headerActions, position, width, close button settings, closeEvent, modal and fill. Using React.ReactNode for the title lets a caller pass a logo plus a name, not only text.

sizeWidths is a Record from DrawerSize to Tailwind class strings. Record of a union as key forces an entry for every size, so adding a size without a width fails to compile. Each preset is full width on phones and fixed at the sm breakpoint and up.

## State, hooks and effects
Lines: 103-160

The component destructures props with defaults, such as isOpen true, position right and modal true. It creates two refs with useRef, one for the drawer element and one for a frame, and a stable id from useId for the title.

emitClose emits UI followed by the closeEvent when one is given, then calls onClose. useDialogBehavior receives the open flag, the container ref, the Escape handler and the modal flag, and handles Escape and focus. usePresence returns mounted, an animation class and an onAnimationEnd callback, so the drawer stays in the tree until its exit animation finishes.

A useEffect locks body scroll while the drawer is open, but only when it is modal and not contained. The effect returns a cleanup function that restores the style, which React runs on dependency change or unmount. useVisibleBand measures the visible band for contained previews. After the hooks, if not mounted the component returns null.

```mermaid
stateDiagram-v2
Closed --> Mounted : isOpen true
Mounted --> Exiting : isOpen false
Exiting --> Closed : animation end
```

## Computing width and slide direction
Lines: 161-185

handleOverlayClick closes only when closing on overlay click is allowed and the click target is the overlay itself, which avoids closing when a click bubbles up from inside. The width is looked up with the in operator on sizeWidths. A known preset becomes a class, and any other string becomes an inline width style. The cast to DrawerSize narrows the string after the in check, since TypeScript does not narrow through in on a Record.

The position decides a border side and a slide sign. The comment explains why the slide transform is set inline: CSS variables declared on the root do not re-substitute per element for the keyframes, so the literal transform is placed on this element.

## The rendered layer
Lines: 186-270

The layer is a fragment holding an optional frame marker, an Overlay when modal, and the drawer Box. The Box has the dialog role, aria-modal, and an aria-labelledby that points to the title id only when a title exists and the caller gave none. The style object merges the width style, the contained band, and the motion variables, then is cast to React.CSSProperties because custom properties are not in that type.

The header holds the title as an h2 and the actions beside the close button. The close button carries a data-event of CLOSE and a test id from actionTestId. The content area switches classes on the fill flag and wraps children in SurfaceBoundary. The optional footer is pinned below.

At the end, a contained drawer returns the layer directly, and a normal one returns it inside ThemedPortal. The drawer is used by the slot wrapper elsewhere in the renderer, which injects onClose and isOpen. Related overlay components, such as modals and side panels, share the same behavior hooks.
