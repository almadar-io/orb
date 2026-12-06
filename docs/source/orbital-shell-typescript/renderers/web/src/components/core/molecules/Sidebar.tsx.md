## What this file is for
Lines: 1-33

This file defines Sidebar, a vertical navigation panel with a logo, a list of items, a user section and a collapse button. The header lists three events: one when the collapse state changes, one when the close button is clicked on mobile, and one when the logo is clicked. It sits in the web renderer's molecules folder and uses the Badge, Button, Box, Icon and Typography atoms, a few lucide-react icons, and the pressableProps and domPassthrough helpers.

The comment on the imports explains a typing decision: Sidebar is a pure navigation primitive and does not extend EntityDisplayProps, because its items carry React nodes and callbacks that do not fit the primitive-field shape of an entity row.

## Types
Lines: 34-92

SidebarItem has an id, a label, an optional icon, badge, href, click handler and active flag, and a deprecated isActive flag. The subItems field makes the type recursive, though this file does not render sub items. The at-deprecated tag in the comment tells tools to flag uses of isActive.

SidebarProps extends A11yProps. Beyond the usual className, isLoading and error fields, it has logo, logoSrc typed AssetUrl from the core package, brandName, items, userSection, footerContent, a controlled collapsed flag, a defaultCollapsed flag, and three event props typed EventEmit. The collapse event carries a collapsed boolean, and the other two carry empty payloads.

```mermaid
classDiagram
SidebarItem --> SidebarItem : subItems
SidebarProps --> SidebarItem : items
SidebarProps <|-- A11yProps
```

## One navigation item
Lines: 93-154

SidebarNavItem is a private component taking an item and the collapsed flag. It resolves the active state with the nullish operator, preferring active and falling back to the deprecated isActive.

It renders a ghost Button with the href and click handler. The classes join arrays, one for the active look with a small shift and elevation, and one for the idle and hover look. The translate-x shift has an rtl variant that flips direction. The icon may be a name string or a component, so a typeof check picks the name prop or the icon prop. When the sidebar is expanded, the label and an optional badge are shown. When it is collapsed, only the icon remains, and a tooltip Box that appears on hover shows the label. The tooltip uses start-full and ms-2, logical properties that follow text direction. aria-current is page for the active item.

## The Sidebar component
Lines: 155-198

Sidebar destructures its props, with brandName defaulting to KFlow. It takes emit from the event bus. internalCollapsed holds uncontrolled state, and collapsed picks the controlled prop when it is defined, which is the standard controlled and uncontrolled pattern.

handleToggle computes the new value, updates internal state only when uncontrolled, and emits the collapse event with the new flag. Here emit is called with the event key directly and not with a UI: prefix, unlike most molecules in this folder. handleClose and handleLogoClick emit their events with empty payloads. Each is a useCallback with its dependency list.

```mermaid
stateDiagram-v2
[*] --> internalCollapsed : defaultCollapsed
internalCollapsed --> collapsed : handleToggle
collapsed --> internalCollapsed : handleToggle
```

## Layout and the crate
Lines: 199-320

The root is an aside Box whose width is 20 when collapsed and 64 when expanded, with a transition. The header holds the brand area, which is made clickable with pressableProps only when a logo click event exists, then the collapse button, shown on large screens, and the optional mobile close button.

The logo is chosen with nested ternaries: a string logo becomes an img, any other logo node is rendered as is, a logoSrc becomes an img, and otherwise a letter badge is drawn. The brand name shows only when expanded.

The navigation area maps items to SidebarNavItem, keyed by id. The footer appears when there is footer content or a user section, and, when collapsed, adds a small expand button for narrow screens.

Sidebar and the SidebarItem and SidebarProps types are exported. Which layout mounts it is defined elsewhere.

```mermaid
flowchart TD
A[Sidebar] --> B[logo]
A --> C[SidebarNavItem]
A --> D[userSection]
A --> E[footerContent]
```
