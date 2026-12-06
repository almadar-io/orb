## What this file is for
Lines: 1-17
This file renders the rich-text-editor pattern. The header comment is explicit about the limits: it carries the frame, styles, toolbar and editing surface of the web molecule, but not the browser contentEditable engine, with its execCommand, selection tracking, markdown shortcuts and HTML sanitizing. So the toolbar buttons are drawn and the surface is editable, but the buttons do not format text natively.

RichTextEditorRenderer is a unit struct with a NAME constant. BOX_ATOM_BASE, imported from the renderer module, is the base class used for plain boxes.

```mermaid
flowchart LR
A[props] --> B{readOnly}
B -->|yes| C[read view]
B -->|no| D[toolbar and surface]
```

## The stylesheet and the toolbar table
Lines: 18-71
RICH_TEXT_CSS is a raw string literal, written r#"..."#, which means no escaping is needed for quotes or backslashes. It styles headings, lists, quotes, code and links under the almadar-rich-text class.

TOOLBAR_BUTTONS is a constant array of fixed length 14. Each entry is a tuple of an icon name, a translation key and a bool saying whether a divider follows. Because the length is part of the type, adding a button means changing the number. toolbar_button builds a ghost button spec with the icon, an aria label and a title.

## The render method
Lines: 72-136
render reads the className and value. In read only mode it returns early with a div that injects the stored HTML through dangerous_inner_html, together with the stylesheet in a style element. That attribute inserts raw HTML, so the value must come from a source that is trusted or already cleaned. The code does not sanitize it.

In edit mode, the toolbar is shown unless showToolbar is false. The buttons come from mapping the table, translating each label with crate::i18n::t, and collecting a Vec of spec and divider pairs. If the value is blank it is seeded with an empty paragraph, using a move of the String in the else branch.

The rsx draws a hidden file input, the toolbar with role toolbar, drawing each spec through the registry and a divider where the table says so, and the editing div with contenteditable true, role textbox and a data-placeholder attribute. The data-empty attribute lets the CSS show the placeholder text.

```mermaid
sequenceDiagram
participant R as render
participant G as registry
R->>G: render_spec button
G-->>R: Element
R->>R: contenteditable div
```

## How the crate uses it
Lines: 136-136
The registry maps rich-text-editor to this renderer. The button renderer it relies on, and the helper functions, are defined in other files.
