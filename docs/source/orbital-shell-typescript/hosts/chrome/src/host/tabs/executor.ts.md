## What this file is for
Lines: 1-44
This file is the content-script half of the browser-tab port: a generic executor over one document. The header sets the boundary. Elements are addressed by ids it issues. It performs the raw commands the kernel sends, which are read, watch, style and interact, and decides nothing. Which styles a treatment comes to, which fields to read and which interactions exist are the kernel's choices. It never evaluates code and knows no site.

TabElement is an object type with an elementId and a record of field values. PageCommandError extends Error and carries a readonly kind of the kernel's TabFailureKind, set with a parameter property. PageExecutor is an interface with query, queryWhenPresent, watch, unwatch, apply, applyMany and act. The comments say queryWhenPresent resolves once a first ready match is present or the wait has passed, apply replaces the previous treatment without restoring it, and applyMany lists elements that left the page in missing instead of failing the rest.

LABEL_ATTR is a data attribute for injected labels. observed takes the fields and returns MutationObserverInit: it always watches childList and subtree, and watches characterData and attributes only if some field is required, because a placeholder awaiting a required field may fill in by text or attributes.

## Setup and helpers
Lines: 45-122
Applied is an interface remembering the original styles and the injected label so a treatment can be undone. windowOf returns doc.defaultView or throws a PageCommandError of kind invalid.

createPageExecutor builds its state in a closure: a WeakMap from element to id, a Map from id to a WeakRef of the element, a WeakMap of applied treatments, a Map of watches and a map of what each watch has reported. A WeakRef lets the page's elements be garbage collected even though the executor remembers their ids. idOf issues ids like el-1 and el-2. elementOf looks an id up with deref and throws not-found if the element is gone or no longer connected.

read builds a TabElement. For each field spec without a template it selects a target, reads an attribute or trimmed text, and optionally resolves it to an absolute URL against the document's base URI. A second pass fills template fields from the values already read, using fillTemplate imported from template.js. ready checks that every required field is non-empty, readReady returns the element only if ready, styled checks the element is an HTMLElement of this window with instanceof against view.HTMLElement and throws invalid otherwise, and restore puts back saved styles and removes the label.

```mermaid
flowchart LR
A[Element] --> B[idOf]
B --> C[elementId]
C --> D[elementOf]
D --> E[Element or not-found]
```

## Querying and watching
Lines: 123-173
query selects with querySelectorAll, reads each element and keeps the ready ones with flatMap, then slices to the limit. queryWhenPresent returns a resolved promise if a match exists, otherwise creates a Promise whose executor sets up a MutationObserver and a timer. Either one calls done, which disconnects the observer, clears the timer and resolves with a fresh read. This is the wait-until-present pattern with a deadline.

watch first calls unwatch for the same id, then reuses or creates a WeakSet of already reported elements, kept across unwatch and re-watch because, as the comment says, the page outlives a restarted worker and a watch id names the same watch every time. report scans matches, skips seen ones and unready ones, marks and reports the rest. The observer calls report on mutations, and one report runs immediately. unwatch disconnects and removes the observer and returns whether one existed.

```mermaid
sequenceDiagram
Worker->>Executor: watch id selector
Executor->>Page: observe mutations
Page-->>Executor: new matches
Executor-->>Worker: onElement
```

## Applying and acting
Lines: 174-230
apply restores any earlier treatment, returns if there is nothing to apply, records the previous value and priority of each property it will touch, sets the new styles, and, if a label is given, creates a div with the label attribute, prepends it to the element and remembers it. applyMany loops over items, collects applied ids, and catches a PageCommandError of kind not-found into a missing list while rethrowing anything else.

act looks up the element. For click it calls click on an HTMLElement or dispatches a bubbling MouseEvent. For focus it focuses a styled element. For typing it requires text and an input or textarea. The comment explains the next step: it calls the value setter from the prototype with Object.getOwnPropertyDescriptor, so frameworks that track the native value notice the change, then dispatches input and change events. Using view.HTMLInputElement and similar classes from the document's own window keeps instanceof correct across frames.

The content script calls createPageExecutor, and the content and host entry files re-export it. The kernel, defined elsewhere, validates each command before it arrives here.

```mermaid
classDiagram
PageExecutor <|-- createPageExecutor
PageExecutor --> TabElement : query
Error <|-- PageCommandError
```
