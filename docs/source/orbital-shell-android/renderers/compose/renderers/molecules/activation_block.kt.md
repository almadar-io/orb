## What this file is for
Lines: 1-30

This file renders the activation block on Android: a highlighted card that asks a question before a lesson and lets the learner jot a response. It is a molecule renderer in the Compose shell and takes the usual props, Modifier and onEvent arguments.

ActivationBlockRenderer reads the saved response and the save event name, which defaults to SAVE_ACTIVATION. It keeps two pieces of local state, the response text and an expanded flag, each created with remember keyed on the saved value. A key on remember means the state resets when the saved response changes from outside. The expanded flag starts true only when nothing is saved yet.

The local function value save is a lambda of type String to Unit. It sends the save event through onEvent with an envelope holding the response, then collapses the block. Keeping the event name and payload in one place means both buttons below share it.

## The card
Lines: 31-62

A Row draws a card with a primary color background at 10 percent opacity, a heavy primary border and token padding. Inside are a lightbulb glyph and a Column with a fixed heading, the question text from the props and then one of two bodies chosen with if.

When expanded, a TextareaRenderer is built from a small JSON object. It marks itself local with a local action constant, so edits update the state here and do not go to the kernel. Its trailing lambda reads the new value out of the action payload and falls back to the current response, using the elvis operator. Two buttons follow: Continue sends the current text and Skip sends an empty string. When collapsed, a ghost button shows that the question was answered and sets expanded back to true.

```mermaid
stateDiagram-v2
Expanded --> Collapsed : save
Collapsed --> Expanded : edit response
```

The pattern registry, defined elsewhere, maps the activation pattern name to this function. The save event is the only thing sent to the kernel.
