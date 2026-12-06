## What this file is for
Lines: 1-35
ComponentPatterns holds small wrapper components for atoms that a program can render through the render_ui effect. The header says they bridge the shell's atomic components with the pattern system, and that interactive ones use the event bus in the closed circuit style. Imports bring in the Button, Label and Typography atoms, the Alert, FloatingActionButton and IconButton molecules, and actionTestId from the core package.

ClosedCircuitProps is a private interface with the props every organism wrapper takes: a className, a loading flag, an error and an entity name. The patterns extend it so they accept those framework injected props.

## ButtonPattern
Lines: 37-87
ButtonPatternProps extends ButtonProps with onClick removed, using the Omit utility type, because the pattern redefines onClick as an event key string. It adds the aliases onClick and event, and iconPosition. The comment says the earlier version kept its own emit and listed a narrow set of props, which silently dropped others. Now the wrapper forwards everything to Button.

ButtonPattern destructures the aliases and the icon, and keeps the rest. The first defined of action, onClick and event, picked with the nullish coalescing operator, becomes the action. A Pick of two ButtonProps keys types the icon placement: a right icon goes to iconRight and anything else to icon. The rest of the props are spread to Button.

## IconButtonPattern
Lines: 89-123
IconButtonPattern has a required icon string and an optional aria label. It resolves the action in the same way. It takes the accessible name from the aria label, the aria-label prop or the label, in that order. With a name, it renders IconButton with the name as its label; the destructuring with underscore names removes the two name props from the rest so they are not passed twice. Without a name it renders a plain Button with the icon.

```mermaid
flowchart LR
A[ButtonPattern] --> B[Button]
C[IconButtonPattern] --> B
C --> D[IconButton]
E[LinkPattern] --> F[anchor]
```

## LinkPattern and TextPattern
Lines: 125-224
LinkPattern takes a label, an optional href, an external flag, an action with the aliases, and an action payload typed as EventPayload. The doc tag payloadFor ties the payload to the action for tooling. It uses useEventBus to get emit. When there is an action, the click handler stops native navigation and emits UI plus the action with the payload, or with an object holding the href cast to EventPayload. External links get target and rel attributes. data-testid comes from actionTestId so the verifier can select it the same way as for Button.

TextPattern maps its props onto Typography, with the colour and alignment as an inline style.

## Label, Alert and floating button patterns
Lines: 226-350
LabelPattern passes text, htmlFor and required to the Label atom. AlertPattern renders the Alert molecule. Its onDismiss prop is an event name string, and the handler emits UI plus that name with an empty payload, and only when dismissible is true. FloatButtonPattern wraps FloatingActionButton and emits UI plus the click event name. Each component sets a displayName.

## The registry
Lines: 352-370
COMPONENT_PATTERNS is an object that maps pattern names such as button, icon-button, link, text, label, alert and float-button to their components. The as const assertion makes the keys and values readonly literals. A renderer elsewhere can look a pattern up by name in this object, but this file does not show that lookup.
