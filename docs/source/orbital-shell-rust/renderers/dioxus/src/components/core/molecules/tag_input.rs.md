## What this file is for
Lines: 1-23
This file renders the tag-input pattern, a list of tag chips with a text box for adding more. TagInputRenderer is a unit struct, and TagInputProps carries props, view and registry. Three constants name private events: ENTER, DRAFT and REMOVE with a trailing colon, which is a prefix followed by an index. The chips and the input are other patterns, so these names are how they talk back to this component.

```mermaid
flowchart LR
A[TagInput] --> B[relay]
A --> C[chips]
A --> D[input]
B --> E[sink]
```

## Props and state
Lines: 24-42
TagInput reads the current tags with get_string_array, and the flags disabled and unique, which defaults to true. It also reads the variant, placeholder, helper text and the add and remove event names. A signal named draft holds the text in the box. The sink is copied from the view. relay_tags is a clone of the tags, because the relay closure will own it.

## The relay
Lines: 43-102
relay is an EventSink made with Callback::new. It takes the event name and payload and handles three cases with an if else chain. DRAFT stores the typed text. ENTER trims the text, ignores blanks, and if tags must be unique and the tag already exists it just clears the box. Otherwise it makes a copy of the tags with the new one pushed, sends the add event with the tag and the full new list, and clears the draft.

A name that starts with the REMOVE prefix is handled by strip_prefix and parse, chained with and_then, which gives an Option<usize> index. After checking disabled and the bounds, Vec::remove takes the tag out of a copy and the remove event is sent with the tag, index and the remaining list. The component never changes the tag list itself. It reports what the new list would be, so the program owns the data.

```mermaid
sequenceDiagram
participant I as input
participant R as relay
participant S as sink
I->>R: ENTER with value
R->>S: addEvent with tag and list
R->>R: clear draft
```

## Building the spec tree
Lines: 103-155
Each tag becomes a badge spec with a label, variant, size and a remove label, and an onRemove action made by format with the REMOVE prefix and the index, unless the input is disabled. The chips go into an hstack that wraps. The input spec has the draft as its value and the DRAFT and ENTER events as onChange and action. A helper caption is added if given. The root is a vstack with the passthrough attributes added with extend.

## Rendering and use
Lines: 156-174
view.for_source builds a view whose sink is the relay, and the registry renders the root spec with it, so every child event goes to the relay. The function returns that Element directly. The impl of DioxusPatternRenderer names the pattern tag-input and wraps the component. The registry maps the name to this renderer, and the badge, input and vstack renderers are defined in other files.
