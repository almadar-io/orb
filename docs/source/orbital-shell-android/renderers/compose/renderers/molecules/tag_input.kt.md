## What this file is for
Lines: 1-30
This file defines TagInputRenderer, a molecule-tier Compose renderer for an input that collects tags and shows them as removable badges. It is marked with OptIn for ExperimentalLayoutApi because FlowRow is still experimental; an opt-in annotation in Kotlin is a deliberate acknowledgement of an unstable API.

The function reads variant, unique, disabled, addEvent, removeEvent and helperText from props. The incoming tags are strings taken from the value array. Two states are kept: tags, keyed on the incoming list so a new prop value resets it, and draft, the text being typed.

## Committing and removing tags
Lines: 31-59
tagsPayload is a small lambda turning a list of strings into a JsonArray. commit trims the text, checks it is not empty and, when unique is on, not already present, then appends it and updates the state. If an addEvent is declared it calls onEvent with an envelope holding the new tag and the full list. The draft is cleared either way.

The tag list renders inside a FlowRow that wraps to new lines. Each tag is an AlmadarBadge with a remove action. When disabled, the remove event is empty; when no removeEvent is declared it uses the local action so removal stays on the device. The onEvent lambda drops the tag at its index with filterIndexed, stores the result, and sends the remove event with tag, index and the new list.

```mermaid
flowchart LR
A[draft text] --> B[commit]
B --> C[tags state]
B --> D[addEvent]
C --> E[FlowRow badges]
```

## The input and helper text
Lines: 60-72
Below the badges, AlmadarInput draws the text field bound to draft. Its submit event is add-tag and onSubmit calls commit, so pressing the keyboard action adds the tag. A caption shows the helper text when set.

```mermaid
sequenceDiagram
User->>AlmadarInput: type and submit
AlmadarInput->>commit: text
commit->>onEvent: addEvent with tag
```

The shell finds this renderer through the pattern name and calls it with kernel-produced JSON. Helpers AlmadarBadge, AlmadarInput, almadarJson and eventEnvelope are defined elsewhere in the package.
