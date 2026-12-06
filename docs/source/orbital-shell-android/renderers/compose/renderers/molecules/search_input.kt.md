## What this file is for
Lines: 1-32
This file defines SearchInputRenderer, a search field that sends a search event after the user stops typing for a moment. It is a molecule in the Android shell with the usual signature of props, modifier and onEvent. It imports delay from kotlinx coroutines.

The function reads an event name, an entity, a query name, a debounce time defaulting to 300 milliseconds, a loading flag and an incoming value. term is state keyed on the incoming value, and armed is state that starts false. armed means the user has typed, so the initial value never triggers a search. payload is a lambda that builds the event payload from a text, with the search term, entity and query.

```mermaid
flowchart LR
A[typed text] --> B[term state]
A --> C[armed true]
B --> D[LaunchedEffect]
```

## Debounced search
Lines: 33-39
A LaunchedEffect keyed on term and armed implements the debounce. Each time the term changes, Compose cancels the previous coroutine and starts a new one, which waits for the debounce time and then sends events. A custom event name other than SEARCH is sent first. Then a SEARCH event is sent if any of event, entity or query is set. Cancelling the coroutine on each keystroke means only the last pause longer than the delay produces a search.

## The input
Lines: 40-59
A Box holds AlmadarInput with a search icon, a placeholder, a clear button when clearable and not loading, and an accessibility label. Its onChange lambda arms the search, sends CLEAR_SEARCH immediately when the field is emptied and a search context exists, and stores the new term. While loading, a small spinner is drawn at the end of the box.

```mermaid
sequenceDiagram
participant User
participant Input
participant Effect
participant Runtime
User->>Input: type
Input->>Effect: term changes
Effect->>Effect: wait debounce
Effect->>Runtime: onEvent SEARCH
```

The renderer registry of the shell maps the search input pattern to this function.
