## What this file is for
Lines: 1-23

This file defines AvlSlotMap, an SVG sketch of a page layout that shows named slots such as header, main and modal as labeled rectangles inside a page frame. It sits in the avl molecules folder of the web renderer and has only React and the useTranslate hook as imports.

AvlSlotMapSlot has a name and optional x, y, width and height, which the comment calls manual overrides. AvlSlotMapProps has the slots, an optional page width and height, a className, a color and an animated flag.

## Slot presets and resolution
Lines: 24-64

SLOT_PRESETS is a Record from string to a rectangle, and it holds known slot names for a standard 360 by 256 content area: header, main, sidebar, modal, drawer, toast, footer, center, hud-top and hud-bottom. Record is a TypeScript utility type for an object with a given key and value type.

resolveSlot takes a slot and a fallback index and returns Required of the slot type, which makes every optional field mandatory. There are three cases. If all four coordinates are given, the slot is returned after a type assertion to Required, which is safe because the check just before proved it. If the name is in the presets, a new object takes each field from the slot, or from the preset through the nullish operator when the slot leaves it out. Otherwise, an unknown slot is placed in a two column grid: the column is the index modulo two, the row is the index divided by two and rounded down.

```mermaid
flowchart LR
A[Slot] --> B{All coordinates}
B -->|yes| C[Use as given]
B -->|no| D{Known name}
D -->|yes| E[Preset]
D -->|no| F[Grid cell]
```

## The component
Lines: 66-93

AvlSlotMap is a React.FC with defaults of 360 by 280 for the page, the primary color variable and no animation. It centers the frame in a 600 by 400 view box by computing the offsets ox and oy. A local counter unknownIdx runs during the map call over the slots. A slot is unknown when it is not a preset and lacks x or y, and only unknown slots advance the counter, so they fill grid cells in order. This is a side effect inside map on a local variable, which is fine because it is rebuilt on every render.

When animated is true a style element defines the pulse keyframes.

## Drawing the page
Lines: 95-183

The frame is an unfilled rounded rectangle. A tinted title bar rect is drawn at the top with a translated title text. Then each resolved slot is drawn. Overlays are the names modal, drawer and toast, found with an array includes call. An overlay gets a faint offset shadow rectangle first. The slot rect is filled with the surface color and a dashed border for overlays, or with a faint tint for ordinary slots, and slot y positions are shifted down by the title bar height of 24. If animated, a CSS animation is attached through the style prop. The slot name is centered, with an overlay suffix from the translation function for overlays. The key on each group is the slot name.

The last line sets displayName.

## How the crate uses it
Lines: 182-182

The file exports the slot type, the props and the component. Which pages or docs use the map is defined elsewhere.
