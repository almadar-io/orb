## What this file is for
Lines: 1-15
This file renders the pull to refresh molecule, a scrolling container that can be refreshed by a pull gesture or by a refresh button. It lives in the iOS shell's SwiftUI renderers under molecules.

PullToRefreshMoleculeView is a struct conforming to View with props, onEvent and the theme. The private refresh function reads the refreshEvent name and, when it is not empty, sends it through onEvent with an envelope that carries the refreshPayload value.

## The body
Lines: 16-34
The body wraps its content in AlmadarBoundedScrollView, a scroll container defined elsewhere in the shell. Inside, a VStack holds a right aligned row with a ghost refresh-cw icon button and then the AtomChildren. The button's action is the event name or a local marker when none is set, and its closure calls refresh.

The refreshable modifier, applied to the scroll view, is SwiftUI's native pull gesture. It takes an async closure, and here it simply calls the same refresh function. Offering both a gesture and a button gives people and assistive tools two ways to trigger the same event.

```mermaid
flowchart LR
A[Pull gesture] --> C[refresh]
B[Refresh button] --> C
C --> D[Send refreshEvent]
```

## The public renderer
Lines: 36-43
PullToRefreshRenderer is the ViewBuilder entry returning AnyView with props, an unused modifier and an escaping onEvent. The shell's renderer registry, defined elsewhere, calls it.

```mermaid
sequenceDiagram
participant U as User
participant V as PullToRefresh
participant R as Runtime
U->>V: pull down
V->>R: onEvent refreshEvent
```
