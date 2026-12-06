## What this file is for
Lines: 1-28
This file defines ChatBarRenderer, an organism-tier Compose renderer for the message input bar of an agent chat: a text area, a send button that changes with the agent's status, a context badge and a status cluster. The tier comment says organisms are lazy column or grid fragments. The key event imports support sending on the Enter key.

It has the usual signature of props, Modifier and onEvent.

## State and props
Lines: 29-56
The function reads sendEvent, default CHAT_SEND, the status, a context label, an active gate name and an optional jepaValidity number parsed from a primitive. The retry, pause, stop and resume event names are fixed strings. The typed text is remember state.

A focusRequest object carries an id used as a focus token and a placeholder. LaunchedEffect keyed on the token runs a side effect when the token changes, storing the requested placeholder. An editFocus object names the canvas element a message will edit. The send lambda trims the text, and if it is not empty it calls onEvent with the sendEvent and the message in an envelope, then clears the text and the placeholder. A composable lambda draws the context badge.

```mermaid
flowchart LR
A[typed text] --> B[send lambda]
B --> C[onEvent sendEvent]
B --> D[clear text]
```

## The input field and status buttons
Lines: 57-81
field is a composable lambda taking a Modifier. It provides the focus token with CompositionLocalProvider, so child text fields can read it without parameters. TextareaRenderer is called with JSON for value, placeholder, one row and local change handling, so keystrokes update the local text state and not the runtime. onPreviewKeyEvent sends when Enter is pressed without Shift and text exists, returning true to consume the key.

A when expression on status picks the buttons: Retry on error, Pause and Stop while running, Resume when paused, and otherwise a Send button disabled when the text is empty.

```mermaid
stateDiagram-v2
Idle --> Running : send
Running --> Paused : pause
Paused --> Running : resume
Running --> Error : failure
Error --> Running : retry
```

## Cluster and responsive layout
Lines: 82-134
cluster shows a running indicator or spinner, the gate name, and a validity badge formatted as a percentage that is success at 90 percent or above, warning at 50 percent or above, and danger below. AlmadarBoxWithConstraints measures width; below a medium breakpoint the bar stacks the field row above the cluster, and otherwise it puts the badge, field and cluster in one Row. A top border line separates it from the content, and an Editing label with a clear button sends a CHAT_ELEMENT_SELECTED_EVENT with a null focus.

The shell resolves this renderer by pattern name; the events it sends are handled by the runtime's chat behaviors, which are defined elsewhere.
