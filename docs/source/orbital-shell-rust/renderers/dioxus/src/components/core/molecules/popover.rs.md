## What this file is for
Lines: 1-18
This file renders the popover pattern, a floating panel that opens from a trigger area on click or on hover. PopoverRenderer is a unit struct, and PopoverProps carries the props, an owned view and the registry, with the derive of Props, Clone and PartialEq that Dioxus needs.

```mermaid
flowchart LR
A[PopoverRenderer] --> B[Popover component]
B --> C[trigger span]
B --> D[panel div]
```

## State and layout choices
Lines: 19-69
The Popover component reads the position, the trigger mode and showArrow. The open prop is read as an Option<bool> with as_bool. If present, the popover is controlled by the program. Otherwise local state, a signal made with use_signal, holds it. is_open is controlled.unwrap_or_else with a closure, so the signal is read only when needed.

Content text is taken only if it is not a trait reference, found with trait_ref_name. Two match expressions on the position string pick class strings for the panel and the arrow, with the underscore arm as the default. The attributes from shared_root_attrs are filtered to drop role and aria-label, then an aria-label built from the prop or the content text is pushed as a new Attribute.

## The content node
Lines: 70-84
A match on a tuple of Option<String> and Option<&Value> picks what to draw. Plain text becomes a typography spec, a node spec is rendered as it is, and nothing gives an empty rsx. Matching on a tuple makes the three cases explicit and the compiler checks that all combinations are covered.

## Click and hover triggers
Lines: 85-129
With click mode the trigger is a span with role button, tabindex zero and aria-expanded showing the state. The click handler flips the local signal only if the popover is not controlled. The key handler does the same for Enter and the space character, calling prevent_default so the page does not scroll. In hover mode the same toggling happens on mouse enter and leave and on focus in and out. Both modes render the child patterns inside the trigger.

```mermaid
stateDiagram-v2
[*] --> Closed
Closed --> Open : click or hover
Open --> Closed : click, leave or Escape
```

## The panel and how it is used
Lines: 130-163
When open, a div with role dialog appears with the panel classes, a max content width and a key handler that closes on Escape when uncontrolled. The panel attributes are spread with dot dot, and an arrow div is drawn when asked. The impl of DioxusPatternRenderer names the pattern popover and wraps the component. The registry maps the name to this renderer, and the view helpers come from the renderer module defined elsewhere.
