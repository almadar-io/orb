## What this file is for
Lines: 1-13
This is the smallest renderer in the molecules folder of the SwiftUI renderers on iOS, and the comment on line 4 says a molecule is a grouped container styled by tokens only. It handles the error-boundary pattern, which on the web catches rendering errors in its children. The whole file is one free function, ErrorBoundaryRenderer, marked ViewBuilder. It takes the props as an AnyCodable value, an optional modifier and an escaping onEvent closure, and returns AnyView.

The body wraps AtomChildren, a helper defined elsewhere that draws the nodes found under the children key of the props, inside a Group and then inside AnyView. A Group has no look of its own: it only gathers views. So on iOS the pattern simply shows its children and adds no error catching. Swift has no equivalent of a render-time exception handler for views, and the view tree is built from values, so this file does not try to imitate one. The error states that exist for failed data are drawn by other molecules, such as the error state renderer in the same folder.

```mermaid
flowchart LR
A[props children] --> B[AtomChildren]
B --> C[Group]
C --> D[AnyView]
```

## How the shell uses it
Lines: 13-13
A registry elsewhere in the shell maps the error boundary pattern name to ErrorBoundaryRenderer, which has the signature shared by every renderer in this folder. Because the function ignores the modifier and the event, and only forwards onEvent to its children, a program can use the pattern on iOS in the same place as on other hosts and the children render the same.

```mermaid
sequenceDiagram
participant R as Registry
participant F as ErrorBoundaryRenderer
participant C as AtomChildren
R->>F: props and onEvent
F->>C: children key
C->>R: AnyView
```
