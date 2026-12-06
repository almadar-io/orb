## What this file is for
Lines: 1-29
This file renders the relation select molecule, a searchable dropdown used to pick a related record. It sits in the iOS shell's SwiftUI renderers under molecules.

RelationSelectMoleculeView is a struct conforming to View with props, onEvent and the theme. It has three State properties: value, the selected value seeded from props by a custom init, open, and query, the search text. The options property reads the options array and selected finds the option whose value equals the current value with first(where:), returning an optional.

The choose function stores the new value, closes the list, clears the query and, when an onChange event exists, sends it with a value payload.

## Filtering and the trigger
Lines: 31-61
The body computes the filtered options by lowercasing the query and keeping options whose label or description contains it, or all of them if the query is empty. Inside a VStack, a ButtonRenderer is the trigger. Its label is the selected option's label or the placeholder, its right icon is a chevron that flips when open, and its action is local, so tapping it just toggles open unless disabled. The atomId modifier gives it a verification id when the field has a name.

When the field is clearable, has a selection and is not disabled, a small ghost x button calls choose with an empty string.

```mermaid
flowchart LR
A[Trigger button] --> B[Open list]
B --> C[Search input]
C --> D[Filtered options]
D --> E[Choose]
```

## The dropdown list
Lines: 62-106
When open is true, a surface panel shows a search InputRenderer, whose local callback stores the typed text in query. If nothing matches, it shows a centered message, defaulting to No options found. Each option is a ghost button, or a primary one for the current value, with an optional description caption. Its closure calls choose with the option value. A field error is drawn below in the error color, and an onChange handler resets value when the prop changes.

```mermaid
stateDiagram-v2
[*] --> Closed
Closed --> Open : tap trigger
Open --> Closed : choose
Open --> Closed : tap trigger
```

## The public renderer
Lines: 108-115
RelationSelectRenderer is the ViewBuilder entry returning AnyView with props, an unused modifier and an escaping onEvent. The shell's registry, defined elsewhere, calls it.
