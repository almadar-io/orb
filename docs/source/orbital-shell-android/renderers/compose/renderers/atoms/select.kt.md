## What this file is for
Lines: 1-25
select.kt defines SelectRenderer, the Compose function for the select pattern, a dropdown that supports single or multiple choice, option groups, a clear button and error text. It is in generated.patterns.core under atoms. An OptIn annotation accepts the experimental Material 3 API for the dropdown box. Imports add clickable, FontWeight, MutableInteractionSource and collectIsFocusedAsState. The signature is the shared one.

## Reading options and selection
Lines: 26-52
The function reads three possible events, onChange, onValueChange and action, along with name, label, placeholder, error, multiple and clearable. options is a list of Triple values built by mapping the options array: a value, a label that falls back to the value, and an enabled flag from the negated disabled prop. groups is a list of pairs, each a group label and its own triples. all concatenates the plain options with every group's options using flatMap, so a lookup by value works across both.

The incoming value is read as a JsonElement. A when with is checks turns an array into a list of strings, a non empty primitive into a one item list and anything else into an empty list. var selected by remember(incoming) holds the list, so a new incoming value resets it. expanded holds the menu state. The interaction source feeds collectIsFocusedAsState for the border color. display joins the labels of the selected values with a comma, using the value itself when no label is found.

```mermaid
flowchart LR
A[options] --> C[all]
B[groups] --> C
C --> D[display text]
E[selected] --> D
```

## Committing and items
Lines: 53-73
commit is a local function. It stores the new list and builds a payload: a JSON array for multiple selection or a primitive for single, with an empty string when nothing is selected. It then sends every non empty event name among the three, so one change can notify several listeners.

Item is a local composable function declared with the Composable annotation inside the renderer, which captures the surrounding state. It draws a DropdownMenuItem. In multiple mode it shows a Checkbox with a null change handler as the leading icon, and in single mode it shows a check icon as the trailing icon for the selected one. Clicking in multiple mode adds or removes the value using the minus and plus operators on lists. Clicking in single mode collapses the menu and commits the one value.

## The dropdown
Lines: 74-116
ExposedDropdownMenuBox toggles expanded on request. Inside, a read only OutlinedTextField shows the display text, with a theme shape, colors, a label, a placeholder, supporting text for errors and a trailing icon. The trailing icon is a clear button when clearable and something is selected, which commits an empty list, and the default dropdown arrow otherwise. menuAnchor ties the field to the menu. The modifier chain adds the interactive shadow, a drawn border colored by error, focus or the normal input color, a minimum height, the tag and the label.

ExposedDropdownMenu is drawn with verificationWindowRoot, because a popup is its own window and its tags only count under its own root. It lists the plain options, then for each group a small bold muted heading followed by that group's items.

```mermaid
stateDiagram-v2
[*] --> Closed
Closed --> Open : tap field
Open --> Closed : pick one in single mode
Open --> Open : toggle in multiple mode
```

The registry maps select here.
