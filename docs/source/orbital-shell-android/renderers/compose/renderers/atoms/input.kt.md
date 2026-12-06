## What this file is for
Lines: 1-31
input.kt defines InputRenderer, the Compose function for the input pattern, the single line or multi line text field. It wraps Material's OutlinedTextField and adds the theme, labels, icons, a clear button, keyboard options and events. It is in generated.patterns.core under atoms. Specific imports bring in keyboard types, IME actions, password masking and interaction state. The signature is the shared one.

## Props and keyboard
Lines: 32-56
The function reads the palette and the incoming value, and keeps a local var value by remember(incoming) { mutableStateOf(incoming) }. Keying remember on incoming resets the field when the host changes the value. It then reads label, placeholder, helperText, error, disabled, inputType, name, onChange, action, onClear, icons and clearable. multiline is true when inputType is textarea. A when on inputType picks a KeyboardType: email, decimal for number, password, phone for tel, uri for url and text otherwise.

## Submit and styling state
Lines: 57-73
submit is a lambda. It runs only when an action exists. For number inputs it parses the text with toDoubleOrNull and sends the action only when the parse succeeds, with the number in the payload, so a bad number is never sent. For other types it sends the string. Both use eventEnvelope with a payload object holding value.

tagId is a field id from the name or an action id from the change event. A MutableInteractionSource is shared with the field so collectIsFocusedAsState can read the focus. ownBorder is true when the theme's interactive border style is not solid, so the host draws the border itself. edge picks the border color in the order error, focus ring, disabled border and normal input color. basis comes from almadarFieldBasis in AtomKit.kt and says how wide the field wants to be in a flex row.

```mermaid
flowchart LR
A[error] --> D[edge color]
B[focused] --> D
C[disabled] --> D
```

## The text field
Lines: 74-118
A Box declares its width through almadarIntrinsicWidth(0, basis), then an OutlinedTextField is drawn. onValueChange updates the local state and sends the onChange event with the new text. The modifier chain sets the full width, a minimum height from the density table, tag, label and the drawn border. singleLine and minLines come from multiline and the rows prop. Colors come from almadarFieldColors, and the text style from almadarType.

Optional slots are passed as nullable lambdas, written as an if expression that returns a lambda or null: label, placeholder, supporting text that shows the error or helper, a leading icon, and a trailing icon. The trailing slot is a clear button when clearable, not disabled and non empty, otherwise the right icon. The clear click resets the value, sends onChange with an empty string and sends onClear. A PasswordVisualTransformation masks password text, and the keyboard action Done calls submit.

```mermaid
sequenceDiagram
participant User
participant Field as InputRenderer
participant App as onEvent
User->>Field: types text
Field->>App: onChange with value
User->>Field: presses Done
Field->>App: action with value
```

AtomKit.kt calls this renderer through AlmadarInput and AlmadarLocalInput, and the registry maps input here.
