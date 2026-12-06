## What this file is for
Lines: 1-35
This file draws a documentation search box on iOS that sends its query to the kernel after the user stops typing. It sits in the molecules folder of the SwiftUI renderers, and the comment says a molecule is a grouped container styled by tokens only. DocSearchMoleculeView is a struct that conforms to View with the props as an AnyCodable value, an onEvent closure and a State string named query. It does not read the theme.

The body is an InputRenderer, a renderer defined elsewhere, with a search input type, a placeholder that defaults to Search documentation, a search icon, a clearable flag that is true when the query is not empty, and a local change event. The onEvent closure it passes reads the typed text out of the event envelope and stores it in query. The renderer stays a plain text field, and the debouncing lives in this view.

The task modifier with an id runs an async closure whenever the id value changes and cancels the previous run. Here the id is the query. The closure trims the text, reads the onSearch event name and returns early if either is empty. It then sleeps for 300 milliseconds with Task.sleep, which throws on cancellation, so try with a question mark turns that into nil, then checks Task.isCancelled and returns if a newer keystroke started a new task. Only then does it send the search event with the query. This is debouncing with structured concurrency: a task per keystroke where only the last survives the sleep.

```mermaid
sequenceDiagram
participant U as User
participant V as DocSearch
participant K as onEvent
U->>V: type
V->>V: wait 300 ms
U->>V: type again cancels
V->>K: onSearch with query
```

## The renderer entry point
Lines: 37-44
DocSearchRenderer is a ViewBuilder function that wraps the view in AnyView and has the signature shared by every renderer in this folder, so a registry elsewhere can look it up by pattern name.

```mermaid
stateDiagram-v2
[*] --> Empty
Empty --> Typing : text entered
Typing --> Searched : 300 ms pass
Searched --> Typing : more text
```
