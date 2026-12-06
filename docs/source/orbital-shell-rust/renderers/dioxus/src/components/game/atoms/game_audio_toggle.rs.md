## What this file is for
Lines: 1-21
This file is the Dioxus renderer for the game-audio-toggle pattern, a button that shows whether sound is on or muted and asks the program to flip it. It lives in the game atoms folder of the Dioxus renderer in the Rust shell. It draws a button element directly.

The imports bring in merge_class_name, shared_root_attrs_with_defaults, the registry, the renderer trait and view, the Dioxus prelude, a few helpers and Value and ValueMap. GameAudioToggleRenderer is a unit struct with the pattern name game-audio-toggle.

```mermaid
flowchart LR
A[muted] --> B[label]
A --> C[asset or emoji]
B --> D[button]
C --> D
```

## Label and content
Lines: 22-55
The muted flag selects a label. Props can supply their own labels, and otherwise translated defaults come from the crate's i18n module. The asset key also depends on the flag: offAsset when muted and onAsset otherwise, chosen with an if inside the get call. An asset becomes an atlas-image spec of size 20, rendered through the registry. With no asset the content is a muted or speaker emoji.

The disabled flag comes from isLoading. The toggle event name, the sink and the size are read. The attributes are built with defaults: an aria-label from the label, aria-pressed from the muted state and aria-busy from the loading flag.

## Click handling
Lines: 56-75
The rsx builds a button with a data-size attribute and the disabled flag. The onclick closure does nothing when disabled. Otherwise, if a sink and a toggle event exist, it builds a ValueMap payload with muted set to the opposite of the current value, and sends it with the event. The program receives the wanted new state, not just a click.

The content sits in a span with aria-hidden, so screen readers use the label instead of the emoji. The game registry registers this renderer by its name.

```mermaid
sequenceDiagram
participant U as User
participant B as button
participant S as sink
U->>B: click
B->>S: toggle event with muted not current
```
