## What this file is for
Lines: 1-33
This file renders the commit-row pattern, one line of a commit list with a message, a short hash, an author and a restore button. The header says a generator wrote it from a template, so edits belong to that template. It sits in the core molecules folder of the Dioxus renderer crate. CommitRowRenderer is a unit struct with a NAME constant and a DioxusPatternRenderer impl. The render method begins by merging the base class with the caller classes.

## Reading the commit
Lines: 34-47
The sha, message, author and timestamp are read with empty defaults, along with a current flag and two event names, selectEvent and restoreEvent. The short hash is the first seven characters of the sha, taken with chars, take and collect, which counts characters and not bytes.

The sink comes from the view. The sha is cloned twice so that each of the two move closures owns its own copy. A move closure takes ownership of what it captures, and a closure that runs many times needs its captured values to be usable each time, which is why the code clones inside the handlers when it sends them.

## Markup and events
Lines: 48-50
The rsx is one long line. A div holds a clickable area with the message and a line with the short hash, author and time. Clicking sends the selectEvent with a payload holding the sha, if a sink exists and the event name is not empty. A restore button appears only when a restore event is set and the commit is not the current one. Its click sends the restore event with the sha payload, and its text comes from crate::i18n::t.

The registry, defined elsewhere, uses this renderer for commit-row specs. A history list pattern could place many rows and listen for the two events.

```mermaid
sequenceDiagram
participant U as User
participant R as Commit row
participant K as EventSink
U->>R: click row
R->>K: selectEvent with sha
U->>R: click restore
R->>K: restoreEvent with sha
```
