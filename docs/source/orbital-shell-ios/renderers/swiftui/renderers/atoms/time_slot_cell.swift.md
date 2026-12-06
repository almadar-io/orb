## What this file is for
Lines: 1-10
This file renders the time-slot-cell pattern, one slot in a day schedule that can hold children and be tapped. It is in the atoms tier of the iOS SwiftUI renderers. TimeSlotCellAtomView holds props and onEvent and reads the theme.

## The body
Lines: 11-31
The body reads the time label, the onClick event name and the isOccupied flag. The cell is a VStack that renders AtomChildren, framed to full width with a minimum height from the theme's rowHeightSpacious plus space3, padded, and given a muted background at 0.3 opacity when occupied, or a clear one. A rectangular content shape makes the whole cell tappable.

If no click event is named, the cell is one accessibility container labeled by aria-label or the time. Otherwise it is wrapped in a plain Button that sends the event with an envelope whose payload holds the time string, so the host knows which slot was chosen. atomAction tags it for the verifier.

```mermaid
flowchart LR
A[TimeSlotCellAtomView] --> B[AtomChildren]
A -->|onClick| C[Button]
C --> D[time payload]
```

## The renderer
Lines: 33-40
TimeSlotCellRenderer wraps the view in AnyView and CorePatternRegistry stores it under time-slot-cell. Calendar and schedule renderers elsewhere in the shell place these cells in a grid.

```mermaid
sequenceDiagram
participant User
participant Cell as TimeSlotCellAtomView
participant Host as onEvent
User->>Cell: tap
Cell->>Host: onClick with time
```
