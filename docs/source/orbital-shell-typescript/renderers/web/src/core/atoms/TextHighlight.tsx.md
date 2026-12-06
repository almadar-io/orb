## What this file is for
Lines: 1-71
TextHighlight is a styled span that marks a piece of text as an annotation: a question with a primary-colored underline or a note with a warning-colored one. It can emit events on click and hover through the event bus.

HighlightType is a union of question and note. TextHighlightProps extends A11yProps with highlightType, isActive, onClick, onMouseEnter, onMouseLeave, annotationId, className, children, action and hoverEvent. The action is an EventEmit with an optional annotationId payload, and hoverEvent has a hovered boolean and an optional annotationId. The notification doc tags mark the hover callbacks as one-way signals.

## Styles
Lines: 73-105
TextHighlight is a React.FC taking the destructured props. It obtains the bus and defines a base class string. typeStyles is an object with a cn call for each type. An active highlight adds a tinted background and a ring, using the and operator. Indexing typeStyles by highlightType picks the right set.

## Event handling and markup
Lines: 107-149
The span carries data attributes for the highlight, its type and annotation id. The click handler emits UI colon action, with the annotationId included only when defined, using a conditional spread: a spread of an empty object adds nothing. It then calls onClick.

The mouse enter and leave handlers emit the hover event with hovered true or false, and call the callbacks. The pointer down handler covers touch and pen, which have no hover: unless the pointer type is mouse, it emits the same hover event as mouse enter. The span has role button, tabIndex 0 and aria-pressed, so it works with a keyboard. The keydown handler reacts to Enter or space, prevents the default scroll, and does the same as a click. The filtered rest props come after the defaults, so callers can override role or tabIndex, while the key handler comes last.

```mermaid
sequenceDiagram
participant U as user
participant T as TextHighlight
participant B as eventBus
U->>T: click or key
T->>B: emit UI action
U->>T: hover or tap
T->>B: emit UI hoverEvent
```

Annotation features elsewhere in the crate wrap selected text with this atom.
