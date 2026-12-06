## What this file is for
Lines: 1-21
This file is the Dioxus renderer for the dialogue-bubble pattern, a speech bubble with an optional portrait, a speaker name and text. It lives in the game atoms folder of the Dioxus renderer in the Rust shell. It draws plain elements with inline styles.

The imports bring in merge_class_name, shared_root_attrs, the registry, the renderer trait and view, the Dioxus prelude, two number and string helpers, and Value and ValueMap. DialogueBubbleRenderer is a unit struct with the pattern name dialogue-bubble.

```mermaid
flowchart LR
A[DialogueBubbleRenderer] --> B[visible_text]
A --> C[portrait spec]
A --> D[bubble div]
```

## Reading props and revealing text
Lines: 22-62
The render method reads position, mood, speaker and text with defaults. A typewriter effect is supported through the optional revealedChars prop. When it is present, the visible text is the first that many characters, taken with chars and take and collected into a String. Counting characters and not bytes is what keeps it correct for non-ASCII text. A negative count is clamped to zero before the cast to usize. When the prop is absent, the full text shows.

The portrait is an optional asset turned into an atlas-image spec of size 48 inside a ValueMap. A match on the mood picks a ring colour from CSS variables with fallbacks, and the position decides which bubble corner is squared. Two format strings build the inline styles.

## Markup
Lines: 63-88
The rsx builds one div with the merged class, modifier classes for position and mood, the style and shared root attributes spread in. The portrait is drawn in a rounded wrapper with role img and the speaker as its label, and the spec is rendered through the registry. The copy block shows the speaker in bold when it is not empty, and the visible text.

The crate's game registry registers this renderer by its name. The atlas-image pattern it relies on is defined elsewhere.

```mermaid
flowchart LR
A[revealedChars] -->|present| B[first N chars]
A -->|absent| C[full text]
```
