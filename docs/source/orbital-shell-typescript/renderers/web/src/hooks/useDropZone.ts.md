## What this file is for
Lines: 1-42
This file defines useDropZone, the generic drop target half of the HTML5 drag and drop pair. It parses the structured payload from dataTransfer, validates it against an accepts filter, and calls onDrop with the typed payload and the mouse position. The header states an event contract: it emits UI:DROP with the kind, the data and the x and y position, in addition to calling the callback.

It starts with use client and imports React hooks, the FieldValue type, useEventBus from the core folder, and ALMADAR_DND_MIME and the DraggablePayload type from the useDraggable file. The inline type modifier in the import list marks the second name as a type only.

UseDropZoneOptions has an accepts array typed by indexed access as the kind field of DraggablePayload, so it follows that union automatically. It also has an onDrop callback and a disabled flag. UseDropZoneResult has dropProps with dragover, dragleave and drop handlers, and an isOver flag.

## Helpers
Lines: 44-66
parsePayload reads the MIME data in a try block and returns null for empty data, parse failures and shapes with no string kind or no data. The parsed value is typed loosely with optional fields and then cast to DraggablePayload after the checks. hasAlmadarPayload reads only the types list, because the comment notes that browsers restrict getData during dragover and allow only a check that the MIME type is present.

```mermaid
flowchart LR
A[dragover] --> B[hasAlmadarPayload]
C[drop] --> D[parsePayload]
D --> E[accepts check]
```

## The hook
Lines: 68-123
useDropZone destructures options with disabled defaulting to false, holds isOver in state and reads the bus. handleDragOver returns for a disabled zone or foreign data, otherwise prevents default, which is what tells the browser the zone is a valid target, sets the drop effect to copy and marks isOver. handleDragLeave clears it. handleDrop prevents default, clears the flag, and returns if disabled, if parsing fails or if the kind is not in accepts. It then builds a position from the client coordinates, calls onDrop and emits UI:DROP on the bus with the payload fields and the position spread in. dropProps is memoised and the hook returns it with isOver.

```mermaid
sequenceDiagram
participant B as Browser
participant H as useDropZone
participant C as onDrop
participant E as Event bus
B->>H: drop event
H->>C: payload and position
H->>E: emit UI DROP
```

The hooks barrel re-exports the hook and its types, and drop target components elsewhere in the renderer use it.
