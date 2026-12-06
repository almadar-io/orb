## What this file is for
Lines: 1-39
This file draws a document panel on iOS: a card with an optional cover image, an editable title, header actions and a body that is rendered markdown or an editor. It sits in the molecules folder of the SwiftUI renderers, and the comment says a molecule is a grouped container styled by tokens only. DocumentPanelMoleculeView is a struct that conforms to View with the props as an AnyCodable value, an onEvent closure and the theme. Its State holds an optional titleDraft, where nil means the title is not being edited. The computed identity property builds a dictionary with the document id, which an array or dictionary literal creates directly because AnyCodable can be written as a literal.

The body draws a card: an optional cover image through ImageRenderer, then a padded column with a wrapping layout that holds the icon, title and subtitle next to the header, and the body view. It is clipped to the container shape with a border and the card shadow.

```mermaid
flowchart LR
A[props] --> B[cover image]
A --> C[titleView]
A --> D[header]
A --> E[bodyView]
```

## The title
Lines: 41-69
titleView has three branches. When a title commit event is set and a draft exists, it shows an InputRenderer and a save button. The input's closure tells the two event types apart: the commit event calls commitTitle and any other event stores the typed text in the draft. When a commit event is set and no draft exists, the title is shown as large text that starts editing on tap by copying the title into the draft. When there is no commit event, the title is plain text. An empty title shows Untitled.

## Header actions
Lines: 71-113
The header builds actions from the props: only actions that have an event, with at most one primary action inline and the rest in a menu, the same split that other molecules use. While editing, it shows an autosave hint and a Done button when a done event exists. Otherwise it shows an Edit button, the inline actions as ButtonRenderer children made by actionButton, and when menu actions exist, a SwiftUI Menu whose label is a more icon. Both the edit and done buttons carry the document id as their payload through the identity value.

```mermaid
stateDiagram-v2
[*] --> Reading
Reading --> Editing : editEvent
Editing --> Reading : doneEvent
```

## Body, actions and commit
Lines: 115-173
bodyView shows a textarea InputRenderer while editing, with the content change event from the props or a default name. Otherwise it shows the placeholder or a MarkdownContentRenderer, and tapping it sends the edit event. actionButton builds a button node from an action with its variant, label, icon, event and a payload with the document id and title.

commitTitle clears the draft, trims the text and returns early through guard when there is no event, the text is empty or it equals the current title. Otherwise it sends the event with the new title and the id. DocumentPanelRenderer is a ViewBuilder function that wraps the view in AnyView with the signature shared by every renderer in this folder, so a registry elsewhere can look it up by pattern name.

```mermaid
sequenceDiagram
participant U as User
participant V as DocumentPanel
participant K as onEvent
U->>V: tap title
V->>V: titleDraft set
U->>V: save
V->>K: titleCommitEvent with title and id
```
