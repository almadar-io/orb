## What this file is for
Lines: 1-19
This file draws the swipeable row molecule of the iOS shell's SwiftUI renderers. A row holds child content that the user can drag sideways; dragging far enough fires a left or right action. The tier comment calls it a molecule styled only by tokens.

SwipeableRowMoleculeView is a View struct with props, an onEvent closure and a theme from the environment. It also keeps an offset in State, SwiftUI's local mutable storage that re-renders the view when it changes. Two private helpers read data: itemData pulls the row payload out of props, and list returns the action entries under a key, filtered by AtomKit.actionable so that unusable entries are dropped.

The method fire turns an action into an event. AtomKit.route resolves the action and the row into an event name and payload. A guard statement returns early when the event is empty; otherwise onEvent is called with the name and an envelope built by eventEnvelope. All three helpers live elsewhere.

## The drag gesture
Lines: 21-43
body reads the left and right action lists and a threshold, defaulting to 80 points. The children are drawn by AtomChildren inside a VStack and moved by the offset modifier. A simultaneousGesture attaches a DragGesture next to any other gestures on the view, with a minimum distance taken from a spacing token.

In onChanged, the horizontal translation updates offset only when there is an action for that direction, clamped between minus and plus the threshold with min and max. In onEnded, a travel at or beyond the threshold fires the first left action, and a travel at or below minus the threshold fires the first right action. Then withAnimation springs the offset back to zero using the theme's motion transition. Closures here capture self implicitly because the view is a value type.

```mermaid
stateDiagram-v2
[*] --> Resting
Resting --> Dragging : drag changed
Dragging --> Fired : past threshold
Dragging --> Resting : released early
Fired --> Resting : animate back
```

## Action buttons and entry point
Lines: 44-59
When any action exists, AtomRowActions draws buttons for the left and right actions joined with the plus operator, so the swipe is not the only way to reach them. This is an accessibility choice visible in the code. The stack is marked as an accessibility container.

SwipeableRowRenderer is a ViewBuilder function returning AnyView, which erases the concrete type. Every renderer in the folder shares this signature, so a registry defined elsewhere can call any of them by name.

```mermaid
flowchart LR
A[Renderer function] --> B[SwipeableRowMoleculeView]
B --> C[AtomChildren]
B --> D[AtomRowActions]
```
