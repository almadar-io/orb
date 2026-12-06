## What this file is for
Lines: 1-11
This file renders the section-header pattern, a title with an optional subtitle that introduces a page section. It is in the atoms tier of the iOS SwiftUI renderers. SectionHeaderAtomView holds props and onEvent and reads the theme.

## The body
Lines: 12-27
The body reads the align prop, default center, the heading level, default 2, and the subtitle. A key for the type scale follows from the level: 4xl for level 1, 2xl for level 3 and 3xl otherwise. A nested conditional turns the align prop into a SwiftUI HorizontalAlignment, a TextAlignment and an Alignment. The same condition is written three times because each modifier takes its own type.

A VStack shows the title in bold with the header accessibility trait, so screen readers can jump between headings, and the subtitle in the base font and muted color when there is one. The stack is stretched to full width with the chosen alignment.

```mermaid
flowchart LR
A[align prop] --> B[HorizontalAlignment]
A --> C[TextAlignment]
A --> D[Alignment]
```

## The renderer
Lines: 30-37
SectionHeaderRenderer wraps the view in AnyView and CorePatternRegistry stores it under section-header.

```mermaid
sequenceDiagram
participant Registry as CorePatternRegistry
participant Renderer as SectionHeaderRenderer
participant View as SectionHeaderAtomView
Registry->>Renderer: props
Renderer->>View: props onEvent
```
