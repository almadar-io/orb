## What this file is for
Lines: 1-18
time_slot_cell.kt defines TimeSlotCellRenderer, the Compose function for the time-slot-cell pattern, one row of a day schedule, showing a time label and holding content such as an appointment. It can be occupied and clickable. It is in generated.patterns.core under atoms. Imports add background, clickable, Color and Role. The signature is the shared one.

## Reading props and the cell modifier
Lines: 19-37
The function reads the palette, the time string, the isOccupied flag and the onClick event name. cell is a var Modifier that fills the width, has a minimum height from the density table's rowHeightNormal, and is tinted with the muted color at thirty percent opacity when occupied and transparent otherwise.

If a click event exists, cell gains clickable with the Button role and an onClickLabel set to the time. Its click sends the event with eventEnvelope and a payload object holding the time string, so the app knows which slot was tapped. A verification tag is added through almadarActionId.

```mermaid
flowchart LR
A[isOccupied] --> B[cell tint]
C[onClick] --> D[clickable and tag]
B --> E[cell modifier]
D --> E
```

## Drawing
Lines: 38-44
A Box carries the aria label, which defaults to the time, with propagateMinConstraints. A Column with the cell modifier and xs padding draws the time in the xs size, in the muted foreground color when occupied and the foreground color otherwise, then draws each child at full width through RenderChild.

```mermaid
sequenceDiagram
participant User
participant Cell as TimeSlotCell
participant App as onEvent
User->>Cell: tap
Cell->>App: onClick with time
```

The registry maps time-slot-cell here, and a calendar grid pattern elsewhere in the crate composes it with DayCellRenderer.
