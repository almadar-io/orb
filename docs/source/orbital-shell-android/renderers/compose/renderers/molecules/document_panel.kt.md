## What this file is for
Lines: 1-44

This file renders a document panel on Android: an optional cover image, an editable title, action buttons and a body that is markdown when reading and a text area when editing. It is a molecule renderer in the Compose shell. OptIn marks the experimental FlowRow layout.

DocumentPanelRenderer reads the id, the title commit event, the title, the editing flag, the body value and the edit and done event names, and a placeholder with a default. Remembered state holds a nullable title draft: null means the title is not being edited. The commitTitle lambda clears the draft, trims the text and sends the commit event only when an event is named, the text is not empty and it differs from the current title.

Actions are the array of objects that have an event. The inline ones are the primary actions, limited by a cap of at most one, and the menu holds the rest, built with filter and a not-in test on the inline list. The payload for actions holds the id and the title.

```mermaid
flowchart LR
A[actions] --> B[inline primary]
A --> C[overflow menu]
```

## The header
Lines: 45-96

A panel draws an optional cover image at a wide aspect ratio, then a padded Column. The header FlowRow has the title block on one side and action buttons on the other. The title block shows an icon, then one of three title forms: an input with a save button while a draft exists, clickable text that starts a draft when a commit event is named, or plain text. An empty title shows Untitled in a muted color. A subtitle follows when present.

The action side depends on the editing flag. While editing it shows an autosave hint and, if a done event is named, a Done button. Otherwise it shows an Edit button when an edit event is named, the inline actions as buttons and an AlmadarOverflow menu for the rest, all sending the id and title.

```mermaid
stateDiagram-v2
Reading --> Editing : editEvent
Editing --> Reading : doneEvent
```

## The body
Lines: 97-116

While editing, an InputRenderer in textarea form is drawn, whose change event is the content change event, so each edit reaches the kernel. While reading, a Box with a minimum height shows the placeholder when the value is empty or the value rendered by MarkdownContentRenderer, and a tap on it sends the edit event when one is named. The kernel owns the text; the renderer only shows props.

The pattern registry, defined elsewhere, maps the pattern name to this function.
