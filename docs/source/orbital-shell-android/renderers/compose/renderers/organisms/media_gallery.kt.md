## What this file is for
Lines: 1-40
This file defines MediaGalleryRenderer, an organism-tier Compose renderer that shows images in a grid with optional selection, actions, upload and a lightbox viewer. It carries OptIn for the experimental FlowRow API and the usual props, Modifier and onEvent signature.

It reads which fields hold the source and the caption, the selectable flag and the currently selected ids as a set. The selection event defaults to SELECTION_CHANGE. A when expression maps the aspectRatio name to a float ratio: landscape is 16 over 9, portrait is 3 over 4, and square is 1.

## Choosing columns and items
Lines: 41-62
The requested column count is reduced on narrow screens by a when without a subject that compares the screen width to the small and large breakpoints, so a request for six columns gives six, four or three depending on width. The item list is the items array, or, if it is empty, rows from the entity mapped into objects with id, src, alt, thumbnail and caption, built by almadarJson with formatFieldValue. ifEmpty takes a lambda, so the entity path only runs when needed.

The lightbox index is state holding an optional Int, null when closed. Actions are filtered to those with an event, and title and upload flags are read.

```mermaid
flowchart LR
A[items prop] --> C[items]
B[entity rows] --> C
C --> D[chunked by columns]
```

## States and header
Lines: 63-88
If loading, error or empty, the matching state renderer is drawn: LoadingStateRenderer, ErrorStateRenderer or EmptyStateRenderer, with no event handler. Otherwise a Column shows a header FlowRow with the title, an Upload button sending the media upload event, and one ghost button per action. A badge shows how many items are selected when selection is on.

## The grid and selection
Lines: 89-134
items.chunked splits the list into rows of the column count. Each cell is a Box with weight one and the aspect ratio, clipped and bordered, with the border coloured primary when chosen. The pick lambda does two things: when selectable it computes the next selection set by adding or removing the id and sends the selection event with the new array; otherwise it opens the lightbox at that index. It always sends the media select event with the row.

Each cell shows ImageRenderer with the thumbnail or source, an optional caption bar over a scrim colour and a check badge when chosen. repeat fills empty spots in the last row with weighted spacers.

```mermaid
sequenceDiagram
User->>Cell: tap
Cell->>onEvent: SELECTION_CHANGE or open lightbox
Cell->>onEvent: MEDIA_SELECT_EVENT
```

## Lightbox
Lines: 135-147
When the lightbox index is not null, LightboxRenderer is drawn with all the images, the current index, an open flag and a local close action. Its callback sets the index back to null, so closing stays on the device. The shell resolves this renderer by pattern name; the image, lightbox and state renderers are defined in sibling files.

```mermaid
stateDiagram-v2
Closed --> Open : tap image
Open --> Closed : close
```
