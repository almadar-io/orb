## What this file is for
Lines: 1-29
This file renders the side-panel pattern, a panel that slides in from the left or right edge, with an optional overlay behind it. The doc comment says it mirrors the web SidePanel molecule. SidePanelRenderer is a unit struct with a NAME constant, and the render method starts at line 23.

## Open state and the overlay
Lines: 30-50
If isOpen is false, render returns an empty rsx right away, so a closed panel draws nothing. The title, width, side, close event and a translated close label are read. left is a bool made by comparing the position string with left.

The overlay is an Option<Value>. If showOverlay is true, the code makes a Vec of field pairs for a box spec, adds an action with the close event when one exists, and wraps it with Some. Otherwise it is None. The result type Option<Value> lets later code skip the overlay with a simple if let.

```mermaid
flowchart LR
A[isOpen] --> B[overlay box]
A --> C[aside]
C --> D[header]
C --> E[children]
```

## Header and classes
Lines: 51-86
The close button is a ghost icon button spec that carries the close event as its action. The title is a typography spec made with typography_spec. The header and content classes are built with cn, with the header sticky at the top. The aside class combines fixed positioning, a border on the proper side, the width and left or right placement. The if left choices give the border and the side, so one expression handles both sides. merge_class_name adds a className from the props.

## The tree
Lines: 87-100
The rsx has two siblings: the overlay, if present, and the aside. A fragment like this works because rsx accepts several root nodes. The aside spreads shared_root_attrs, holds the header with the title and the close button, and a scrolling content div that draws each child pattern through view.render_child. The closing of the panel is not handled here: the close event is carried by the button and the overlay as an action, so the program decides what happens.

```mermaid
sequenceDiagram
participant U as User
participant B as close button
participant S as sink
U->>B: click
B->>S: closeEvent
```

## How the crate uses it
Lines: 100-100
The registry maps side-panel to this renderer, and the button, box and typography renderers it composes are defined in other files.
