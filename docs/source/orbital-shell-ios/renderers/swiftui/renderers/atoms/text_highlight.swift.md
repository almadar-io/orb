## What this file is for
Lines: 1-11
This file renders the text-highlight pattern, a span of text that marks an annotation, such as a note or a question, and can be tapped or held. It is in the atoms tier of the iOS SwiftUI renderers. TextHighlightAtomView holds props and onEvent and reads the theme.

## The body
Lines: 12-41
The body reads the highlightType: a note uses the warning color and anything else uses primary. It reads isActive, the action and hoverEvent names, the annotationId and the children. The children are split into text parts, kept by compactMap, and a flag for whether any child is a dictionary, that is, a nested node.

A Group shows either an HStack of AtomChildren for nested nodes or one Text joined from the parts. Modifiers add a small padding, a background tinted when active, a thick underline drawn as a bottom overlay rectangle, and a border that is visible only when active.

A tap sends the action with a payload holding the annotationId. For hover, iOS has no pointer, so the code uses onLongPressGesture with a huge minimum duration of 3600 seconds so it never completes, and listens to onPressingChanged instead. That callback fires on touch down and release, and the code sends the hover event with a hovered bool and the annotation id. It is a way to get press and release events from a gesture whose action never runs. The button trait is always added, and the selected trait is added when active.

```mermaid
sequenceDiagram
participant User
participant View as TextHighlightAtomView
participant Host as onEvent
User->>View: tap
View->>Host: action with annotationId
User->>View: press and hold
View->>Host: hoverEvent hovered true
User->>View: release
View->>Host: hoverEvent hovered false
```

## The renderer
Lines: 44-51
TextHighlightRenderer wraps the view in AnyView and CorePatternRegistry stores it under text-highlight.

```mermaid
flowchart LR
A[TextHighlightAtomView] --> B[tint by type]
A --> C[tap action]
A --> D[press hover event]
```
