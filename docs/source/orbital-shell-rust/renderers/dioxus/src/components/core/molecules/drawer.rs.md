## What this file is for
Lines: 1-20
This file renders the drawer pattern for the Dioxus renderer: a panel that slides in from the left or right edge, with an overlay behind it. DrawerRenderer is a unit struct. The imports bring in the registry and renderer traits, helpers for reading props, child_patterns from orbital_core's recurse module, and Value and ValueMap, the object type of the runtime.

width_class maps a width name to a Tailwind class string. A match on a string slice returns a string with a static lifetime, because every arm is a literal. An unknown name returns an empty string, which the caller reads as a custom CSS width.

## Spec helpers
Lines: 22-53
overlay_spec builds the backdrop as a Value object. It creates a ValueMap, inserts keys with insert and into, and finishes with Value::Object. The class differs for a contained drawer, which stays inside its parent, and for a viewport drawer. The action is added only when closing on overlay click is enabled and a close event exists. Nested if let and if keep the binding explicit: nothing is bound unless a declared event exists.

close_button_spec builds a ghost icon button with an x icon and an aria-label. Both helpers take an Option of a string slice, which lets the caller pass as_deref of an Option of String without copying.

```mermaid
flowchart LR
A[width_class] --> D[render]
B[overlay_spec] --> D
C[close_button_spec] --> D
D --> E[dialog element]
```

## The render method
Lines: 55-150
render returns an empty element when isOpen is false. Otherwise it reads the position, width and contained flag and builds the frame class: absolute when contained, fixed otherwise, with a side border depending on position. merge_class_name adds the className prop. If the width has no preset class, an inline width style is used.

The close event is cloned for the Escape key handler. The overlay and the close button are specs rendered through the registry. Title and footer are read from the props object, and the children come from child_patterns with the view's trait content.

The output is rsx with an overlay and a dialog element. The onkeydown handler is a move closure that, on the Escape key, stops propagation and sends the close event through the sink. Attributes from shared_root_attrs_with_defaults add the dialog role. The header shows a title in an h2 and the close button, the body renders each child with render_child, and the footer uses render_node.

```mermaid
sequenceDiagram
participant U as User
participant D as dialog
participant S as sink
U->>D: press Escape
D->>S: close event
```

## Tests and use
Lines: 152-194
Two unit tests sit in a cfg(test) module. One checks that preset widths and a custom width like 40rem map to different results. The other checks that the overlay and close button carry an action only when an event is declared and enabled, and that the aria-label is the one passed in.

The registry module registers DrawerRenderer under the name drawer. Programs open and close it with the isOpen prop, and the closeEvent prop tells the host which event to send.
