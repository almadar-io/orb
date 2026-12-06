## What this file is for
Lines: 1-45

This file defines TopNavItem, one entry of a horizontal top navigation bar. The header says it is shared by the Header component and by DashboardLayout's top navigation mode. A plain item follows its href, which may be an in-app path through the navigation stack, a hash anchor or an absolute URL, as handled by a helper named followHref in the shared core. An item with children renders a dropdown, and the parent reads as active when it or one of its children is the active page.

The file imports the navigation stack hook, followHref, the Icon, Box, Button, Badge and Typography atoms and the cn class joiner.

TopNavItemData is an interface with a label and optional href, icon, badge, active flag, onClick and children. The children field is an array of the same type, a recursive shape, though this file renders only one level of dropdown. TopNavItemProps extends A11yProps with the item, an activeHref, a tone of solid or soft, and className. The comments explain the tones: solid fills with the primary color for a dashboard bar and soft tints it for a site header.

```mermaid
classDiagram
TopNavItemData --> TopNavItemData : children
TopNavItemProps --> TopNavItemData : item
TopNavItemProps <|-- A11yProps
```

## Active state and links
Lines: 46-72

ItemIcon is a small helper component that draws an Icon, choosing between the name prop for a string and the icon prop for a component. TopNavItem is a function declaration with a destructured parameter and an explicit React.ReactElement return type.

The component reads the navigation stack and keeps an open flag for the dropdown. children defaults to an empty array with the nullish operator, and hasChildren is computed. isActive is true when the item is marked active, when its href equals activeHref, or when any child is active by the same two rules. Array.prototype.some returns true as soon as one child matches. The comparisons check that href is not undefined first, so two items without hrefs never match each other.

follow takes a target item and prefers its own onClick, then follows its href through followHref with the nav stack. triggerClass builds the shared button classes with cn, picking the active look from the tone, and the idle look otherwise.

## Content and the plain item
Lines: 73-102

content is a fragment with the optional icon, the label as an inherited-color Typography span, and an optional Badge whose variant changes when active. It is built once and reused by the trigger and by the plain buttons.

When there are no children, the component returns a Button. An item that has an href and no own onClick renders as a link Button with the href, aria-current set to page when active, a data-active attribute and the classes. The expression current or rest aria-current falls back to a passed attribute when the item is not active. Otherwise it renders a Button whose click calls follow.

## The dropdown
Lines: 103-160

An item with children renders a relative Box holding a trigger Button, with aria-expanded, aria-haspopup menu and a rotating chevron, and a click handler that flips the open flag.

When open, a transparent fixed Box covers the whole screen, so a click anywhere outside closes the menu, and a menu Box with role menu is positioned under the trigger using logical start. Each child is a Button with role menuitem. Its active state is computed by the same rule as the parent. Clicking it closes the menu and follows the child. The key is the href, or the label if there is none. Each child shows an optional icon, the label and an optional badge.

```mermaid
flowchart LR
A[TopNavItem] --> B[hasChildren]
B --> C[Button]
C --> D[follow]
D --> E[followHref]
```

TopNavItem is exported by name with a displayName. Header and DashboardLayout, which use it, are defined elsewhere.
