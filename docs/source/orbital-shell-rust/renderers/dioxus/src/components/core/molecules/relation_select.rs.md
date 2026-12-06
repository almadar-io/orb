## What this file is for
Lines: 1-33
This file renders the relation-select pattern, a dropdown that lets a user pick one related record from a searchable list. Unlike many renderers, it builds almost everything as pattern specs and renders one root box through the registry, so the dropdown is made of other patterns.

RelationSelectProps carries props, view and registry. Five constants name private events: TOGGLE, CLEAR, SEARCH, ENTER and PICK with a colon at the end. They are internal, so the child buttons and input can talk to this component. Choice is a Clone struct with value, label, an optional description and a disabled flag.

```mermaid
flowchart LR
A[options] --> B[filtered]
B --> C[rows]
D[relay] --> E[open and query]
C --> F[box spec]
```

## Choices and filtering
Lines: 34-69
choices walks the options array with and_then and map to build a Vec<Choice>, ending with unwrap_or_default. filtered returns a copy of all options when the query is blank, using to_vec on a slice. Otherwise it lowercases the query and keeps options whose label contains it, or whose description does, using is_some_and on the Option. cloned turns the iterator of references into owned values.

## Reading props and the relay
Lines: 70-143
The component reads the value, the flags, the error text and the onChange event. Two signals, open and query, hold local state. selected finds the current option with find on the iterator, comparing references.

relay is an EventSink built with Callback::new. It receives the private events from the child patterns. A nested closure emit sends onChange with a value. A second closure pick is mutable and ignores disabled options, emits the value, closes the list and clears the query. An if else chain then handles each name: toggle flips open, clear emits Null, search stores the text, enter picks the only match when exactly one remains, and a name starting with the PICK prefix parses the number after it and picks that row of the filtered list. strip_prefix and parse give Option values that are chained with and_then.

```mermaid
sequenceDiagram
participant B as child button
participant R as relay
participant S as sink
B->>R: pick event with index
R->>R: filtered list
R->>S: onChange with value
```

## Building the spec tree
Lines: 144-352
A trigger button spec shows the label, a loading text, the selected label or the placeholder, with classes for errors and the open state. A clear button is added when allowed. When the list is open, a search box with an input spec is built. The body is chosen by an if else chain: a spinner when loading, a message when nothing matches, or a vstack of rows. Each row is a box spec with role option, and a disabled row gets aria-disabled instead of an action. The row action is the PICK constant joined with the index by format.

The list and the search box are wrapped in an absolute positioned box, and the whole thing is pushed onto the children Vec. Building the tree as data first, then rendering once, keeps the component free of long rsx.

## Rendering through the relay
Lines: 353-395
An error caption is added when one exists. The root fields start with className and children, and dom_passthrough adds extra attributes with extend. view.for_source creates a view whose sink is the relay, so every event from the child patterns reaches the relay. The registry renders the box spec with that view and the component returns the Element. The impl of DioxusPatternRenderer names the pattern relation-select, the registry maps it, and EventSink and for_source are defined in the renderer module.
