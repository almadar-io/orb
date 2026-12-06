## What this file is for
Lines: 1-17
This file draws the tag input molecule for the iOS shell's SwiftUI renderers: a wrapped set of removable tag badges above a text field where the user types new tags. The tier comment says molecules are styled by tokens only.

TagInputMoleculeView is a View struct. Besides props, onEvent and the theme, it has two State properties: tags, the current list of strings, and draft, the text being typed. State is SwiftUI's local mutable storage. A custom init seeds tags from a private static function, incoming, which reads the value prop through AtomKit.strings. The seed uses the underscore name of the State property to set its initial value.

## The body
Lines: 19-63
body reads the disabled flag, helper text and removeEvent. A VStack holds three parts. First, if the list is not empty, an AtomFlowLayout (a wrapping layout defined elsewhere) contains one BadgeRenderer per tag. Each badge gets child props that include a remove callback name, a local flag when no removeEvent is declared, an accessibility label built by string interpolation, and an action payload from the removal helper. Its onEvent closure ignores the event and calls remove with the index, so removal updates local state first.

Second, an InputRenderer draws the text field. It is given the draft as its value and two internal action names, tag-draft and tag-commit. Its closure digs the typed text out of nested optional dictionaries with chained question marks and a default of empty string, then either commits the tag or stores the draft. Third, helper text appears as a caption when present.

Finally a frame makes the stack fill its width, and onChange watches the incoming value and replaces tags whenever the caller sends a new list, so the view stays in step with its parent.

```mermaid
flowchart LR
A[Typing] --> B[draft]
B -->|tag-commit| C[commit]
C --> D[tags]
D --> E[Badges]
```

## Adding and removing tags
Lines: 65-94
removal builds the payload for a removal: it copies the tag array into a var, removes the index, and returns a dictionary with the tag, the index and the remaining list. Copying works because Swift arrays are value types, so changing the copy never changes tags.

commit trims whitespace and newlines, clears the draft, and uses guard to stop on an empty tag. When the unique prop is true, which is the default, it also skips tags already present. It appends the tag, updates state, and sends the addEvent with the tag and the full list through eventEnvelope, a helper defined elsewhere.

remove checks the index with guard, takes the payload before deleting, deletes the tag, and sends the removeEvent when one is declared.

```mermaid
stateDiagram-v2
[*] --> Idle
Idle --> Drafting : type
Drafting --> Idle : commit
Idle --> Idle : remove
```

## How the rest of the crate uses it
Lines: 97-104
TagInputRenderer is a ViewBuilder function returning AnyView. Type erasure lets a registry defined elsewhere hold all renderers under the same signature of props, optional modifier and onEvent closure.
