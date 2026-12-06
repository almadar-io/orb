## What this file is for
Lines: 1-19

This file renders the documentation search box on Android, with a debounced search event. It is a molecule renderer in the Compose shell with props as JSON, a Modifier and an onEvent callback.

DocSearchRenderer keeps the query text in remembered state and reads the search event name from the onSearch prop.

## Debounced search
Lines: 20-27

A LaunchedEffect keyed on the query starts a coroutine each time the query changes. When a search event is named and the query is not blank, it waits 300 milliseconds with delay and then sends the event with the trimmed query. If the query changes again within that time, Compose cancels the running coroutine and starts a new one, so only the last text after a pause is sent. This is how a debounce is written in Compose without a timer object.

## The input
Lines: 28-36

The visible control is an InputRenderer called with props built as JSON: the query as value, a placeholder with a default, a search type with a leading search icon and a clear button, the aria label, and the local action constant with the local flag. The local flag keeps each keystroke inside the renderer. The trailing lambda receives the change callback and reads the new value out of the action payload with safe calls and the elvis operator, then stores it as the query.

```mermaid
sequenceDiagram
User->>InputRenderer: type text
InputRenderer->>DocSearchRenderer: new query
DocSearchRenderer->>DocSearchRenderer: wait 300 ms
DocSearchRenderer->>onEvent: onSearch with query
```

```mermaid
flowchart LR
A[query state] --> B[LaunchedEffect]
B --> C[delay]
C --> D[search event]
```

The pattern registry, defined elsewhere, maps the pattern name to this function.
