## What this file is for
Lines: 1-51
This file renders the document-panel pattern for the Dioxus renderer: a titled document card with an optional cover image, an editable title, edit and done buttons, extra actions and a rich text body. DocumentPanelRenderer is a unit struct with an associated constant NAME, and three constants name private events for editing, drafting and committing the title.

PanelProps derives Props, Clone and PartialEq, which Dioxus needs to compare props between renders. The helpers arr, text, id_payload and event_of wrap a Vec in a Value array, build a typography spec, build an object with an id and read a non-empty event name from an action.

## Reading props and sorting actions
Lines: 53-93
Panel is a function component. It keeps the title draft in a signal made with use_signal, a hook for local state. It reads the record id, title, subtitle, cover image, icon, body value, placeholder, editing flag and three event names, each filtered so an empty string counts as missing. Translated labels from the i18n module are defaults through unwrap_or_else.

The actions list is split. The inline cap is at most one. Primary actions up to the cap are shown inline, found with iter, enumerate, filter, map and take, and the rest go into a menu list of events. Iterator chains describe the split without mutable loops.

## The adapter for title edits
Lines: 95-151
The adapter is an EventSink made with Callback::new and a move closure that matches the event name against the three constants. Matching a string against constants works in a match because const items can be patterns. TITLE_EDIT seeds the draft with the current title. TITLE_DRAFT stores new text. TITLE_COMMIT trims the draft, clears it, returns if empty or unchanged, and otherwise sends the declared commit event with the new title and id. A let-else with return handles the missing commit event.

Any other event passes through, and when it comes from the menu, as shown by an itemId in the payload, the payload is replaced with the record id and title. The owned view then gets the adapter as its sink.

```mermaid
stateDiagram-v2
[*] --> Reading
Reading --> Drafting : title edit
Drafting --> Drafting : title draft
Drafting --> Reading : title commit
```

## Building the title, header and chrome
Lines: 153-322
The title node is a heading, or when a commit event exists, an input while drafting and a button-like box otherwise. A match on title_draft() reads the signal and picks between the two. An identity list gathers the icon, the title and the subtitle.

The chrome list depends on the editing flag. While editing it shows an autosave hint and a Done button. Otherwise it shows an Edit button, the inline actions as primary buttons and a menu for the rest, with a more-horizontal icon as its trigger. Each button carries an action and an actionPayload so a click reaches the program.

## Body, card and use
Lines: 324-468
The header is an hstack with the identity column and the chrome row. The body is a rich-text-editor in edit mode, and in read mode a box that shows the editor read-only or the placeholder text, and which becomes a button when an edit event exists. A cover image becomes a box with an image at the top of the card.

The card is an elevated card spec, and the registry renders it with the adapter view. DocumentPanelRenderer implements DioxusPatternRenderer and wraps Panel in rsx with owned copies. The registry module registers it by pattern name, and the card, input, menu, button and rich-text-editor patterns do the actual drawing.

```mermaid
flowchart LR
A[props] --> B[adapter]
A --> C[header]
A --> D[body]
C --> E[card spec]
D --> E
```
