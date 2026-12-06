## What this file is for
Lines: 1-33
This file renders the textarea pattern in the Dioxus renderer crate. Besides the usual renderer imports it pulls in use_field_draft from a sibling module, plus Rc and RefCell from the standard library. TextareaRenderer is a unit struct with a NAME constant.

The render method returns an rsx block that mounts a TextareaField component. It passes a clone of the props and view.to_owned(), because the borrowed DioxusView cannot live inside a component's props. OwnedDioxusView, defined elsewhere, is the owned form.

## The component and its props
Lines: 34-60
TextareaFieldProps derives Props, Clone and PartialEq, so Dioxus can compare old and new props and skip needless renders. TextareaField is a function component. It calls as_view on the owned view to borrow it again for the rest of the function.

The class string is a long Tailwind-style list merged with caller classes. Placeholder, label, helper text, error text and rows are all read with defaults, and rows is forced to at least one. The value goes through use_field_draft, a hook defined elsewhere, which keeps what the user typed so a re-render from the runtime does not overwrite it mid-edit.

Rc and RefCell appear next. Rc is a reference-counted pointer for shared ownership in one thread, and RefCell moves borrow checking to run time so the shared value can be changed through a shared pointer. The file clones the Rc for the input handler and the key handler so both closures see the latest text.

```mermaid
flowchart LR
A[TextareaRenderer] --> B[TextareaField]
B --> C[use field draft]
B --> D[shared current text]
```

## Handlers and markup
Lines: 61-92
The oninput closure reads the raw text, records it in the draft, stores it in the shared cell, and, when an onChange name and a sink exist, sends an event with a value field. The onkeydown closure returns early unless the key is Enter with the meta or ctrl modifier. Only then, and only if an action name exists, does it prevent the default newline and send the current text under the action name. This gives a submit on Cmd or Ctrl plus Enter.

The markup wraps a label element around an optional label span and the textarea, with aria-invalid set from whether the error is empty. Below it, an error span with role alert shows when there is an error, and the helper text shows only when there is no error.

```mermaid
sequenceDiagram
participant U as User
participant T as Textarea
participant K as EventSink
U->>T: type text
T->>K: onChange with value
U->>T: Cmd Enter
T->>K: action with value
```

The registry, defined elsewhere, calls this renderer for any spec named textarea.
