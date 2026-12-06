## What this file is for
Lines: 1-31
This file defines ActionTile, a draggable tile for the Sequencer tier, aimed at ages five to eight. The header says kids drag these from the ActionPalette into SequenceBar slots, and that the tile writes SlotItemData into the drag data so the TraitSlot can read it.

Imports are the shared core pieces Box, Typography, cn, domPassthrough and useTranslate, React with useCallback, A11yProps from core and the SlotItemData type from TraitSlot. ActionTileProps lists action, size, disabled, categoryColors and className on top of the aria attributes.

```mermaid
flowchart LR
A[ActionTile] --> B[handleDragStart]
B --> C[dataTransfer]
C --> D[TraitSlot]
E[SlotItemData] --> A
```

## Constants
Lines: 33-39
DRAG_MIME is a custom media type string, application/x-almadar-slot-item. A custom type means a drop target can tell this payload from files or text. SIZE_CONFIG is an object with padding, icon and text classes for sm, md and lg.

## The component
Lines: 41-60
The function calls useTranslate without using its result, and a comment says it is there for i18n readiness because all visible text is data driven. It picks the size config and looks up a category colour with optional chaining.

handleDragStart is a useCallback with dependencies action and disabled. If disabled it calls preventDefault on the event and stops, which cancels the drag. Otherwise it serializes the action with JSON.stringify into the dataTransfer under the custom type and sets effectAllowed to copy, so the tile is not removed from the palette when dropped.

```mermaid
sequenceDiagram
User->>ActionTile: starts drag
ActionTile->>dataTransfer: setData with JSON
ActionTile->>dataTransfer: effectAllowed copy
```

## Rendering
Lines: 62-97
A flex Box is draggable only when not disabled. Disabled tiles get a faded and not-allowed look. Enabled tiles get a grab cursor and hover effects. When a category colour exists and the tile is enabled, inline style overrides the background and border. Inside, an image from iconUrl shows when present, else a Typography with an emoji, falling back to a four-pointed star escape. The name sits under it. The file ends with a displayName and a default export.

## How the crate uses it
Lines: 95-97
ActionPalette, the previous file in this folder, renders one tile per action. The drop side is in TraitSlot, defined elsewhere, which parses the payload under the same type string, though this file does not show that code.
