## What this file is for
Lines: 1-31
ChatBar is the always visible bottom bar for talking to the agent. It is one row with a status icon area, an optional context badge, a text input, and a button that changes with the pipeline status: Send, Pause and Stop, Resume, or Retry. The header says it owns no application state. It emits generic bus events, UI CHAT_SEND and UI ELEMENT_SELECTED, plus the actions raised by the Button atom. Whatever the host hands it, such as a focus request or a picked element, arrives as props and never through a bus subscription.

It imports layout and form primitives from the renderer's core barrel, the DisplayStateProps type from a sibling types file, and types from the core package. ELEMENT_SELECTED_EVENT comes from a trace-edit-focus file elsewhere.

## Types
Lines: 33-66
ChatBarStatus is a union of five string literals. ChatFocusRequest has an id that must change for each new request, an optional placeholder and optional text. ChatBarProps extends DisplayStateProps, a version of React's aria attributes with the A11yProps keys removed, using the Omit utility type, and A11yProps. It adds the status, gate label, a validity probability, a running indicator node, a placeholder, a context, the send event name with CHAT_SEND as default, a focus request, and the edit focus, which may be null.

## Helpers
Lines: 68-77
getJepaBadgeVariant maps a probability to a badge variant: 0.9 and above is success, 0.5 and above is warning, and below that is danger. The return type is a union of three literals. INPUT_MAX_HEIGHT_PX is 160, about six lines of text.

## State and effects
Lines: 79-143
ChatBar is a plain function component with a typed return of React.ReactElement. It keeps the input text and a placeholder from a focus request in state, and a ref to the textarea. The focus request is split into three variables so the effect depends on primitive values. The effect applies the request: it stores the placeholder and text, and focuses the input. Because the id changes for each request, the same request rendered again does not refocus.

A layout effect resizes the textarea: it resets the height to auto, sets the height to the smaller of its scroll height and the maximum, and switches vertical overflow to auto only when the content is taller. clearFocus emits the element selected event with a null focus.

The comment on clearSent explains an edge: inside a trait scope the send is emitted under qualified keys only, so the bar never hears its own emit and both entry points must clear it themselves. handleKeyDown sends on Enter without Shift when the trimmed text is not empty. An effect subscribes to the send event on the bus, using the return value of on as the cleanup, so a send from elsewhere clears the bar as well.

```mermaid
sequenceDiagram
User->>ChatBar: press Enter
ChatBar->>EventBus: UI CHAT_SEND message
ChatBar->>ChatBar: clearSent
```

## The trailing action
Lines: 145-201
trailingAction is a chain of conditional expressions on the status. An error shows a Retry button with the action RETRY_GENERATION. Running shows two ghost buttons, PAUSE and STOP, inside a fragment. Paused shows a primary Resume button. Otherwise a Send button uses the send event as its action, with an action payload holding the trimmed message, and is disabled while the text is empty. The comment says action names are bare, because the Button atom adds the UI prefix itself.

## Rendering
Lines: 203-291
The root Box draws a top border. When an edit focus exists, a chip shows the picked element label with a close control that calls clearFocus. The main row holds an optional context badge, a bordered box fusing the Textarea and the trailing action, and on the right the active gate and the validity badge, rendered only when at least one exists so an empty slot cannot squeeze the input. While running, a working indicator, a host supplied node or a Spinner, appears and the gate text grows. The comment on the Textarea explains why it is used instead of the Input atom: the Input wraps its field in a div that collapses to its intrinsic width in a flex row.

The component has a displayName. Other parts of the renderer mount it as the bottom chat bar. This file does not show them.
