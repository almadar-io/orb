## What this file is for
Lines: 1-52

Lightbox is a React molecule in the web renderer of the TypeScript shell. It shows images full screen over a dark scrim, with a close button, previous and next buttons, a counter and a caption. It can run in a page overlay or contained inside a preview frame.

The imports include the event bus, translation and dialog behavior hooks, and a hook for the visible band, all from the renderer core, plus ThemedPortal and a context named SlotContainedContext from the lib folder. useSafeEventBus is a small wrapper that calls useEventBus inside a try and catch, and on failure returns a stub object with no op emit, on and once. That lets the lightbox work where no event bus provider exists.

LightboxImage has an optional source, alt text and caption. LightboxProps extends A11yProps with the images, a current index, an open flag, a counter flag, a close action name, an onClose callback and an onIndexChange callback. closeAction is typed as a plain string rather than an EventKey.

## State, handlers and keys
Lines: 53-123

The component destructures its props with defaults and normalizes the images, using Array.isArray, so a bad value becomes an empty list. It keeps the current index and a touch start position in state, and reads the contained flag from a context with useContext. Two refs and useVisibleBand support the contained mode.

An effect copies an outside index change into state. handleClose emits UI followed by the close action name when one is set, then calls onClose. goTo clamps the index to the valid range and reports it. goPrev and goNext are small useCallback wrappers.

useDialogBehavior, defined elsewhere, gives dialog behavior such as Escape and focus handling while the lightbox is open and has images. A separate effect listens for the arrow keys on the document. It swaps which key means next according to the reading direction, so ArrowLeft is next in a right to left language, and removes the listener in its cleanup. Another effect locks body scroll while open, and its cleanup restores it. The effect returns a cleanup only in the open branch, so not every code path returns a value.

```mermaid
stateDiagram-v2
Closed --> Open : isOpen and images
Open --> Open : next or previous
Open --> Closed : close or Escape
```

## Touch and the viewer
Lines: 124-231

After the hooks, the component returns null when closed or empty. It then reads the current image and whether there is a previous or next one. The touch handlers record the start x position and on touch end compute the horizontal difference. A swipe beyond fifty pixels goes to the previous or the next image, if one exists, and the start position is cleared.

The viewer is a Box with the dialog role, aria-modal and a label from the caller, the image alt text or a translation. It is either absolutely placed in a contained preview or fixed over the page with a high z index. The dark scrim uses a hard coded color, with a lint comment that explains the exception: a media overlay. A click on the scrim closes the viewer, and the inner areas stop propagation so a click on the image does not close it.

The close button sits at the top end. The previous and next buttons choose their chevron icon by the direction, and use logical placement classes such as start and end instead of left and right, which suits right to left layouts. The caption area shows a counter with a translated message and the caption text, with white text classes marked by lint comments.

## Placement and use
Lines: 232-242

A layer is built: in contained mode a hidden frame marker is added so useVisibleBand can measure, and the viewer follows. A contained lightbox is returned as it is, and a normal one is wrapped in ThemedPortal so it renders at the page root with the theme.

The file sets displayName. Galleries and media pages in the renderer use it. The event bus, dialog hook and portal are defined elsewhere.

```mermaid
flowchart LR
A[Images and index] --> B[Viewer box]
B --> C[Contained layer]
B --> D[ThemedPortal]
```
