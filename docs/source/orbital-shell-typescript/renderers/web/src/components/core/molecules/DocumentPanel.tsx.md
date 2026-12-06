## What this file is for
Lines: 1-44

DocumentPanel is a React molecule in the web renderer of the TypeScript shell. It renders one record as a continuous document: a large editable title, and directly under it the rich text body. The only chrome is a small cluster at the top right of the header row. The header comment states the rule that nothing sits between the title and the words, and that metadata lives in a sibling DocumentDetails card instead.

The imports bring in event helpers and test id helpers from the core package, hooks for the event bus and translation, layout and text primitives, and two sibling molecules, Menu and RichTextEditor. DocumentPanelAction is a small interface for a header action with a label, an optional event key, an icon and a variant that is a string literal union.

## Props
Lines: 45-95

DocumentPanelProps extends A11yProps and lists everything the host controls: id, title, subtitle, cover image, icon, value as HTML, actions, an inline action cap, an editing flag, and four events for title commit, content change, edit and done. Each event is typed with EventEmit and a payload shape, so the compiler knows what the emitted object must contain.

The component holds no copy of the document. The body and the title come in as props and changes go out as events, which is the one way data flows in this renderer. renderIconInput is a small helper that handles an IconInput that is either a name string or a component.

```mermaid
classDiagram
DocumentPanelProps --> DocumentPanelAction : actions
DocumentPanelProps --> EventEmit : four events
DocumentPanelProps --> IconInput : icon
DocumentPanelAction --> EventKey : event
```

## State and action handling
Lines: 96-147

The function destructures its props with defaults, such as editing defaulting to false, and keeps the remaining props in rest. It uses one useState for titleDraft, which is null when the title is not being edited and a string while it is.

Action layout is computed with plain array methods. The inline cap is the smaller of maxInlineActions and one, so the title never loses its row to many buttons. Only actions with the primary variant stay inline, and everything else goes to the menu list. The filter with includes keeps the two lists disjoint.

fireAction is a closure that emits UI followed by the action's event, carrying only the id and title. The comment says that actions carry scalars only and never a full row. commitTitle trims the draft, clears it, and skips the emit when the text is blank or unchanged, so a record is never renamed to an empty string.

## The title node
Lines: 148-196

The title is chosen by a nested conditional expression with three outcomes. When a commit event exists and a draft is active, an Input appears with autofocus, select on focus, and handlers: blur and Enter commit, and Escape drops the draft. When a commit event exists but there is no draft, a keyboard focusable Box shows the title as text and starts a draft on click or on Enter or Space. With no commit event the title is plain read only text.

emitWithId is a curried function. It takes an optional event and returns a handler, and the handler emits the event with the record id only if the event is defined. Currying like this lets each button build its own closure over a different event.

```mermaid
stateDiagram-v2
Reading --> Drafting : click title
Drafting --> Reading : Escape
Drafting --> Saved : blur or Enter
Saved --> Reading : event emitted
```

## Rendering the document
Lines: 197-305

The returned Card holds an optional cover banner, then the header row and the body. The header has the icon, title and subtitle on the left. On the right, the cluster depends on editing. While editing it shows an autosave hint and a Done button. While reading it shows an Edit button when an edit event exists, the inline primary actions, and, when menu actions remain, a Menu whose trigger is a ghost button with the overflow test id. Menu items are mapped from the actions, with danger styling taken from the variant.

The body is a RichTextEditor in one of three forms: live and wired to the content change event while editing, read only while reading a non-empty value, and a muted placeholder text when the value is empty. In read mode the Box uses pressableProps so a click on the body emits the edit event and puts the reader into an editing session.

This component is used by the renderer when a pattern asks for a document or note surface. The Menu and RichTextEditor it embeds live in sibling files, and DocumentDetails is its partner for metadata. How patterns map to it, and who handles its events, is defined elsewhere.
