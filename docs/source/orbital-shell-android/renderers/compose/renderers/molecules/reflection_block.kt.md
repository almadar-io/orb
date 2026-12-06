## What this file is for
Lines: 1-31
This file defines ReflectionBlockRenderer, a Pause and Reflect card that asks a question and lets the learner write and save a note. It is a molecule in the Android shell with the usual signature of props, modifier and onEvent.

The function reads a savedNote and the save event name, defaulting to SAVE_REFLECTION. The note is state keyed on the saved value, so a new saved note from the program resets the text field, and expanded records whether the editor is open. It also reads the palette, a rounded shape and the heavy border width from the geometry tokens.

```mermaid
flowchart LR
A[savedNote] --> B[note state]
C[expanded state] --> D[editor]
```

## The card
Lines: 32-45
The Row modifier clips to the shape, fills the background with the warning color at ten percent alpha, and uses drawBehind to paint a solid accent bar on the left edge with the heavy width. Padding and an accessibility label follow. The content is a pause icon and a Column with the heading Pause & Reflect and the prompt text.

## Editing and saving
Lines: 46-68
When expanded is true, TextareaRenderer, defined elsewhere, is called with a local onChange so typing only updates local state. Its trailing lambda reads the new value from the envelope's actionPayload and falls back to the old note with the Elvis operator. A Save & Continue button calls onEvent with the save event and an envelope holding the index and the note text, then collapses the editor. So the runtime hears only once, when the learner saves. When not expanded, a local button invites the learner to answer, and its label changes to Answered and Edit if a saved note exists.

```mermaid
sequenceDiagram
participant Learner
participant Card
participant Runtime
Learner->>Card: tap answer
Card->>Card: expanded true
Learner->>Card: Save and Continue
Card->>Runtime: onEvent saveEvent index and note
```

The renderer registry of the shell maps the reflection block pattern to this function.
