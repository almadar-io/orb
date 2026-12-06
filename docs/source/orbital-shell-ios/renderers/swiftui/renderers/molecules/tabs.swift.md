## What this file is for
Lines: 1-28
This file draws the tabs molecule for the iOS shell's SwiftUI renderers: a row or column of tab headers with one active tab and a content panel below or beside it. The tier comment marks it as a molecule styled only by tokens.

TabsMoleculeView is a View struct holding props, an onEvent closure and the theme from the environment. It keeps the current tab id in State, SwiftUI's local mutable storage. Because the starting tab depends on props, a custom init computes it: the first item whose active flag is set, otherwise the defaultActiveTab prop, otherwise the first item. The result seeds the State through its underscore-named backing storage.

Two static functions are shared between init and body. items reads the list from the items key or the tabs key using optional chaining and the nil-coalescing operator. tabId returns the id or falls back to value. Static functions are needed in init because self is not usable before all stored properties are set.

```mermaid
flowchart LR
A[props] --> B[items]
B --> C[tabId]
C --> D[current]
```

## Choosing the layout
Lines: 30-65
body picks the active tab: the activeTab prop wins when the caller controls it, otherwise the local current value. It finds the panel content of the matching item. Three branches follow. An empty list shows the text No items. A vertical orientation lays out the tab lane and panel side by side. Otherwise a VStack holds a horizontally scrolling lane, a divider (omitted for the pills variant) and the panel. The pills variant adds a muted rounded background around the lane.

panelView is a ViewBuilder function, so its if statement without else can produce no view at all. It draws the panel through AtomSlot, a helper defined elsewhere that renders slot content.

## Each tab header
Lines: 67-93
lane uses ForEach over the item indices. For each item it computes the id, whether it is active, and the bus event name. The header is an HStack with an optional icon, a label coloured primary when active and muted otherwise, and an optional badge. Modifiers follow: padding, a fill for the active pill or an underline overlay for the standard variant, an opacity drop when disabled, a content shape, a tap gesture that calls select unless the item is disabled, accessibility traits for button and selected, and atomAction, a helper defined elsewhere.

```mermaid
stateDiagram-v2
[*] --> Inactive
Inactive --> Active : tap
Active --> Inactive : other tab tapped
```

## Selecting and the entry point
Lines: 95-111
select writes the local current value only when the activeTab prop is absent, which is the controlled versus uncontrolled pattern. It then sends tabChangeEvent with the tab id, and sends the item's own event too when it differs, so one tap never fires the same event twice.

TabsRenderer is a ViewBuilder function that returns AnyView, the type-erased wrapper. All renderers share this signature of props, optional modifier and onEvent, so a registry defined elsewhere can call any of them by name.
