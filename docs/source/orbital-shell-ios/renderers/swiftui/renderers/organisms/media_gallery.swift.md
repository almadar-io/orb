## What this file is for
Lines: 1-34
This file draws the media gallery organism for the iOS shell's SwiftUI renderers: a grid of image tiles with optional selection, an upload button and a lightbox viewer. The tier comment says organisms are List, Form or ScrollView fragments.

MediaGalleryOrganismView is a View struct with props, onEvent and the theme from the environment. One State value, viewing, holds the index of the image open in the lightbox, an optional Int that starts as nil. Static constants name the events MEDIA_UPLOAD, MEDIA_SELECT and LIGHTBOX_CLOSE.

The computed property items uses the items prop when it is not empty. Otherwise it builds items from the entity rows: enumerated gives each row an offset, and every row becomes a dictionary with an id from AtomKit.rowKey, a source URL, alt text, a thumbnail and a caption read from configurable field names. A closure returning a dictionary literal relies on AnyCodable being expressible by dictionary literals. The selected property reads the selectedItems prop as strings.

```mermaid
flowchart LR
A[items prop] --> C[items]
B[entity rows] --> C
C --> D[Tiles]
```

## The body states
Lines: 36-73
body picks a state: a loading renderer, an error state with a Gallery error title, an empty state when there is nothing and uploading is off, or the gallery. The gallery shows a header, a selected count badge when selection is on, and either a LightboxRenderer or a grid.

When viewing holds an index, the lightbox gets all images, the current index and a close action, and its closure clears viewing when it hears LIGHTBOX_CLOSE. Otherwise AtomGridLayout draws one tile per item, with a column count clamped between two and six. The surface is drawn by the atomSurface modifier, defined elsewhere.

```mermaid
stateDiagram-v2
[*] --> Grid
Grid --> Lightbox : tap when not selectable
Lightbox --> Grid : LIGHTBOX_CLOSE
```

## Header, tiles and taps
Lines: 75-115
header shows the title, an Upload button when showUpload is set, and one button for each action that passes AtomKit.actionable.

tile draws one image through ImageRenderer. The aspect ratio is a CGFloat chosen from the aspectRatio prop: landscape is 16 over 9, portrait is 3 over 4, otherwise one. The thumbnail is preferred over the full source. A stroke shows when the tile is chosen, and accessibility traits mark it as a button, selected when chosen. The verificationContainer modifier, defined elsewhere, tags the tile for tests.

tap has two modes. When selectable, it computes the next selection with filter to remove or plus to append and sends the selection event with the new list. Otherwise it opens the lightbox by setting viewing. In both cases it sends MEDIA_SELECT with the row.

```mermaid
sequenceDiagram
participant User
participant Tile
participant Runtime
User->>Tile: tap
Tile->>Runtime: selection change or open
Tile->>Runtime: MEDIA_SELECT
```

## How the rest of the crate uses it
Lines: 118-125
MediaGalleryRenderer is a ViewBuilder function returning AnyView. Type erasure lets a registry defined elsewhere store every renderer under one signature of props, optional modifier and onEvent.
