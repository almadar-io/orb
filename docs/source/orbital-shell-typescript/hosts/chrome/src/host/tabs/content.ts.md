## What this file is for
Lines: 1-12
This file is the content-script side of the browser-tab port. It runs inside a web page and answers the extension worker's commands. The header says it imports no runtime beyond the executor, so the page script stays small. It imports the JsonValue type from the core package, the TabCommand type from the kernel wire types, createPageExecutor and PageCommandError from executor.js, and the ChromeRuntimeApi type from messages.js.

runPageContentScript takes a runtime messaging API, a Document and the page's URL, and returns void. It starts by creating a page executor over the document. The runtime API is passed in instead of reading the global chrome object, which makes the function testable and keeps Chrome types out of the executor.

## Running commands
Lines: 13-39
run is an async arrow function from a TabCommand to a JsonValue. It switches on command.kind, a discriminated union, so each case sees only the fields of its variant. query reads elements either immediately or, when waitMs is given, with queryWhenPresent, and uses the nullish checks != null and ?? undefined to turn the wire's nulls into optional arguments. watch registers a watch whose callback sends an element message to the worker with the watch id, the element and the URL, using void to mark the promise deliberately not awaited, and returns null. unwatch returns the executor's boolean. apply and applyMany perform style treatments, and act performs click, focus or type with optional text. Every case returns a JSON value so the reply is uniform.

## Messaging
Lines: 40-53
runtime.onMessage.addListener registers a listener. It ignores any message whose almadarPage field is not command. Otherwise it runs the command and replies with either a result object or an error object whose kind is the error's kind when it is a PageCommandError and the string failed otherwise. The listener returns true. The comment explains that Chrome keeps the message channel open when a listener returns true, which allows a reply to be sent later, after the async work.

At the end the script announces itself with a ready message containing the URL, so the worker knows the page can take commands.

```mermaid
sequenceDiagram
Worker->>Page script: command message
Page script->>Executor: run command
Executor-->>Page script: result
Page script-->>Worker: result or error
```

The content entry re-exports runPageContentScript, and the extension's injected bundle calls it.

```mermaid
flowchart LR
A[TabCommand] --> B[run]
B --> C[query]
B --> D[watch]
B --> E[apply]
B --> F[3 more kinds]
```
