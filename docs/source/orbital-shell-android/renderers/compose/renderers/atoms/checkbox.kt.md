## What this file is for
Lines: 1-25
checkbox.kt defines CheckboxRenderer, the Compose function for the checkbox pattern. It draws a themed checkbox with a label and an error line, and reports changes as events. It is in generated.patterns.core under atoms. The extra imports bring in toggleable, Role, background, border and FontWeight. The signature is the shared one with props, modifier and onEvent.

## State and the toggle
Lines: 26-38
The function reads the palette and the incoming checked value from checked or defaultChecked. It keeps local state with var checked by remember(incoming) { mutableStateOf(incoming) }. The by keyword delegates the property to the State object, and passing incoming to remember resets the state whenever the prop changes, so the host stays the source of truth.

label, error, the onChange event name, name and disabled are read next. tagId chooses a verification id: a field id from the name when there is one, an action id from the change event otherwise, and an empty string when neither exists. toggle is a lambda with a Boolean parameter. It writes the new value to the local state and, if an onChange event exists, sends it with eventEnvelope of the props and a payload object holding checked as a JSON boolean.

```mermaid
stateDiagram-v2
[*] --> Unchecked
Unchecked --> Checked : toggle
Checked --> Unchecked : toggle
```

## The row and the box
Lines: 39-67
A Column holds a Row made toggleable with the Role.Checkbox semantic role, which gives accessibility services the right control type, the disabled flag and the toggle callback. The row also carries the tag and the aria label.

The box itself is a square sized by the default icon size, dimmed to the constant ALMADAR_DISABLED_ALPHA when disabled, filled with the primary color when checked and the card color otherwise, with square corners and a border whose color is error, primary or the normal border color in that order. A check icon in the primary foreground color is drawn at three quarters of the size when checked.

If a label exists, it draws it in a medium weight with an asterisk added when required is set, and in the error color if an error exists. An error text line is shown below in the xs size.

```mermaid
flowchart LR
A[Props] --> B[checked state]
B --> C[Box fill]
B --> D[Check icon]
A --> E[Label and error]
```

The registry maps checkbox here, and AtomKit.kt's AlmadarCheckbox wraps it for Kotlin callers.
