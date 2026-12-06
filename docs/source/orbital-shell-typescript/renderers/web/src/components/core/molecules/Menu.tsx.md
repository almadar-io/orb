## What this file is for
Lines: 1-30

Menu is a React molecule in the web renderer of the TypeScript shell. It is a dropdown menu with items, icons, dividers and sub menus, drawn in a portal and positioned from the trigger's rectangle. DocumentPanel, earlier in this folder, uses it for its overflow menu.

The imports bring in the event bus, translation and navigation stack hooks, followHref, a tap reveal hook for touch, a dialog behavior hook, ThemedPortal and the atoms. TRIGGER_CONTROL_SELECTOR is a CSS selector string that matches anything focusable, such as buttons, links with an href, inputs and elements with a non negative tab index. It is used later to find a control inside a wrapped trigger.

## Item and position types
Lines: 31-100

MenuItem is an interface with many optional fields. The type field is item or divider, so a divider is an item whose type says so. The others are an id, a required label, a description, an icon, a badge, disabled, a title tooltip, an onClick, an event key, an href, a download url, a variant of default or danger, and a nested subMenu array of the same type, which makes the type recursive. The comment on event explains the rule of one firing path: when onClick is set it owns the firing, and the event then only names the item, for example for its test id.

MenuPosition is a union of eight position strings. MenuTriggerProps is a private interface for the props that the menu injects into its trigger with React.cloneElement, and its comment says that typing the clone target like this avoids any and unknown. MenuProps extends A11yProps with the trigger node, the items, a position, a className, and header and footer slots.

```mermaid
classDiagram
MenuProps --> MenuItem : items
MenuItem --> MenuItem : subMenu
MenuProps --> MenuPosition : position
```

## Helper functions
Lines: 101-172

MENU_GAP is the space between the trigger and the panel. MenuFocusTarget is a union of first, last, next and prev. focusMenuItem collects the menu's own items with a querySelectorAll that uses the scope pseudo class, so a sub menu's items are not included, finds the index of the focused element and computes the target index. Next and previous wrap around with the remainder operator, and adding the length before the remainder avoids a negative number. MENU_NAV_KEYS is a Record from key names to focus targets.

downloadItemUrl creates a temporary anchor with a download attribute, clicks it and removes it. For a data URL it names the file from the label, and otherwise from the last path segment. computeMenuStyle returns fixed viewport coordinates from the trigger's DOMRect and the position: top positions place the panel above and shift it up by its own height with a transform, and right or end positions anchor to the right edge by using the window width minus the trigger's right edge. menuContainerStyles is a class string built once with cn.

## Sub menus and item text
Lines: 173-311

SubMenu is a component that draws a nested menu in a portal next to the item row. It keeps the row rectangle in state, set by an effect from the row element, and focuses its first item when asked. Nothing renders until the rectangle is known. In a right to left layout it anchors to the left of the row and uses the other arrow key to go back. Its key handler moves focus with the arrows and closes on the back key or Escape, stopping propagation so the parent menu does not also react.

Each sub menu item is a Box rendered as a button with the menuitem role. A click follows the single firing path: emit the event only when there is no onClick, download a url, follow an href through the navigation stack, call onClick, and then close the whole menu through onActivate. Danger items get an error colored border and icon. The id is the given one or built from the label and index with replace and a regular expression.

MenuItemText shows the label alone, or the label above a quieter description line.

## The menu row
Lines: 312-425

MenuItemRow draws one row of the main menu. A comment explains the touch problem: sub menus open on hover, which never fires on touch, so a tap opens it through the same openSubMenu function by way of the useTapReveal hook. The hook returns trigger props, and only the pointer down handler is used, only when the row has a sub menu.

The row is a button with aria-haspopup and aria-expanded set only for rows with a sub menu. The open key depends on the direction. Hover opens the sub menu through onMouseEnter. The right part shows an icon, the text, a badge and a chevron that mirrors in right to left layouts. When the sub menu is open, a SubMenu is rendered with callbacks that close it and return focus to the row.

```mermaid
stateDiagram-v2
Closed --> Hovered : mouse enter
Closed --> Tapped : tap reveal
Hovered --> SubOpen : openSubMenu
Tapped --> SubOpen : openSubMenu
SubOpen --> Closed : Escape or back key
```

## The Menu component state
Lines: 426-566

Menu destructures its props with a default position of bottom-left. It holds several pieces of state: whether it is open, the active sub menu id and element, whether the sub menu should take focus, and the trigger rectangle. Several refs hold the trigger element, the control inside a wrapped trigger, the element to return focus to, and the menu panel. The comment explains that the inner control is kept in a ref and only a boolean in state, so a new node never re-renders the menu.

The functions handleToggle, handleItemClick, openSubMenu, closeSubMenu, closeMenu and openMenu change that state. handleItemClick opens a sub menu for an item with children, and otherwise runs the one firing path and closes. useDialogBehavior, defined elsewhere, handles Escape and returns focus, in a non modal mode. An effect moves focus to the first item when the panel first mounts. The trigger key handler opens the menu with the arrow keys.

A useLayoutEffect, which runs before paint, finds a focusable control inside a wrapped trigger and sets the aria-haspopup, aria-expanded and aria-controls attributes on it directly. Another effect adds a mousedown listener on the document to close the menu on an outside click, and removes it in its cleanup.

## The trigger, the panel and use
Lines: 567-686

rtlMirror is a Record that swaps left and right positions, and the effective position uses it when the direction is right to left. The trigger element has two forms. A valid React element is cloned with a ref, a click handler, a key handler and the aria props, typed with MenuTriggerProps. Anything else, such as a string or an array of elements, is wrapped in a span Box that carries the handlers, since the comment says cloning onto a Typography silently dropped the handlers. A string or number is shown with Typography, and the wrapper takes the button role only when there is no inner control.

renderMenuItems maps the items to dividers or MenuItemRow components. The panel is a fixed positioned div with the menu role, an id, a key handler for navigation and Tab to close, optional header and footer slots, and the items. It is rendered through ThemedPortal, so that no ancestor transform traps it. The component returns the trigger and the portaled panel, and sets displayName.

DocumentPanel imports this component. The hooks for dialog behavior and tap reveal are defined elsewhere in the renderer core.
