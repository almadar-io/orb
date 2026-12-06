## What this file is for
Lines: 1-61

This file renders a details panel for one record on Android: a list of labelled fields, each shown as text, an image, a switch, a select, a set of chips or an inline editor. Editing is allowed only when the author names a commit event. It is a molecule renderer in the Compose shell. OptIn marks the experimental FlowRow layout.

DocumentDetailsRenderer first normalizes the field list. A when over the JSON type handles three shapes: a plain string becomes an object with a name, an object gets its name from name, field or key, and its header becomes the label when no label exists, and anything else is dropped by returning null inside mapNotNull. The record is the first row of the entity prop, or an empty object.

State is the field being edited, as a nullable string, and a draft text. The commit lambda leaves editing, and sends the commit event only when the new value is not null and differs from the current one. The patch holds the record id and the changed field. Sending only real changes means a click away does not write anything.

Three helper lambdas follow: blank decides if a value is missing, fieldText formats a field, joining array items with commas, and chipLabel finds a label for a relation item from name, title or label, or from a labels map.

```mermaid
flowchart LR
A[fields prop] --> B[normalize]
C[entity rows] --> D[first row]
B --> E[panel]
D --> E
```

## Choosing the editor for each field
Lines: 62-82

If there are fields, an AlmadarPanel shows a title and one block per field. The field type is chosen by a chain of if and else if: a declared kind, an image type, options present meaning a select, a boolean value or format, an array or object meaning read only, and text by default. The order says which signal wins.

## The field editors
Lines: 83-157

Each block has an icon and label row, then one of several bodies. An image shows ImageRenderer or a dash when empty. A boolean is a SwitchRenderer disabled when not editable, whose callback commits the checked value. A select builds options with labels and commits the chosen value. A read only field, or any field when not editable, shows chips: each item is a badge, or a button that sends the relation event with the field name, the item id and its label. An empty value shows a dash and anything else shows the text.

A text field being edited shows an input and a save button that commit the trimmed draft. Otherwise it shows the text as a clickable item with the Button role that starts editing with the draft set to the current value.

```mermaid
stateDiagram-v2
Viewing --> Editing : tap text
Editing --> Viewing : save or submit
```

If there are no fields, only an empty Box is drawn. The pattern registry, defined elsewhere, maps the pattern name to this function.
