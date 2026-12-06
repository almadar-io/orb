## What this file is for
Lines: 1-29
Switch is a toggle atom: a button with role switch and an optional label. It imports React as a namespace, A11yProps, EventEmit and EventPayload from the core package, cn, domPassthrough and the event bus hook. SwitchProps extends A11yProps and adds checked, defaultChecked, an onChange taking a boolean, an action typed EventEmit with a checked payload, actionPayload, disabled, label, id, name and className. The doc tags name label as the accessible name and switch as the role.

## State and the click handler
Lines: 31-69
Switch is a forwardRef over a button. The component supports both controlled and uncontrolled use. State starts from checked when given, otherwise defaultChecked. An effect copies a changed checked prop into state, so a parent can drive it.

handleClick returns early when disabled. It computes the opposite value, updates its own state only when the component is uncontrolled, calls onChange, and when action is set emits UI colon action with the action payload spread first and the new checked value last, so the value cannot be overwritten.

```mermaid
stateDiagram-v2
[*] --> Off
Off --> On : click
On --> Off : click
```

## Markup
Lines: 71-119
The wrapper is an inline-flex div. The button has role switch and aria-checked from state, plus an id from the prop or from useId. The comments explain two design choices. Sizes use fixed rem values instead of spacing tokens, because a theme can redefine those tokens and break the thumb position. The off track uses a color that meets a three to one contrast ratio against the page, which the comment ties to WCAG 1.4.11.

The inner span is the thumb. It moves by a translate class chosen from the state. A label element appears when a label is given, tied to the button with htmlFor. Settings forms elsewhere in the crate use this atom.
