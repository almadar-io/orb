## What this file is for
Lines: 1-25
This file renders the input pattern: a labelled form field that can be a text box, a number box, a checkbox, a select or a textarea, with optional icons, a clear button, helper text and an error message. It mirrors the web Input component. It uses use_field_draft from the sibling field_draft module so that typing is not overwritten by late values from the program.

A static AtomicU64 called NEXT_INPUT hands out numbers for generated ids. An atomic integer can be changed from any thread without a lock, and Ordering::Relaxed says no ordering with other memory operations is needed, which is enough for a counter. icon_spec builds an icon pattern spec through pattern_spec.

## Field attributes
Lines: 26-83
field_attrs starts from passthrough_attrs and removes id, aria-describedby, aria-invalid and aria-required with retain and the matches macro, because it computes those itself. It adds the id, joins the existing describedby with the description id into one string, and adds aria-invalid, required and readonly attributes when the props ask. A fixed array of pairs maps prop names such as autoComplete and maxLength to HTML attribute names, and the loop converts string and number values into text, skipping others with continue.

## Renderer and component split
Lines: 84-132
InputRenderer is a unit struct. Its render returns an InputField component with cloned props, an owned view and a cloned registry. The component receives owned data because it uses hooks and lives across renders. InputFieldProps derives Props, Clone and PartialEq.

InputField generates an id once with use_hook and an atomic increment, takes the id prop or the generated one, and reads the placeholder, label, helper text and error. The description is the error if there is one, otherwise the helper, and it has an id derived from the field id. The value may be a number or a string, and use_field_draft keeps the typed value and the incoming value apart.

## Classes and views
Lines: 133-185
The input type, disabled flag, autofocus, clearable flag and the icons are read. The cn helper joins class strings, and conditional pieces change the padding for icons and the border for errors. The label, description and left icon are built as rsx fragments in advance, so each input type can reuse them.

```mermaid
flowchart LR
A[props] --> B[use_field_draft]
A --> C[classes and attrs]
B --> D{input type}
C --> D
```

## Checkbox, select and textarea
Lines: 186-266
Each special type returns early. A checkbox emits its action with a checked payload on change. A select reads its options array, renders an option for each entry and a chevron icon, and on change it records the value in the draft and sends the action with a value payload. A textarea reads a row count, at least one, and on input records and sends the value the same way. Each handler first checks the disabled flag.

## The text and number input
Lines: 267-355
The default path creates shared current value cells, a draft handle and two clear button specs, one with an action and one inert. The input element records each typed value in the draft and in the shared cell, and sends the onChange event. On Enter it sends the action, and for number mode it parses the text as an f64, returns without sending when it is empty or not finite, and otherwise sends a Number value, while text mode sends a String. The clear button shows only when the field is clearable and has a value, and otherwise an optional right icon is shown.

The registry, defined elsewhere, holds this renderer under the name input.
