## What this file is for
Lines: 1-25
textarea.kt defines TextareaRenderer, the Compose function for the textarea pattern, a multi line text field. It wraps Material's OutlinedTextField and adds a submit shortcut and focus requests from the host. It is in generated.patterns.core under atoms. The imports are specific: interaction state, FocusRequester and the key event types such as Key, KeyEventType and isCtrlPressed. The signature is the shared one.

## State and focus
Lines: 26-49
The function reads the incoming value into var value by remember(incoming), so the field resets when the host changes the value. It reads label, placeholder, helperText, error, name, the onChange event and an action, and builds tagId as a field id from the name or an action id from the change event.

focusToken comes from LocalAlmadarFieldFocusToken, a composition local defined in AtomKit.kt for a host that wants to focus the field. A FocusRequester is created in remember, and a LaunchedEffect keyed on the token calls requestFocus whenever a new non null token arrives. A MutableInteractionSource feeds collectIsFocusedAsState. ownBorder says whether the theme draws its own border. edge picks the border color by error, focus and default.

```mermaid
sequenceDiagram
participant Host
participant Token as Focus token
participant Field as Textarea
Host->>Token: new token
Token->>Field: requestFocus
```

## The text field
Lines: 50-81
An OutlinedTextField is drawn inside a Box with propagateMinConstraints. onValueChange updates the local value and sends the onChange event with eventEnvelope and a payload carrying value. The modifier chain adds the interactive shadow, the drawn border with hostDrawsSolid, the focus requester, tag and label.

onPreviewKeyEvent is the submit shortcut. The lambda computes submitKey as: an action exists, the event type is KeyDown, the key is Enter and either Ctrl or Meta is pressed. When true it sends the action with the current value, and the lambda returns submitKey, which tells Compose whether the event was consumed. Returning false lets ordinary Enter insert a newline as usual.

minLines is the rows prop, default 3. The shape, colors and text style come from the theme. Label, placeholder and supporting text are nullable lambdas, drawn only when there is text, and the supporting text shows the error first and the helper otherwise.

```mermaid
stateDiagram-v2
[*] --> Typing
Typing --> Submitted : Ctrl or Meta Enter
Submitted --> Typing : continue
```

The registry maps textarea here.
