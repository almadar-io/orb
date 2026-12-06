## What this file is for
Lines: 1-54

This file defines SwipeableRow, a wrapper around a list item that reveals action buttons when the user swipes sideways. Swiping left reveals the right actions, and swiping right reveals the left actions. It sits in the web renderer's molecules folder, uses the event bus and a hook useRowActions from the hooks folder, and uses a RowActionCondition type from lib.

SwipeAction describes one action: a label, an optional icon, a variant, an event key, an optional payload tagged for tooling, and an optional when condition. The comment says a per-row condition is authored as a function from a row to a boolean in .lolo, and the action is revealed only when it returns true, with no condition meaning always shown. SwipeableRowProps has leftActions, rightActions, threshold, children, itemData typed EntityRow and className. RevealState is a union of closed, left and right.

useSafeEventBus wraps useEventBus in a try and catch and returns a no-op object when there is no provider.

## State and refs
Lines: 55-90

Props are renamed during destructuring, such as leftActions to leftActionDefs, and they default to empty arrays. rowActions comes from useRowActions, and calling it with the definitions and the row returns the actions that pass their conditions. The component does not evaluate those conditions itself, which is defined in the hook.

State holds the reveal state, the horizontal offset and whether a swipe is under way. Refs hold the start coordinates, whether a pointer is being tracked and which axis was locked, because these values change on every pointer event and need not cause a render. actionsWidth equals the threshold.

handleActionClick emits UI: plus the action's event with the action's payload spread, then the row under the key row when it exists, and finally closes the row. Spreading undefined payloads is allowed.

## Pointer handling
Lines: 91-175

handlePointerDown ignores any button except the primary one, records the start position, resets the lock and captures the pointer so later events arrive even if the finger leaves the element. The cast to HTMLElement is used to call setPointerCapture.

handlePointerMove computes the distance moved. Once it exceeds five pixels in either direction, it locks the axis to horizontal or vertical by comparing magnitudes. If the lock is not horizontal, the function returns, so vertical scrolling is left alone. For a horizontal swipe it sets the swiping flag, adjusts the offset from the revealed position if one side is already open, and clamps it between minus the right width and plus the left width, using zero for a side without actions.

handlePointerUp stops tracking. If no swipe happened, a tap on an open row closes it. Otherwise it snaps: past half the threshold with left actions available it opens the left side at full width, past minus half with right actions it opens the right side, and otherwise it closes. The names of the states are a little reversed from the direction, since right means the left actions are shown. handlePointerCancel resets everything.

Each handler is a useCallback with its dependency list.

```mermaid
stateDiagram-v2
[*] --> closed
closed --> right : swipe right past half
closed --> left : swipe left past half
right --> closed : tap or action
left --> closed : tap or action
```

```mermaid
sequenceDiagram
handlePointerDown->>startXRef: record start
handlePointerMove->>lockedAxisRef: horizontal
handlePointerMove->>offsetX: clamped
handlePointerUp->>revealState: snap
```

## Rendering and the crate
Lines: 176-249

renderActions returns null for an empty list, and otherwise an absolutely positioned HStack at the left or right edge, as wide as the threshold. Each action is a Button with the action's variant, which defaults to secondary and is cast to ButtonVariant, an icon, and a click handler. The key combines the event name and the index. The icon is drawn twice in different ways: through the Button's icon prop and again inside as an Icon, with a typeof check choosing between the name and the component form.

The root Box hides overflow, is positioned relatively and sets touch-pan-y, so vertical scrolling stays native. The action panels sit behind, and the content Box on top moves with a translateX of the offset. The CSS transition is turned off while swiping, so the row follows the finger, and is 200 milliseconds otherwise, so it snaps smoothly.

The component is exported by name with a displayName. Lists that wrap their rows in it are defined elsewhere.
