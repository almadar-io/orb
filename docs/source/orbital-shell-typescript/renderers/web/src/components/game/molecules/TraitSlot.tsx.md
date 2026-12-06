## What this file is for
Lines: 1-33
This file defines TraitSlot, a generic equippable slot with drag and drop. The header says it shows a TraitStateViewer tooltip on hover for equipped items, and lists three game tiers that use it: action slots in the sequence bar, rule slots on world objects and transition slots on state nodes.

The header also sorts state into three kinds in what it calls closed circuit compliant terms: data such as the item, slot number, lock and feedback arrive as props, hover and drag-over are local interface state, and events go out through the event bus. Local state is only for rendering. It imports hooks from React and from the core folder, including pressableProps, a helper that makes a box behave like a button, and the TraitStateViewer component from the sibling file.

```mermaid
flowchart LR
A[TraitSlot] --> B[TraitStateViewer]
A --> C[useEventBus]
D[ActionTile] -.->|drag| A
E[SequenceBar] --> A
```

## Types
Lines: 38-112
SlotItemData is a type alias with id, name, category, optional description, an emoji icon, an Asset icon that takes precedence, and an optional state machine definition used for the tooltip. The doc comment above TraitSlotProps lists the events the slot emits, CLICK and REMOVE.

TraitSlotProps extends the aria attributes minus A11yProps and A11yProps. It has the slot number, item, locked, lockLabel, emptyLabel and removeLabel, selected, size, showTooltip, colours, a tooltip frame, className, loading and error, then the drag fields onItemDrop, draggable and onDragStart, feedback of correct, wrong or null, two callbacks, and three declarative events typed with EventEmit and small payloads. JSDoc tags such as offByDefault mark props the pattern tools should not enable by default.

## Constants and state
Lines: 118-165
SIZE_CONFIG gives the box size, icon size and font class for each size, with as const on the class strings so they keep literal types. DRAG_MIME is the same custom media type string that ActionTile writes, so the two files agree on the payload. The component takes emit from useEventBus.

Two booleans of local state track hover and drag-over, and a ref gives the DOM node for tooltip placement. isEmpty is true when no item is equipped. The category colour comes from the colour map indexed by the item's category, or null.

## Handlers
Lines: 167-225
handleClick ignores locked slots, emits the click event with the slot number and calls the callback. handleRemove stops propagation so a click on the little cross does not also click the slot, then emits and calls the callback.

For dragging out, handleDragStart returns unless an item exists and dragging is allowed, writes the JSON of the item under DRAG_MIME, sets effectAllowed to move and calls the callback. For dropping in, handleDragOver only reacts if the slot is open, has a drop handler or event, and the types list of the drag includes the custom type. It calls preventDefault, which is how a browser is told that this element accepts a drop, picks copy or move depending on the source, and sets the drag-over flag. handleDragLeave clears it.

handleDrop prevents default, clears the flag, reads the raw text, and parses it in a try block with an empty catch that ignores malformed data. The parsed value is asserted as SlotItemData. It emits the drop event with the item id and calls onItemDrop. All of them are memoised with useCallback.

```mermaid
sequenceDiagram
ActionTile->>TraitSlot: dragover with custom MIME
TraitSlot->>TraitSlot: preventDefault and set isDragOver
ActionTile->>TraitSlot: drop
TraitSlot->>EventBus: UI drop event with itemId
```

## Tooltip and default machine
Lines: 227-252
getTooltipStyle reads the slot's bounding rectangle and returns fixed position styles that centre the tooltip above the slot with a high z-index. It returns an empty object when the ref is empty. A fixed position avoids clipping by overflow containers.

itemMachine is the item's own state machine, or when there is an item but no machine, a default three-state one with idle, active and done and two transitions, using the item name and description. Otherwise null. The type of the variable is the definition type or null.

## Rendering
Lines: 254-352
The outer Box has a ref, flex display, relative position and a long class list built with cn from the combination of locked, empty, selected, drag-over and feedback conditions, choosing rings, dashed borders and scale. Inline style sets the size, background and border colour, where feedback colours override the category colour. pressableProps makes it keyboard friendly when a click handler exists. The aria-label is a prop, else the item name, else the empty label. Mouse and drag events are wired.

Inside, three cases appear through nested conditionals. A locked slot shows a lock character and a label. An empty slot shows a plus sign. A filled slot shows an image or emoji, and a small remove button when removal is possible. A badge with the slot number is always shown at a corner.

## Tooltip rendering and use
Lines: 353-388
When showTooltip is on, the slot is hovered, and an item and a machine exist, a Box renders the name, the description and a compact TraitStateViewer, using fixed position style from getTooltipStyle. A frame image can replace the border using the CSS border-image property. A small triangle is drawn with border classes. The file ends with a displayName and a default export.

SequenceBar, defined in the sibling file, creates one slot per position, and ActionTile creates the data that is dropped. The state viewer used for the tooltip is defined in the next file.
