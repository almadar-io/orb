## What this file is for
Lines: 1-45
DrawerSlot wraps the content of a drawer slot in a real Drawer component. Pages driven by traits use it to show drawer content produced by render_ui effects. The header lists what it does: it opens automatically when there is content, dispatches CLOSE and CANCEL events when closed, takes a title from a Form or DetailPanel child, and has a configurable position and size.

Imports are the Drawer molecule with its position and size types, the event bus hook, an optional entity schema context hook, the RenderSlotProvider, and the UiError type. ComponentWithTitle is a small local interface used to read a title.

DrawerSlotProps has children, a title override, position, size, a className, loading and error state, an entity name and a source trait name for qualified event emission. This component does not use the loading, error or entity props.

## Title extraction
Lines: 47-59
extractTitle checks that the children are a single valid React element with isValidElement, which is a type guard. It then reads the props as ComponentWithTitle and returns the title when it is a string, otherwise undefined. A child that is an array or text gives no title.

## The component
Lines: 61-109
DrawerSlot has defaults of right for the position and md for the size. It reads the event bus and the optional schema context. The hook name ends with Optional, which means it returns null instead of throwing when no provider exists. The drawer is open when the children are truthy, because Boolean of a node is false for null and undefined.

handleClose builds an event prefix. When a source trait is given and the schema context knows which orbital owns that trait, the prefix is UI plus the orbital name, a dot, the trait name and a dot. Otherwise it is UI alone. It then emits CLOSE and CANCEL under that prefix. This is how a close reaches the right trait when several traits exist.

If the drawer is not open the component returns null. Otherwise it renders Drawer with the title, position and width taken from size, and wraps the children in a RenderSlotProvider with the slot name drawer, so descendants know where they render.

```mermaid
sequenceDiagram
User->>Drawer: close
Drawer->>DrawerSlot: onClose
DrawerSlot->>EventBus: UI orbital.trait.CLOSE
DrawerSlot->>EventBus: UI orbital.trait.CANCEL
```

## How the crate uses it
Lines: 109-109
The component has a displayName. A slot renderer elsewhere in the shell is what passes it the children and trait name; this file does not show that code.
