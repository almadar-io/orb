## What this file is for
Lines: 1-25
radio.kt defines RadioRenderer, the Compose function for the radio pattern, a group of mutually exclusive options. It can also render a single radio when no option list is given. It is in generated.patterns.core under atoms. Imports add selectable, selectableGroup and Role. The signature is the shared renderer one.

## Props and selection state
Lines: 26-45
The function reads the palette, the action, name, label, helperText, error and disabled flags. options is the array of options mapped to strings with jsonPrimitive.content. The incoming value is held in var selected by remember(incoming) { mutableStateOf(incoming) }, which resets whenever the host sends a different value.

tagId prefers a field id from the name, then an action id. pick is a lambda that stores the new value and, when an action exists, sends it with eventEnvelope and a payload with the key value. colors comes from RadioButtonDefaults.colors and turns both selected and unselected colors to the error color when an error exists.

entries is the options list, or, when there are none, a one item list holding the value or the label. That fallback is how the single radio used by AtomKit.kt's AlmadarRadio works: it passes a label and a value equal to the label when selected.

```mermaid
flowchart LR
A[options] --> C[entries]
B[value or label] --> C
C --> D[Rows]
```

## The group
Lines: 46-69
The Column has selectableGroup applied, the Compose semantics marker for a set of radio buttons, plus the tag and label. For each entry, a Row is made selectable with selected set from a comparison, the Role.RadioButton role and a click that calls pick. The RadioButton inside has onClick set to null, which is the recommended way to avoid two handlers: the row handles the click and the button only draws. The text next to it uses the error color on error.

Below the options, an error line is shown if there is one, or else the helper text in the muted color. The if and else if chain is written as statements, not an expression.

```mermaid
sequenceDiagram
participant User
participant Row
participant App as onEvent
User->>Row: tap option
Row->>Row: selected state changes
Row->>App: action with value
```

The registry maps radio here, and AlmadarRadio in AtomKit.kt wraps it.
