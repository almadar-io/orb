## What this file is for
Lines: 1-38
Textarea is the multi-line text field atom. It adds an optional label, helper or error text, and a declarative event that fires on Command or Control plus Enter. It imports the event bus, useFieldDraft, Label and Typography.

TextareaProps extends the native textarea attributes with onChange and the A11yProps keys omitted, plus A11yProps. Its fields are className, label, placeholder, rows, value, an action typed EventEmit with a value payload, helperText, error, and onChange, which is either a React handler or an EventEmit name. Doc tags say value is changed by onChange and by action, and that the field is a textbox.

## Draft value and ids
Lines: 40-56
Textarea is a forwardRef over HTMLTextAreaElement. The destructuring takes out onKeyDown, id, required and value along with the custom props. useFieldDraft, defined elsewhere, is called with the value and a flag that is true when onChange is a string. It returns the displayed value and a record function, which holds a draft so typing is not lost while the program owns the value.

useId gives an id, the description id exists only when there is an error or helper text, and describedBy joins the caller value with it.

handleChange branches on the type of onChange. A string means a declarative event: it records the draft and emits UI colon the name with the value. Otherwise it calls the function with optional call syntax.

## Key handling and render
Lines: 58-110
handleKeyDown first forwards the event to any caller onKeyDown. It then returns unless an action exists, the key is Enter and a meta or control key is held. When they are, it prevents the default and emits UI colon action with the current value.

The textarea element gets many token-based classes, with the error styling chosen by a ternary, and then the spread props, then the controlled value, id, and ARIA attributes. The aria-invalid prop prefers the error flag and falls back to the caller value.

When there is no label and no description, the function returns the bare field. Otherwise it wraps the field in a div with a Label above and a Typography caption below, colored error or muted, showing the error ahead of the helper text with nullish coalescing.

```mermaid
flowchart LR
A[onChange string] --> B[record and emit]
C[Cmd or Ctrl Enter] --> D[emit action]
E[useFieldDraft] --> F[textarea value]
```

Form molecules elsewhere in the crate use this atom, and Input handles single-line text.
