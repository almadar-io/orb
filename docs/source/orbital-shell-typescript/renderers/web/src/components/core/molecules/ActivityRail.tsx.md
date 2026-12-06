## What this file is for
Lines: 1-46
ActivityRail is the far-left rail of a workspace. On desktop it is a narrow column of icon buttons. Inside the compact variant of DockLayout, used on phones and tablets, the same items become labelled menu rows. The header comment says choosing an item shows its panel in the drawer, or closes the menu if the item opens no panel, such as a tab or dialog. It emits UI:{onChange} with an id.

The imports bring in layout and form atoms from the core barrel (Box, Button, Icon, VStack), the sibling IconButton, and useDockLayout from the layout organism. The IconInput type with the inline type modifier on the Icon import is erased at compile time.

ActivityRailItem has an id, an icon, a label and an optional opensPanel, documented with the default true. ActivityRailProps takes a readonly array of items, the active id, an onChange of type EventEmit with an id payload, an onSelect callback for React hosts, an optional footer node, two test id props, and a className. The readonly array type prevents the component from mutating the caller's list.

```mermaid
classDiagram
ActivityRailProps --> ActivityRailItem : items
ActivityRailProps --> EventEmit : onChange
ActivityRail --> ActivityRailProps
```

## The component and the shared pick function
Lines: 48-55
ActivityRail is declared as a plain function, with its return type React.ReactElement written out. It calls useDockLayout and reads three values: compact, showPanel and closeMenu. useDockLayout is defined in the DockLayout file, not here. It also gets the event bus.

pick is a small closure that does the two things a selection means. If onChange is set it emits the bus event named UI: plus the onChange name with the id, and then it calls onSelect through optional chaining. A caller can use either path or both.

## The compact variant
Lines: 56-79
When compact is true, the component returns a full-width VStack of Buttons. Each button is primary when its id matches active, and ghost otherwise, with aria-pressed set to the same comparison so assistive tools can read the selected row. The click handler first picks the item, then branches: if opensPanel is explicitly false it closes the menu, otherwise it shows the panel. Comparing against false rather than testing truthiness is what lets the default of true apply when the field is missing. The footer renders last.

## The desktop variant
Lines: 81-104
For the desktop it returns a Box with a surface background, a fixed width and a column layout that pushes the footer to the bottom with justify-between. The items render as IconButton elements with the icon, a label that supplies the name and tooltip, and the same pressed logic. The data-testid of each item comes from itemTestId?.(item.id), optional call syntax that yields undefined when the function is not supplied.

```mermaid
sequenceDiagram
participant U as User
participant R as ActivityRail
participant B as EventBus
U->>R: click item
R->>B: emit UI:onChange id
R->>R: onSelect id
R->>R: showPanel or closeMenu
```

## How the rest of the crate uses it
Lines: 102-104
displayName is set and the component is exported both by name and as the default export, so either import style works. DockLayout provides the compact context that this component reads, and workspaces place the rail at the left edge. How a trait listens to the emitted id is defined elsewhere.
