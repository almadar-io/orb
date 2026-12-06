## What this file is for
Lines: 1-5
This file is a nine-line browser wrapper for the shared kernel host module. It re-exports everything from shell-runtime kernel/host, then imports answerRequest under the alias answerSharedRequest, along with the types KernelHostPorts and KernelAnswerScope. It also imports the wire types IoRequestWire and IoAnswerWire, readPageFacts from shell-browser and webHostActions from the web lib folder.

The alias lets this file declare its own answerRequest. As with other wrappers in this package, a local declaration beats the same name arriving through export star, so consumers of the package get the browser version.

## The wrapper function
Lines: 7-9
answerRequest takes the host ports, an IO request in wire form and an answer scope. It returns a Promise of an IoAnswerWire. The kernel asks the host to do raw I/O, and this function answers one such ask.

It calls the shared version, passing a copy of the ports with two defaults: pageFacts is the given value or readPageFacts, and hostActions is the given value or webHostActions. The nullish coalescing operator keeps a caller's own value when it exists. The request and scope pass through unchanged, and the promise returns as is, so the function needs no async keyword.

```mermaid
sequenceDiagram
Caller->>answerRequest: ports, request, scope
answerRequest->>answerSharedRequest: ports with web defaults
answerSharedRequest->>answerRequest: IoAnswerWire
answerRequest->>Caller: answer
```

## How the crate uses it
Lines: 9-9
The package index re-exports the module, and the browser engine uses the same two defaults. Other code gets the same behavior whether it goes through the engine or answers a request directly.
