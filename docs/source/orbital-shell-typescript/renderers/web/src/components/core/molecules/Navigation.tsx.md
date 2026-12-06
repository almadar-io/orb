## What this file is for
Lines: 1-20

This file defines the Navigation component, a row or column of buttons with icons, badges and optional drop-down sub menus. It sits among the web renderer's molecules. The header comment calls it an organism, but it composes the Menu molecule from a sibling file, the LoadingState and ErrorState molecules, and the Button, Badge and Box atoms.

Imports of types use import type, so they are erased at compile time. domPassthrough and cn are helpers from the shared core barrel: the first filters props down to safe DOM attributes, the second joins class names.

## The data types
Lines: 21-92

NavigationItem is an interface describing one entry: a required id and label, and optional icon, badge, href, onClick, isActive, disabled and subMenu. The subMenu field is an array of NavigationItem, so the interface refers to itself. A recursive type like this lets menus nest to any depth at the type level.

The badge is typed string or number, a union. IconInput is defined elsewhere in the core package.

NavigationProps extends A11yProps and adds items, an orientation that is either horizontal or vertical, className, isLoading and an error that may be a UiError or null.

```mermaid
classDiagram
NavigationProps --> NavigationItem : items
NavigationItem --> NavigationItem : subMenu
NavigationProps <|-- A11yProps
```

## Rendering one item
Lines: 93-158

Navigation is a React.FC with destructured props, with defaults for orientation and isLoading. Inside it defines renderNavigationItem, a closure over orientation. A closure is a function that keeps access to variables from the scope where it was written.

When the item has a sub menu, the function maps subMenu into MenuItem objects, copying only the fields Menu needs, and returns a Menu. The non-null assertion item.subMenu! tells the compiler the value exists, which is safe because the caller already checked. The trigger is a Button whose variant is primary when active and ghost otherwise. The aria-current attribute is set to page for the active item and undefined otherwise, and React omits attributes that are undefined. Dropdown position depends on orientation.

For a plain item, a Button is returned with href, onClick and disabled. When a badge is present, it is absolutely positioned at the top right. The check compares with undefined so that a badge of zero still shows.

```mermaid
flowchart LR
A[renderNavigationItem] -->|hasSubMenu| B[Menu]
A -->|plain item| C[Button]
B --> D[Badge]
C --> D
```

## The component output and use in the crate
Lines: 159-178

The returned Box renders as a nav element through the as prop. The rest props go through domPassthrough, and aria-busy is set only while loading, using the idiom isLoading or undefined. Classes pick flex direction from orientation, and drop the layout classes while loading or in error.

The children are a nested conditional: LoadingState while loading, ErrorState with role alert on error, otherwise the items are mapped and each one's sub menu presence is computed with a double negation.

Navigation.displayName is set for developer tools. Which pages mount Navigation is defined elsewhere; in this file it is a props-driven component that accepts callbacks and never reads the event bus.
