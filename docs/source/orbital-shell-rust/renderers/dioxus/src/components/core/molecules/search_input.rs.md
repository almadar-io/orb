## What this file is for
Lines: 1-21
This file renders the search-input pattern, a text box that sends search events after the user stops typing. SearchInputRenderer is a unit struct and SearchInputProps carries props, view and registry. Imports include Rc and RefCell for shared mutable state, and Delay from the crate timer module, which is a sleep that works on every host.

```mermaid
flowchart LR
A[SearchInput] --> B[relay]
B --> C[debounce task]
C --> D[search_events]
D --> E[sink]
```

## Event builders
Lines: 22-63
search_payload builds an object with searchTerm and, if given, entity and query. search_events returns a Vec of name and payload pairs. When a custom event name exists and is not SEARCH, it sends that event with the term and entity. Then, if any of event, entity or query is set, it sends SEARCH with the full context. clear_event returns Some of a CLEAR_SEARCH pair when an event or query is set, and None otherwise. These are plain functions that take Option<&str>, which lets the caller pass borrowed text without copying. They are tested at the bottom.

## State and controlled values
Lines: 64-93
The SearchInput component makes a text signal seeded from the value prop and a generation signal that starts at zero. A controlled value is a value the program sets from outside. To react when it changes, the code uses use_hook to keep an Rc<RefCell<Option<String>>> holding the previous value. RefCell allows changing a value through a shared reference, checked at runtime. If the new prop differs from the stored one, it updates the store and sets the text signal.

Props such as placeholder, isLoading, clearable and debounceMs are read, with debounce at 300 ms by default and max(0.0) guarding a negative number. event, entity and query are read and empty strings dropped.

## The relay and the debounce
Lines: 94-136
relay is an EventSink built with Callback::new, matching on the event name. For __search_input_change it stores the typed text, bumps the generation counter with wrapping_add, and spawns an async task. The task sleeps for the debounce time, then sends events only if the generation is still the one it started with. If the user typed again, the counter has moved, and the older task does nothing. That is the debounce: old timers are not cancelled, they are made harmless. peek reads a signal without subscribing the component.

For __search_input_clear it bumps the generation too, so a pending search is dropped, empties the text and sends the clear event.

```mermaid
stateDiagram-v2
[*] --> Idle
Idle --> Waiting : typed
Waiting --> Waiting : typed again
Waiting --> Idle : timer ends and sends
```

## The rsx and the tests
Lines: 137-262
The input is built as a ValueMap spec of type input, with a search icon, the relay actions for change and clear, and a copy of selected accessibility attributes taken from the props with a for loop over a fixed array of keys. A spinner spec is built too. The input is drawn with a view whose sink is the relay, made by for_source, and the spinner is shown when loading. The impl of DioxusPatternRenderer names the pattern search-input.

The two tests check that the payload keeps the declared context, and that search and clear events keep their declared payloads for several combinations.

## How the crate uses it
Lines: 262-262
The registry maps search-input to this renderer, and the input and spinner renderers it composes are defined in other files.
