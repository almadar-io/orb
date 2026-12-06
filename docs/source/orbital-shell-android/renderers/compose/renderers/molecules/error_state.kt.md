## What this file is for
Lines: 1-24

This file renders an error state on Android: a red icon badge, a title, a message and an optional Try again button. Other molecule renderers call it when their data has an error, so it is a shared part of the Compose shell. It takes props as JSON, a Modifier and an onEvent callback.

ErrorStateRenderer reads the theme palette, the retry event name, a title with the default Something went wrong, and a message that falls back first to the description prop and then to the text An error occurred. Nesting a string default inside another default makes a chain of fallbacks in one expression.

## The layout
Lines: 25-39

A centered Column fills the width with vertical padding and an accessibility label. A Box with a large rounded shape and a background of the error color at 10 percent opacity holds an extra large alert glyph in the error color. The title is drawn in h3 and the message in small muted text, both centered.

The retry button is drawn only when a retry event is named. It sends that event through onEvent with the base props, using the secondary variant and extra top padding. So a screen with no retry event shows the error without a button, and the kernel stays in charge of what retry means.

```mermaid
flowchart LR
A[props] --> B[icon badge]
A --> C[title and message]
A --> D[Try again button]
```

```mermaid
sequenceDiagram
User->>Try again: tap
Try again->>onEvent: retryEvent
```

The pattern registry, defined elsewhere, maps the pattern name to this function. The chart renderer in chart.kt and the document viewer in document_viewer.kt call it directly with a title and a message, and pass a no-op event callback.
