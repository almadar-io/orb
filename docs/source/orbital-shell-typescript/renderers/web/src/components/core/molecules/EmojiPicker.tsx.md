## What this file is for
Lines: 1-22

EmojiPicker is a React molecule in the web renderer of the TypeScript shell. It is a trigger button that opens a popover holding a searchable grid of emoji. The header says it is built from GridPicker and Popover, and that picking an emoji emits an event on the event bus and closes the panel, in the same declarative style as other table and list components.

The imports bring in EventEmit and A11yProps from the core package, and EmojiPickPayload from the core patterns entry point. That payload type is defined elsewhere. The sibling GridPicker and Popover supply the grid and the floating panel.

## A lazily loaded module cache
Lines: 23-34

emojiItems is a module level variable that starts undefined. loadEmojiItems returns a Promise of the item list. If the cache is filled it returns Promise.resolve of it, otherwise it uses a dynamic import of the emojiItems file and stores the result before returning it. A dynamic import splits that big file out of the main bundle, so the whole emoji set is only fetched the first time a picker opens.

The module variable is shared by every picker instance on the page, so the load happens once. The return type promises a PickerItem array in both branches.

```mermaid
sequenceDiagram
EmojiPicker->>Loader: open panel
Loader->>EmojiItems: dynamic import
EmojiItems->>Loader: EMOJI_ITEMS
Loader->>EmojiPicker: items cached
```

## Props
Lines: 35-62

EmojiPickerPosition is a union of top and bottom. EmojiPickerProps extends A11yProps and has pickEvent, typed as EventEmit of EmojiPickPayload, a position, a trigger icon, a trigger label and a className. The doc comments carry default tags such as top and smile.

## The component body
Lines: 63-95

The component destructures with defaults and keeps the rest. It uses the event bus and translation hooks, and the label falls back to a translated Add emoji text. Two useState calls hold the open flag and the items list, which starts from the cached list or an empty one.

The useEffect runs when the panel opens and the items are still empty. It sets a live flag, starts the load, and sets the items only if the flag is still true. The cleanup function flips the flag, which stops a late result from updating an unmounted component. The void keyword marks the promise as deliberately not awaited.

handlePick builds an EmojiPickPayload with the chosen glyph, emits UI followed by the pickEvent when one is configured, and then closes the panel.

## Rendering and use
Lines: 96-133

The return value is a Popover, opened by click, without an arrow, controlled by the open state and onOpenChange. Its content is a GridPicker with the items, the pick handler, a translated search placeholder, a thumbnail renderer that shows the glyph from the item id, a cell size of 32 and a fixed width class. The trigger child is a ghost Button with the icon, a label used for both aria-label and title, and a test id.

domPassthrough filters the leftover props before they go to the Popover. The component sets displayName at the end. It is used by composers and reaction bars in the renderer, and the programs that listen to the pick event are defined elsewhere.
