## What this file is for
Lines: 1-26
This file holds the native body of the doc-search pattern, which mirrors the web DocSearch molecule. The header comment explains that onSearch is a render callback that programs never supply, so the dropdown of results never opens and the text field with its clear control is the whole surface.

DocSearchRenderer is a unit struct with an associated constant NAME. SearchProps derives Props, Clone and PartialEq, which Dioxus needs to compare props between renders, and holds the props Value, an OwnedDioxusView and a registry clone.

## The Search component
Lines: 28-73
Search is a function component. It keeps the query in a signal made with use_signal(String::new), a Dioxus hook for local state. The relay is an EventSink created with Callback::new and a move closure. It matches the event name with a match on a string slice: __ds:query stores the new value, __ds:clear empties it and every other event is ignored with an empty arm.

The component builds an input spec with search type, a placeholder from the props or the translated default, the current value, an onChange name, a left icon and a clearable flag that is true only when the query is not empty. The registry renders that spec with a local view whose events go to the relay.

The outer div joins BOX_ATOM_BASE with a class name, and spreads shared_root_attrs into the attributes with the double-dot syntax of rsx.

```mermaid
stateDiagram-v2
[*] --> Empty
Empty --> Typed : __ds:query
Typed --> Typed : __ds:query
Typed --> Empty : __ds:clear
```

## The trait implementation and use
Lines: 75-89
DocSearchRenderer implements DioxusPatternRenderer: pattern_name returns doc-search and render wraps Search in rsx with owned copies of props, view and registry. The query lives only in the component, and nothing is sent to the program.

The registry registers this renderer, and it relies on the input pattern and the BOX_ATOM_BASE constant from the renderer module.
