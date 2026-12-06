## What this file is for
Lines: 1-29
This file renders the alert pattern, the native counterpart of the web Alert molecule. It sits in the core molecules folder of the Dioxus renderer crate. It composes other patterns: the icon, the title, the message and the dismiss button are specs handed back to the registry, while the file itself draws only the frame. It imports BOX_ATOM_BASE, a shared class constant defined elsewhere, and cn, which joins class fragments.

AlertRenderer is a unit struct with a NAME constant and a DioxusPatternRenderer impl.

## Variant, class and icon
Lines: 30-58
The variant prop, defaulting to info, is matched on a string slice to a tuple of three static strings: a border class, an icon color class and a default icon name. A match that returns a tuple lets one decision set three values at once. Error and warning are urgent, so they get the alert role, and the others get status.

The class combines fixed fragments with the variant border and the className prop. The passthrough attributes are collected into a mutable Vec and role is removed with retain, so the role set here cannot be overridden. The icon spec uses the icon prop or the default, with unwrap_or_else delaying the allocation until needed.

```mermaid
flowchart LR
A[variant] --> B[border class]
A --> C[icon color]
A --> D[default icon]
A --> E[role]
```

## Title, message and dismiss
Lines: 59-115
The title is an Option of a spec. get_string, filter and map build it only when the title is not empty. The message branches on whether children exist. If so, they are cloned into a body2 typography spec. Otherwise the message field fills the content, with an empty string when it is null.

The dismiss event name is found with find_map over an array of key names, taking the first non-empty string among dismissEvent, onDismiss and onClose. find_map returns the first Some from a mapping closure. The alert is dismissible when the flag is true or an event name was found. The button spec gets an action only when an event name exists.

## Markup and use
Lines: 116-134
The rsx root div carries the class, the role, a data-pattern attribute and the spread attributes. Inside, a flex row holds the icon box, the body box with title, message and optional actions, and the optional dismiss button. Each spec is drawn with registry.render_spec, and the actions node uses view.render_node.

The registry, defined elsewhere, picks this renderer for alert specs. Other patterns that need a notice can use it by emitting an alert spec.

```mermaid
sequenceDiagram
participant R as AlertRenderer
participant G as Registry
R->>G: render icon spec
R->>G: render title and message specs
R->>G: render dismiss button spec
G-->>R: Elements
```
