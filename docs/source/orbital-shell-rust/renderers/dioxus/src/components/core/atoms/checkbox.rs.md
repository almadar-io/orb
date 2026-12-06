## What this file is for
Lines: 1-12
This file renders the checkbox pattern, a labelled checkbox with an optional error message and accessibility attributes. CheckboxRenderer is a unit struct. Its inherent impl has the NAME constant and a pub(crate) method render_with_change, which takes an optional Callback of bool. Other renderers, defined elsewhere, can reuse the checkbox this way and receive the new value directly as well as through events.

## Reading the props
Lines: 13-55
The input class is merged from a base set of Tailwind classes and the className prop. The label and error are filtered to drop empty strings. A checkbox may be controlled or not: get_bool returns an Option, and unwrap_or_else falls back to defaultChecked. The error id is derived from the field id with Option map and format.

described_by builds a space separated list of ids by placing two Options in an array, calling into_iter and flatten, which drops the None entries, then collecting into a Vec and joining. then_some turns a non empty string into Some. The passthrough attributes are filtered to remove aria-required, aria-invalid and aria-describedby, because this renderer sets those itself. The matches macro tests the attribute name against three alternatives. The invalid value is true when an error exists, otherwise any aria-invalid prop.

## Emitting a change
Lines: 56-69
emit_change is a move closure over the optional callback, the sink and the action name from the onChange prop. When called with the new state, it calls the callback if there is one, and sends the action to the sink with a payload object that holds checked. The closure is cloned into emit_label_change, so the label's click handler can use it too. Closures that capture only Copy or Clone data can be cloned.

## Building the element
Lines: 70-105
The rsx output is a column div with a row holding an input of type checkbox with all the attributes, and an optional label whose for attribute points to the field id. When there is no id, a click on the label toggles the checkbox through emit_label_change, so the label still works. A required marker, a star, is hidden from assistive technology. If an error exists, a span with the error id shows the message.

```mermaid
sequenceDiagram
participant User
participant Input
participant Closure
participant Sink
User->>Input: change
Input->>Closure: checked
Closure->>Sink: action and payload
```

## The renderer trait
Lines: 106-122
The DioxusPatternRenderer implementation returns NAME as the pattern name and calls render_with_change with None for the callback. Other crate code, defined elsewhere, uses the registry to find this renderer by the name checkbox, and form renderers call render_with_change directly.
