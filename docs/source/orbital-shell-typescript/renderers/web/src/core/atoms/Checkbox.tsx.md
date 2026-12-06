## What this file is for
Lines: 1-29
This file defines Checkbox, a core atom wrapping a native checkbox input with a label and an error message. It imports the Typography atom for the error text, useEventBus, cn and core types A11yProps and EventEmit.

The doc tags on CheckboxProps list its accessible name, role, tokens, contrast pair and motion. CheckboxProps extends the input HTML attributes, leaving out type, onChange and the A11yProps keys, plus A11yProps. Omitting onChange lets the file declare its own onChange, which is either a normal change handler or an EventEmit of an object with a boolean checked field. A union like this gives a component two ways to report: a direct callback or a declarative event name that a .lolo program can listen to. The other fields are className, checked, defaultChecked, label and error.

```mermaid
flowchart LR
A[CheckboxProps] --> B[Checkbox]
C[useEventBus] --> B
B --> D[Typography error]
```

## The component
Lines: 31-45
Checkbox is built with forwardRef over an HTMLInputElement. React.useId creates a stable id that is used when none is given. When an error exists, an error element id is derived from the input id. The aria-describedby value joins the caller's value and the error id, filtering out falsy items, and is undefined when empty.

handleChange checks whether onChange is a string. A string is an event key, so it emits on the bus under UI: with the new checked value. Otherwise it calls the function, if there is one, using optional call syntax. Narrowing with typeof works because EventEmit is a string type.

```mermaid
stateDiagram-v2
[*] --> Unchecked
Unchecked --> Checked : toggle
Checked --> Unchecked : toggle
```

## Rendering
Lines: 47-90
The component renders a column. A row holds the input and the label. The input is a native checkbox with theme classes, the caller's props spread, then id, required, aria-required, aria-invalid and aria-describedby set after the spread so they win. aria-invalid is true when there is an error, else the caller's value. The label is linked by htmlFor and shows a star when required, hidden from assistive technology since the required state is already conveyed by the attribute.

When an error exists, a caption Typography with the error id and the error colour is shown. The file ends with a displayName.

## How the crate uses it
Lines: 90-90
Forms in the renderer compose this atom. Those are defined elsewhere.
