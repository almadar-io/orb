## What this file is for
Lines: 1-36

DockLayout is the app frame used by the studio. The header describes six regions: a far-left rail, a collapsible and resizable sidebar, a required main, a bottom panel, a slim status bar and a right secondary sidebar. Resizing is delegated to SplitPane, a sibling file, so this file contains no drag math. The sizes are ratios from zero to one hundred, not pixels, and they go straight to SplitPane.

On a narrow screen, below 1024 pixels, there is a compact variant: main fills the screen and a top bar opens the other regions as drawers. A rail can read a context, through a hook called useDockLayout, to draw itself as menu rows.

The imports are React with createContext, useContext and useState, layout primitives, SplitPane, IconButton, Drawer, the translation hook and useMediaQuery.

## Context and shared hooks
Lines: 38-108

DockLayoutContextValue is an interface with a compact flag and three functions: showPanel, closeMenu and showSecondary. DockLayoutContext is created with a default value of no-op functions, so a component outside a DockLayout still gets a valid value. useDockLayout is a hook that reads it with useContext.

COMPACT_MEDIA_QUERY is an exported string for the media query, and useCompactLayout passes it to useMediaQuery, so there is one threshold that every compact decision uses. The UISlotRenderer file imports this hook for its own dock slot.

Region is a union of three string literals. useCollapsed is a custom hook that returns a tuple of a boolean and a setter. It supports both controlled and uncontrolled use: if the host passes a value, it is used, and otherwise local state holds it. The setter calls the optional change callback with the optional call syntax, and updates local state only when uncontrolled. useRatio is simpler: it starts from the host's value, follows drags and reports changes.

TOGGLE_ICONS is a Record from Region to icon names and a tooltip position. PanelToggle is a small component that draws an IconButton whose icon, label and aria-expanded depend on the collapsed flag.

## Props and the entry component
Lines: 110-273

DockLayoutProps lists the six regions as React nodes with main required, size and minimum size props for each resizable region, controlled collapsed props with change callbacks marked with a notification tag in their doc comments, labels and icons for the compact variant, topBarActions, and class names for each region.

DockLayout destructures all of these and renames some, for example sidebarCollapsed becomes sidebarCollapsedProp. It computes the compact flag as the compact prop if given, else the viewport check, using the nullish coalescing operator. It then returns either CompactDock or DesktopDock and passes along only the props each needs, using an object spread for the desktop one. Splitting into two components means that each has its own hooks, so switching between them does not break the rules of hooks.

## The compact variant
Lines: 275-346

CompactDockProps is built with the Pick utility type, which selects some keys from DockLayoutProps, and an intersection that adds the a11y attributes. CompactDock keeps two states: which drawer is open, a union of left, secondary, bottom or null, and whether the left drawer shows the menu or the panel.

It builds a context value whose functions set those states and provides it through DockLayoutContext.Provider, so a rail can open its panel in the drawer. The left content is the rail when the view is the menu, and otherwise a back button and the sidebar.

The result is a column with a top bar when any region exists, holding a menu button, bottom panel and secondary buttons, and the host's own actions. Below it are main, the optional status bar, and up to three Drawers. Each drawer renders its content only while it is open, so closed regions do not stay mounted.

## The desktop variant
Lines: 348-508

DesktopDockProps is derived by Omit from the full props, removing the controlled collapsed names and compact, and adding the renamed fields. DesktopDock applies defaults for the ratios and minimum sizes in its parameter list and calls useCollapsed and useRatio for each of three regions.

sideGutter builds a narrow strip with a PanelToggle for a region. The main region is a Box. A comment explains that the children avoid h-full because a percentage height inside a flex-grown element collapses. centerRow is a horizontal SplitPane of main and the secondary sidebar when one exists, and otherwise just main. sidebarAndCenter wraps that in another SplitPane for the sidebar. The ratio for the right side is converted with 100 minus the ratio, because SplitPane's ratio describes its left pane.

A second comment explains an important choice: a region that exists keeps one SplitPane whether shown or collapsed, since swapping the container around main would remount it and restart whatever runs there, such as a guest program that would run its initial event again. A collapsed region simply renders nothing inside its pane.

The body puts the rail and the sidebar row side by side, a vertical SplitPane adds the bottom panel with its gutter, and the status bar sits under all of it. The whole tree is wrapped in the context provider with a constant desktop value. The file sets displayName and exports the component as default.

```mermaid
flowchart LR
A[DockLayout] --> B[CompactDock]
A --> C[DesktopDock]
C --> D[SplitPane]
B --> E[Drawer]
```

How the crate uses it: UISlotRenderer imports useCompactLayout to decide how the dock slot is drawn, the layout index re-exports the component, and the registry maps its pattern name to it.
