## What this file is for
Lines: 1-20

This file renders a small date range selector on Android: a row of toggle buttons such as 1W, 1M, 3M and 1Y, where one is selected. It is a molecule renderer in the Compose shell, with props as JSON, a Modifier and an onEvent callback. OptIn marks the experimental FlowRow layout.

DateRangeSelectorRenderer defines a list of default options as pairs of a label and a value. The options come from the options prop, read as objects and mapped to label and value pairs, with the defaults used through ifEmpty when the prop is empty. The selected value starts from the selected prop and is held in remembered state keyed on that prop, so the local choice resets when the host sends a new selection.

## Drawing the buttons
Lines: 25-34

A FlowRow carries the accessibility label and token gaps. For each option, destructured from its pair in the forEach lambda, an AlmadarLocalButton is drawn. Its variant is primary when its value equals the selected one and ghost otherwise. A click only sets the local selected value. The renderer does not take an event name and sends nothing to the kernel, which is why it uses the local button helper, defined elsewhere.

```mermaid
flowchart LR
A[options or defaults] --> B[FlowRow]
B --> C[AlmadarLocalButton]
C -->|tap| D[selected state]
```

The pattern registry, defined elsewhere, maps the pattern name to this function. The date range picker in date_range_picker.kt is the richer sibling that sends an event.
