## What this file is for
Lines: 1-17
This file renders the rich text editor molecule, a textarea with a toolbar that inserts HTML snippets. It belongs to the iOS shell's SwiftUI renderers in the molecules tier.

RichTextEditorMoleculeView is a struct conforming to View. Its State properties are text, seeded from the value prop by a custom init, and pending, an optional Task of Void and Never used for debouncing.

## Tools and debounce
Lines: 19-44
A static array named tools holds named tuples of icon, label and snippet, from heading-1 through image. Static means one shared copy for the type. Each snippet is an HTML fragment such as an empty strong or em element.

The schedule function implements a debounce. It cancels any pending task, then starts a new Task that sleeps for 400 milliseconds, returns if it was cancelled meanwhile, and then sends the changeEvent with the current text. Only the last edit in a burst of typing reaches the runtime.

```mermaid
sequenceDiagram
participant U as User
participant V as Editor
participant R as Runtime
U->>V: type
V->>V: cancel pending task
V->>V: sleep 400 ms
V->>R: changeEvent with value
```

## The body
Lines: 46-89
When readOnly is true, the body shows the text through AtomKit.plainHTML, a helper defined elsewhere that strips HTML for display. Otherwise a VStack holds an optional horizontal toolbar and a TextareaRenderer.

Each toolbar button is a ghost icon button. Its closure appends the snippet to text and calls schedule, so the snippet appears at the end of the text. The textarea shows the current text and its local callback copies new values from the envelope payload and schedules an event. Its onChange action is the real event name or the local marker when none is set. A final onChange handler resets text when the incoming value prop changes.

```mermaid
flowchart LR
A[Toolbar tap] --> C[Append snippet]
B[Textarea edit] --> D[Copy value]
C --> E[schedule]
D --> E
```

## The public renderer
Lines: 91-98
RichTextEditorRenderer is the ViewBuilder entry returning AnyView with props, an unused modifier and an escaping onEvent. The registry defined elsewhere in the shell calls it.
