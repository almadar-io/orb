## What this file is for
Lines: 1-81
Input is the form-field atom of the web renderer. One component renders a text input, a select, a textarea or a checkbox, selected by the inputType prop, and adds a label, helper text, error text, icons and a clear button around it.

The imports include the event types from the core package, Icon with resolveIcon, Button, and three hooks: useTranslate, useEventBus and useFieldDraft. SelectOption is a small exported interface of value and label.

InputProps is the most involved type here. It extends the native input attributes with onChange and the A11yProps keys removed, using Omit and Exclude on keyof. Exclude subtracts members from a union, so role and dir stay native. It also extends A11yProps without role and dir. Fields include value, an action typed EventEmit with a value payload, inputType as a union of thirteen strings, icons, clearable, onClear, options, rows and onChange. The onChange field is a union of a normal React handler and an EventEmit, so callers may pass a function or an event name. Doc tags such as changedBy and payloadTypeWhen are metadata for tools.

## Setup inside the forwardRef
Lines: 83-142
Input is a React.forwardRef over three element types. Destructuring pulls out the custom props and renames type to htmlType and icon to iconProp. The effective type prefers inputType, then type, then text.

useId generates a stable id, used when no id is given. The description id, the describedBy string and the a11yProps object link the field to its helper or error text for assistive technology. isDeclarative is true when onChange is a string, and useFieldDraft, defined elsewhere, returns displayValue and a record function for that case.

resolveIconNode turns an IconInput into a node, handling strings and components. resolvedLeftIcon uses the or operator to choose between the left icon and the icon prop. showClearButton is true when clearable and the displayed value is not empty.

## Classes and event handlers
Lines: 143-225
baseClassName joins many token-based classes with cn, adds an error style, and adds padding for icons or the clear button, so text does not overlap them.

handleChange branches on whether onChange is a string. For a declarative event it builds an EventPayload, checked for checkboxes and value otherwise, records the draft, and emits UI colon the name. Otherwise it calls the function. handleClear does the same for onClear. handleKeyDown only reacts to Enter when action is set. For number inputs it refuses to emit an empty or NaN value, because those are not valid numbers, and emits a coerced number otherwise. The long comment explains the reason.

wrapField is a closure that draws the label, the field, and the helper or error paragraph.

```mermaid
flowchart LR
A[onChange prop] -->|string| B[eventBus emit]
A -->|function| C[direct call]
D[action prop] -->|Enter key| B
```

## The four render paths
Lines: 227-336
The component returns early by type. Select renders a select element with a placeholder option, mapped options and a chevron icon. Textarea renders a textarea with rows. Checkbox renders an input of type checkbox without a full width wrapper. The default path renders an input with left icon, the keydown handler, a ghost Button for clearing and an optional right icon.

Each path casts the ref and the spread props to the specific element type, because one ref type covers three elements. Other molecules in the crate build forms from this atom.
