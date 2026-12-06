## What this file is for
Lines: 1-27
This file defines RelationSelectRenderer, a searchable drop down used to pick a related record. It is a molecule in the Android shell with the usual signature of props, modifier and onEvent.

The function reads the options as JSON objects, the field name and the incoming value. The selected value is state keyed on the incoming one: var value by remember(incoming) mutableStateOf(incoming). The search text is a second state. shown is the list of options, which is all of them when the query is blank, or those whose label or description contains the query ignoring case, using filter with a lambda and contains with a named argument. The filtering happens in the renderer on a local string, so typing does not send events.

```mermaid
flowchart LR
A[options] --> C[shown]
B[query] --> C
```

## Loading and search box
Lines: 28-38
A Column holds the parts. If isLoading is true it shows a small spinner with the text Loading. Otherwise it shows a local input field bound to query, with a placeholder, and then either a message when nothing matches, using the emptyMessage prop or a default, or the select itself.

## The select
Lines: 39-55
SelectRenderer, defined elsewhere, is called with a JSON description built from the shown options, each mapped to value, label and disabled. It also carries the current value, placeholder, error, clearable and disabled flags, and an onChange that is the field name or the local action constant when the name is empty. The trailing lambda is the callback: it reads the picked value from the envelope and stores it in state, and only when a name exists does it send the event through onEvent with the payload. A select without a name therefore stays purely visual.

```mermaid
sequenceDiagram
participant User
participant Select
participant Renderer
participant Runtime
User->>Select: pick option
Select->>Renderer: callback with value
Renderer->>Runtime: onEvent name and payload
```

The renderer registry of the shell maps the relation select pattern to this function.
