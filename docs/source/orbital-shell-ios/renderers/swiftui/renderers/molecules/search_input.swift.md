## What this file is for
Lines: 1-11
This file renders the search input molecule, a search field with a debounced search event, a clear button and a loading spinner. It is part of the iOS shell's SwiftUI renderers in the molecules tier.

SearchInputMoleculeView is a struct conforming to View with props, onEvent, the theme and a State property named pending, an optional DispatchWorkItem used for debouncing.

## The body
Lines: 12-47
The body reads the event, entity and query props and works out whether the input is wired, meaning any of them is set. It chooses a clear event name, CLEAR_SEARCH, when the input is wired.

It renders an InputRenderer of type search with a placeholder, a search icon, clearable only when not loading, and an onChange name that is the given event, SEARCH when wired without an event, or empty. The onEvent closure handles two cases. For CLEAR_SEARCH, it cancels any pending work and sends the clear event at once with an empty search term. For anything else it takes the typed text from the envelope and calls schedule.

A loading spinner is overlaid at the trailing edge when isLoading is true, and the updatesFrequently trait is added for accessibility.

```mermaid
flowchart LR
A[Typing] --> B[schedule]
C[Clear tap] --> D[CLEAR_SEARCH]
B --> E[Debounced emit]
```

## Debounce and emit
Lines: 49-66
The schedule function cancels the pending DispatchWorkItem, creates a new one that calls emit, stores it, and runs it on the main queue after a delay taken from debounceMs, defaulting to 300 milliseconds. The old work item is cancelled, so quick typing triggers only one search.

The emit function sends two events. If a custom event name was given and it is not SEARCH, it sends that event with the search term and entity. Then, if the input is wired at all, it sends SEARCH with the term, entity and query. Sending both lets a screen listen either to a custom event or to the shared SEARCH event.

```mermaid
sequenceDiagram
participant U as User
participant V as SearchInput
participant R as Runtime
U->>V: type term
V->>V: cancel and reschedule
V->>R: custom event
V->>R: SEARCH
```

## The public renderer
Lines: 69-76
SearchInputRenderer is the ViewBuilder entry returning AnyView with props, an unused modifier and an escaping onEvent. The registry defined elsewhere in the shell calls it.
