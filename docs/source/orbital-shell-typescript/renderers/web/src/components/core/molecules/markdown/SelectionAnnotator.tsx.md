## What this file is for
Lines: 1-39
SelectionAnnotator wraps rendered content and watches the browser's text selection. When the reader selects text inside it, a small toolbar appears with Ask and Note actions. Each action emits a declared event with the selected text. The header says the bar sits after the content in DOM order, so a keyboard user can reach it with Tab after selecting with Shift and arrows, and Escape dismisses it.

SelectionAnnotatorProps extends A11yProps and has askEvent and noteEvent typed with EventEmit and a selectedText payload, optional labels, className and children. ActiveSelection is a small interface holding the text and a top and left offset.

## State and the selection listener
Lines: 47-84
The component reads the translator and the emit function from useEventBus by destructuring. Two refs point at the container and the bar. A state value holds the active selection or null. enabled is true when either event is defined.

A useEffect adds a selectionchange listener to the document. The handler gets the selection, trims its text, and checks that it is not collapsed and not empty. It then asks whether the range's common ancestor is inside the container with contains. If so it stores the text and a position computed from bounding rectangles relative to the container. Otherwise, unless focus is already inside the bar, it clears the state. The effect returns a cleanup function that removes the listener, the standard way to undo a subscription in React.

```mermaid
stateDiagram-v2
[*] --> Idle
Idle --> Showing : text selected
Showing --> Idle : escape
Showing --> Idle : action fired
```

## Firing and dismissing
Lines: 86-100
fire is a useCallback. It does nothing without an event name or an active selection. Otherwise it emits UI plus the event with the selected text, removes all ranges from the document selection so the highlight goes away, and clears the state. dismiss clears the state on the Escape key. When the component is not enabled it returns the children inside a fragment, so it costs nothing.

## Rendering
Lines: 102-142
The outer Box is positioned relative and handles key down for dismissal. After the children, if a selection is active, a toolbar Box is absolutely positioned using the stored offsets plus four pixels. It has role toolbar and a translated label. Its onMouseDown calls preventDefault so clicking a button does not collapse the selection first. Each of the two buttons renders only if its event is set, with a label prop or a translated default. The displayName is set.

MarkdownContent in the same folder wraps its output in this component when an ask or note event is supplied. This file does not show other callers.
