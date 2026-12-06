## What this file is for
Lines: 1-27
This file defines RichTextEditorRenderer, a markdown editor with a toolbar of insert buttons and a text area, or a read only markdown view. It is a molecule in the Android shell with the usual signature of props, modifier and onEvent. The OptIn annotation covers FlowRow.

The function reads the change event and the incoming value. The text is state keyed on the incoming value: var value by remember(incoming) mutableStateOf(incoming). commit is a lambda that stores the new text and, if a change event name exists, sends it through onEvent with the text in an envelope. Local state updates the screen at once, and the event tells the program.

```mermaid
flowchart LR
A[incoming value] --> B[value state]
B --> C[commit]
C --> D[onEvent]
```

## Toolbar definition
Lines: 28-32
tools is a list of Triple values, a Kotlin class that holds three items: an icon name, an accessible label and the markdown snippet to append. They cover bold, italic, code, two headings, bullet and numbered lists, a quote and a divider. Keeping the tools as data means the toolbar loop needs no per-tool code.

## Read only or editable
Lines: 33-54
A Column shows one of two views. With readOnly it draws MarkdownContentRenderer, defined elsewhere, on the current value. Otherwise, when the toolbar is on, a FlowRow draws one local button per tool, destructuring each Triple in the forEach lambda. Pressing a button calls commit with the value plus the snippet, so formatting appends text at the end. A divider follows. Then InputRenderer draws a textarea whose onChange is the change event or the local action constant when none exists. Its trailing lambda reads the typed value from the envelope's actionPayload and calls commit.

```mermaid
stateDiagram-v2
[*] --> Editing
Editing --> Editing : type or tool
[*] --> ReadOnly
```

The renderer registry of the shell maps the rich text editor pattern to this function.
