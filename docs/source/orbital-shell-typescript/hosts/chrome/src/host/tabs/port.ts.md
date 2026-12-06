## What this file is for
Lines: 1-17
This file builds the browser-tab port over Chrome. The header explains there are two sides: the worker side, which talks to tabs and to content scripts, and the content-script side, which runs one executor over the page. This file is the worker side. Each side receives the slice of the Chrome API it needs as a parameter, so the extension passes the real chrome object and tests pass fakes.

The header also states the rule of the shell: neither side decides anything. The kernel validates requests and shapes results, and this code performs one raw tab operation per ask. The private interface Watch holds a match string, a selector, a list of fields and a deliver callback, taken from the TabAskContext type defined in core.

## Sending commands and attaching watches
Lines: 18-40
chromeTabPort takes tabs, runtime and a matches function and returns a BrowserTabPort. It creates two Maps in its closure: watches, keyed by watch id, and readyWaiters, keyed by tab id. A closure is a function that keeps access to the variables of its enclosing scope, which is how this port keeps state without a class.

The inner async function send posts a command message to a tab. A rejected promise from Chrome is turned into undefined with catch, and an undefined reply becomes a TabHostFailure of kind not-ready. A reply containing an error key becomes a TabHostFailure with that kind and message; otherwise the result is returned. Errors are thrown as a typed class here, so callers can inspect the kind.

The function attach sends a watch command, and swallows only the not-ready failure, using instanceof to check the error type and rethrowing everything else. A tab without a page script is attached later, when it reports in.

## The message listener and readiness
Lines: 41-76
The runtime message listener reads the sending tab id and returns early when there is none. A ready message wakes every waiter registered for that tab, clears them, and attaches every watch whose match function accepts the reported url. The call void attach(...).catch(...) starts the promise without awaiting it and ignores its failure. An element message looks up its watch with optional chaining and calls deliver with the tab, element id, url and fields.

awaitReady wraps a timer and an abort signal in a new Promise. It registers a waiter, resolves true when woken, and resolves false on timeout or abort, removing the waiter by filtering the list. It returns the object with ready and the elapsed milliseconds.

```mermaid
sequenceDiagram
Kernel->>Port: watch ask
Port->>Tab: command watch
Tab->>Port: ready message
Port->>Tab: attach watch
Tab->>Port: element message
Port->>Kernel: deliver
```

## The perform method
Lines: 77-130
The returned object has one async method, perform, with a switch over ask.kind. The cases are list, open, close, navigate, command, capture, awaitReady, watch and unwatch. Because TabAsk is a union, TypeScript checks that every case is handled and knows the fields of each.

list maps tabs to small records and uses flatMap to drop tabs without an id. open creates a tab and fails with a TabHostFailure when Chrome gives no id. close and navigate return null. capture activates the tab to find its window id, then calls captureVisibleTab, adding quality only when it is a number through a conditional spread, and maps any Chrome refusal to a not-ready failure. watch stores the watch and, unless it was already known, attaches it to every open tab whose url matches. unwatch deletes the watch and sends an unwatch command to every tab, ignoring failures, and returns whether it was known.

```mermaid
flowchart LR
A[Ask] --> B[perform]
B --> C[tabs api]
B --> D[send command]
B --> E[watches map]
```

## How the crate uses it
Lines: 130-130
The Chrome host's service worker constructs this port with chrome.tabs and chrome.runtime and registers it with the kernel. The shapes it uses come from the messages file, and the content-script side lives in files defined elsewhere.
