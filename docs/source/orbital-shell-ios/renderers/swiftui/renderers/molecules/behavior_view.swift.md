## What this file is for
Lines: 1-24
This file draws a behavior as a stack of state machine cards on iOS. It sits in the molecules folder of the SwiftUI renderers, and the comment says a molecule is a grouped container styled by tokens only. BehaviorViewMoleculeView is a struct that conforms to View with the props as an AnyCodable value, an onEvent closure and the theme from the environment, all supplied or defined elsewhere.

The computed details property reads a data dictionary from the props, takes the list of traits and a dictionary of trait details keyed by name, and uses compactMap to look up each trait's detail by its name. compactMap drops the ones with no entry. When no detail is found, the body shows an EmptyStateRenderer with a workflow icon and the title No trait data.

```mermaid
flowchart LR
A[data traits] --> C[details]
B[traitDetails] --> C
C --> D[card per trait]
```

## Cards and the renderer
Lines: 25-55
Otherwise a VStack holds one BoxRenderer per detail. Each box has medium padding, a surface background, a border, rounded corners, a small shadow and full width, and its single child is a node of the avl-state-machine pattern whose trait prop is that detail. The molecule never draws the state machine itself: it builds a node and the box renderer, and the registry elsewhere, builds the view through the state machine renderer in the same folder. AtomKit.child makes a child node that carries over context from the props.

BehaviorViewRenderer is a ViewBuilder function that wraps the molecule in AnyView and has the signature shared by every renderer in this folder, so a registry elsewhere can look it up by pattern name.

```mermaid
sequenceDiagram
participant R as BehaviorViewRenderer
participant B as BoxRenderer
participant S as AvlStateMachine
R->>B: card props
B->>S: avl-state-machine node
S->>R: AnyView
```
