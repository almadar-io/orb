## What this file is for
Lines: 1-12

This file handles a click on a control painted by a guest session, gap G-CROSS-400. An opener paints a guest's UI inside a guest-view node carrying guest, deliver, paints and children. A click names its painter as Painter.EVENT, and the opener's trait delivers it to the guest as the view's deliver event, where the guest's own kernel runs it as any click.

The file starts with a cfg attribute that imports the std prelude when the std feature is off, a conditional compilation idea, then imports RuntimeKernel and RUNTIME_SINGLETON from the parent and Value and ValueMap from orbital_core_base. GUEST_VIEW is a string constant for the node type.

## Finding the view
Lines: 14-36

guest_view_painting is a recursive free function over a Value that returns Option of a pair of Strings. For an object node it checks the type is guest-view, using matches with a guard. A local closure named text reads a key and returns Some only for a non-empty string. It sees whether any paint in paints names the painter, and returns guest and deliver only when all three conditions hold, matched together as a tuple. Otherwise it recurses into child values, and into array items, with find_map, which stops at the first Some. Recursion over an enum is how Rust walks a tree of Values.

```mermaid
flowchart LR
A[Object node] --> B[guest-view check]
A --> C[child values]
D[Array] --> E[items]
```

## Turning a click into a delivery
Lines: 38-66

guest_control_delivery is a method visible to the parent module. It takes the trait name, an optional entity id, the event and the payload. split_once on the dot splits the event into painter and control, and the question mark returns None when there is no dot, so an event naming no painter is the trait's own. It asks the renders table, behind a read lock, whether the trait shows a guest view, fetches what is shown for the entity id or the runtime singleton, and searches it with find_map.

It then builds a ValueMap with guest, address, event and payload and returns the deliver event name with that object.

```mermaid
sequenceDiagram
participant U as User
participant K as Kernel
participant R as Renders
U->>K: Painter.EVENT click
K->>R: shown for trait
R->>K: guest view content
K->>U: deliver event and payload
```

## How the crate uses it
Lines: 66-66

The kernel's dispatch path calls this method before running an event; the call site is defined elsewhere.
