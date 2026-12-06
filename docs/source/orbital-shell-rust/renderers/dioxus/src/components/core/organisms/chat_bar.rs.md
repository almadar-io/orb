## What this file is for
Lines: 1-33
This file renders the chat-bar pattern, the message box of an agent chat: a text area, a send button, and extra controls that change with the agent status. The doc comment says it mirrors ChatBar.tsx and uses English text. It borrows helpers from the molecules module agent_activity_row: field, render_pattern and typography.

ChatBarRenderer is a unit struct, and BarProps carries props, view and registry. TEXTAREA_CLASS is a long class string. jepa_variant maps a probability to success, warning or danger with an if else chain returning &'static str. JEPA here is the name of a validity score that the file only displays. Its meaning is defined elsewhere.

```mermaid
flowchart LR
A[Bar] --> B[value signal]
A --> C[trailing buttons]
A --> D[focus and gate badges]
B --> E[sink]
```

## The action button helper
Lines: 34-58
action_button takes the registry, the view and strings for variant, action, icon, label and class, and returns an Element by calling render_pattern with a button spec. Several controls share this one function, so their classes stay the same.

## State and the Enter key
Lines: 59-98
Bar reads the status and the send event name, which defaults to CHAT_SEND. A focusRequest field can carry a placeholder, and the code reads it with and_then and filter. Two signals are made with use_signal: value for the typed text and requested_placeholder, seeded from the request. The placeholder is requested_placeholder() or the placeholder prop or a translated default, chosen by or_else and unwrap_or_else.

on_keydown is a closure typed with KeyboardEvent. If the key is not Enter, or Shift is held, it returns, so Shift Enter makes a new line. Otherwise it takes the trimmed text with peek, returns if blank, calls prevent_default so no new line is added, sends the event with a message payload, and clears the box and the requested placeholder.

## The trailing controls
Lines: 99-157
trailing is a match on the status string, and each arm returns an Element. error gives a retry button, running gives pause and stop buttons inside a fragment, paused gives a resume button, and anything else gives the send button. The send button spec carries the message in its actionPayload, and is disabled while the trimmed text is empty. It is drawn with render_with_local_sink, whose closure clears the box when the send event passes through and then returns false, so the event still reaches the program. A return value of false means not consumed.

```mermaid
stateDiagram-v2
[*] --> Idle
Idle --> Running : send
Running --> Paused : pause
Paused --> Running : resume
Running --> Error : failure
Error --> Running : retry
```

## Badges and the tree
Lines: 158-243
The optional parts are read: an edit focus object, a context string, an active gate label, and a jepaValidity number. A focus chip shows Editing with a label and an x that sends ELEMENT_SELECTED with a Null focus, which clears the selection. A context badge sits before the text area. The text area has oninput to update the signal and the key handler. After it comes the trailing control.

The right side shows, when a gate or a validity exists, a spinner or a custom running indicator while running, the gate label, and a badge with the validity as a percentage, colored by jepa_variant.

## The renderer
Lines: 244-263
An impl block gives ChatBarRenderer its NAME, and the impl of DioxusPatternRenderer returns it and wraps Bar. The registry maps chat-bar to this renderer, and it composes button, badge, icon, spinner and typography renderers, all defined in other files.
