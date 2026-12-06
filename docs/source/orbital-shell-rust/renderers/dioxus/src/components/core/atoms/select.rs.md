## What this file is for
Lines: 1-33
This file renders the select pattern, a dropdown that supports single choice, multiple choice, option groups, search and a clear button. It builds on the select primitives of the dioxus_primitives crate, and keeps typed values from being lost by using use_field_draft from the sibling field_draft module.

OptionRow is a Clone and PartialEq struct for one option: a value, a label, a disabled flag and an optional group name. SearchableSelectProps derives Props and holds the rows, two ReadSignal values for the single and multiple selections, two Callback values for changes, and a handful of display strings. A Callback is Dioxus's clonable wrapper around a closure, and a ReadSignal is a read only view of a signal.

## The searchable component
Lines: 34-111
SearchableSelect keeps a query signal. It lowercases the query, filters the rows whose lowercased label contains it, and clones the survivors with cloned and collect. It builds the list once as an rsx fragment: a SelectList with a search input at the top, and for each visible option an optional group heading, drawn when the group differs from the previous row's group, and a SelectOption. The comparison uses Option as_ref and an index check so the first row also gets a heading.

If multiple is true it returns a SelectMulti, otherwise a Select. Both reset the query when the list closes. The change handlers are move closures that call the callback and then emit the new value through the sink. The type argument String in the turbofish form tells the generic primitive what value type it holds.

```mermaid
flowchart LR
A[options] --> B[filter by query]
B --> C[SelectList]
C --> D{multiple}
D -->|yes| E[SelectMulti]
D -->|no| F[Select]
```

## Building rows and emitting
Lines: 112-169
rows reads the options and groups from the props. A local closure named add takes an items Value and an optional group, and pushes an OptionRow for each item. Each item may be a plain string, used as both value and label, or an object with value, label and disabled fields, and anything else is skipped with continue. The closure mutably borrows the rows vector, so it is declared mut. The function first adds the top level options with no group, then each group's options with the group label.

emit sends one event per configured event name, with a payload that holds the value. The names are collected from three props: onChange, onValueChange and action.

## The renderer and its component
Lines: 170-232
SelectRenderer is a unit struct with an associated NAME. Its render returns a SelectField component with owned props, an owned view and a registry clone, because the component uses hooks. SelectField builds a chevron icon spec and renders it through the registry, computes the rows, and creates two drafts: one for a single value and one for a list of values. The drafts keep what the user selected apart from what comes in from the program.

The placeholder, label, id, error, disabled, clearable, searchable and multiple props are read. The shared root attributes are filtered to remove the id, because the id belongs on the trigger.

## The three variants
Lines: 233-370
When searchable is true, the component returns a wrapper with a label, the SearchableSelect with callbacks that record into the drafts, an optional clear button and an optional error text. Each draft is cloned for each closure that needs to mutate it. The clear button records an empty value and emits an empty array or an empty string.

The multiple variant builds a SelectMulti directly with a trigger, the chevron and a list with group headings. The final variant is the single select, built the same way with a Select. Each variant ends with a clear button when clearable and non empty, and an error span with role alert.

The registry, defined elsewhere, registers this renderer under the name select.
