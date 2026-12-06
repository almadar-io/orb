## What this file is for
Lines: 1-46

SplitPane is a resizable layout with two panes, used for master-detail views, dual-pane editors and code with preview. DockLayout and other layouts in this folder build on it, so it owns all the drag and resize math.

The imports are React hooks (useState, useRef, useCallback), the A11yProps type, the cn helper and domPassthrough. SplitPaneProps uses a direction union of horizontal and vertical, a ratio from zero to one hundred meaning the share of the first pane, a minimum pane size in pixels, a resizable flag and two required React nodes, left and right.

The onRatioChange doc comment states a contract: when the callback is provided the ratio is controlled, meaning the rendered split always follows the prop, like a controlled input; without it the component tracks the ratio itself. The collapsed prop hides the left pane or shrinks the right pane to its content, and the comment says the panes stay the same elements in the same order either way, so what they hold is not remounted.

## State and the drag handler
Lines: 50-120

The component keeps an uncontrolled ratio in useState, initialized from the prop. The ratio actually used is the prop when onRatioChange exists and the stored value otherwise. A ref to the container and a ref called isDragging hold values that must persist without causing re-renders.

handlePointerDown is wrapped in useCallback, so the function keeps its identity until its listed dependencies change. It ignores the event when not resizable, calls preventDefault, sets the dragging flag, and calls setPointerCapture on the handle. Pointer events unify mouse, touch and pen, and capture keeps tracking the drag when the pointer leaves the handle.

It defines two inner functions that close over the props. handlePointerMove reads the container's rectangle with getBoundingClientRect and turns the pointer position into a percentage along the active axis. It clamps with Math.max and Math.min between a minimum ratio, derived from the minSize in pixels, and its mirror, and then calls onRatioChange if present or sets the local state. handlePointerUp clears the flag and removes the three document listeners. Both functions are registered on the document, so the drag keeps working outside the component, and the cleanup in handlePointerUp is what prevents leaked listeners.

## Rendering the panes
Lines: 122-171

The root div is a flex row or column depending on the direction. The left pane is a flex column with scrolling. Its inline style depends on collapsed: display none when left is collapsed, no size when right is collapsed, since the left then takes the remaining space, and otherwise a width or height given as a percent. The code builds the style key with a computed property name, choosing width or height by direction, with flexShrink zero so the pane does not shrink.

The resize handle is always rendered and hidden by style while a side is collapsed or when not resizable. A comment explains this keeps the right pane in the same position in the tree. The handle widens on hover and uses a column or row resize cursor, and touch-none stops the browser from treating the drag as a scroll. The right pane fills the rest, or takes only its content when collapsed to the right. displayName is set and the file also exports the component as default.

```mermaid
sequenceDiagram
participant U as User
participant H as Handle
participant D as Document
U->>H: pointerdown
H->>D: add move and up listeners
U->>D: pointermove
D->>H: onRatioChange
U->>D: pointerup
```

How the crate uses it: DockLayout uses it for its sidebar and bottom panel boundaries, MasterDetailLayout imports it, and the layout index re-exports it.
