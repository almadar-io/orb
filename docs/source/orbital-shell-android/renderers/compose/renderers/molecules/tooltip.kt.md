## What this file is for
Lines: 1-28
This file defines TooltipRenderer, a molecule-tier Compose renderer that wraps its children and shows a popup tip when the user presses and holds. It uses low level gesture functions: awaitEachGesture, awaitFirstDown and waitForUpOrCancellation, plus PointerEventPass.

The function has the common signature of props, Modifier and onEvent. It reads the palette from a composition local, keeps a visible flag in remember state, and takes the content prop as the tip, which may be plain text or a JSON node tree.

## Long press detection
Lines: 29-40
The Box uses pointerInput keyed on Unit, so the handler is installed once. Inside, awaitEachGesture loops for every gesture. It waits for the first down event on the Initial pass, which means the tooltip sees touches before children consume them. Then withTimeoutOrNull waits for the long press timeout from viewConfiguration for the finger to lift or the gesture to cancel. If that wait times out and returns null, the finger is still down, so visible becomes true. These calls are suspend functions, Kotlin coroutine code that can wait without blocking a thread.

The wrapped children render with RenderChild.

```mermaid
stateDiagram-v2
Hidden --> Pressed : finger down
Pressed --> Hidden : released early
Pressed --> Visible : long press timeout
Visible --> Hidden : dismiss
```

## The popup
Lines: 41-57
While visible is true, a Popup is drawn using AlmadarAnchoredPosition built from the position prop, default top. onDismissRequest clears the flag. The popup holds a Surface with the primary colour and a medium shape, and a Box limited to a maximum width. If the tip is a JsonPrimitive it shows small text; otherwise AlmadarNode renders the tip as a nested node tree.

The shell calls this renderer by pattern name. It never sends events itself. Helpers such as AlmadarAnchoredPosition, AlmadarNode and verificationWindowRoot are defined elsewhere in the package.
