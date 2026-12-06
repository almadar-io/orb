## What this file is for
Lines: 1-86

This file defines Tabs, a tabbed interface with keyboard navigation, badges, icons and a scrolling tab strip. It sits in the web renderer's molecules folder and uses the Icon, Badge, Typography, Box and Button atoms, the event bus and translation. PageHeader, another molecule, uses it for sub navigation.

TabItem is an interface with optional id and value, a required label, optional content, an icon, an iconAsset of the core type Asset, a badge, a disabled flag, an event key and an active flag. The comments explain that id and value are both optional because schema-driven callers may emit value instead of id, and the component normalizes them.

NormalizedTabItem is a private interface that extends the Omit of TabItem with id and value removed, and adds a required id string. This is a common type pattern: take a type, remove the fields whose shape changes, and add them back in the shape you want, so later code does not have to defend against undefined.

TabsProps extends A11yProps. It has items and a tabs alias, defaultActiveTab for uncontrolled use, activeTab for controlled use, onTabChange, a tabChangeEvent typed EventEmit with a tabId payload, a variant of default, pills or underline, an orientation and className. The doc tags at-role, at-tokens, at-contrast and at-motion are metadata for tooling.

```mermaid
classDiagram
TabsProps --> TabItem : items
TabItem <|-- NormalizedTabItem
TabsProps <|-- A11yProps
```

## State and normalization
Lines: 87-121

The component takes items, or tabs, or an empty array, using the nullish operator twice. It then maps each item, pulling id and value out of the object with a destructuring pattern and spreading the rest, and sets id to the id, then the value, then an empty string. Inside the map the rest name shadows the outer rest, which is legal but worth noticing.

The initial active tab is the first item marked active. The internal active tab starts from the default, then that, then the first item, then an empty string. The active tab is the controlled value when given, otherwise the internal one. A ref holds an object that maps tab ids to their elements, useId makes a unique prefix, and two small functions build ids for a tab and its panel, which tie the ARIA relationship between them together.

## Scrolling affordance
Lines: 122-146

A horizontal strip wider than its container scrolls with the scrollbar hidden, so the component draws chevron buttons and fades as the affordance. laneRef points to the strip and the hidden state records whether tabs are hidden at the start or end.

measure is a useCallback that reads scrollWidth, clientWidth and scrollLeft. It computes whether anything overflows and which sides hide tabs, with a one pixel tolerance, and updates state through a functional setter that returns the previous object when nothing changed, avoiding extra renders. A useLayoutEffect measures right away and creates a ResizeObserver, skipping it where the API does not exist, and its cleanup disconnects. scrollLane scrolls the strip by eighty percent of its width, smoothly.

```mermaid
flowchart LR
A[laneRef] --> B[measure]
B --> C[hidden]
C --> D[scrollLane]
```

## Changing tabs and keyboard
Lines: 147-202

handleTabChange updates internal state only when uncontrolled, calls onTabChange, and emits UI: events for both the general tabChangeEvent and an event on the item itself. focusTab changes the tab and moves focus to its element through the refs object.

handleKeyDown picks arrow keys by orientation: up and down for vertical strips, left and right for horizontal ones, so the two do not fight page scrolling. For an arrow key it prevents default and loops over the items to find the next enabled one, using modulo arithmetic with an added multiple of the length so negative steps wrap correctly. Home and End jump to the first and last enabled items.

The active content is looked up, and rendersPanel is true when it is not undefined or null. An empty list returns a small message and nothing else.

```mermaid
sequenceDiagram
tab->>handleTabChange: onClick
handleTabChange->>onTabChange: tabId
handleTabChange->>eventBus: emit UI tabChangeEvent
```

## The tab strip
Lines: 203-295

variantClasses holds class lists for each variant, joined from arrays, and uses data-attribute variants, such as data-active equals true, so styling follows the attribute and no class is computed per tab.

The tablist Box has role tablist, an orientation, a scroll handler that calls measure, and classes that make the horizontal strip scrollable with snapping and a hidden scrollbar. Each tab is a Box rendered as a button with role tab. It has aria-selected, aria-controls only for the active tab when a panel exists, and roving tab index: zero for the active tab and minus one for the others, so only one tab is in the page's tab order. A ref callback stores the element in the refs object. The click handler ignores disabled tabs. An iconAsset image takes precedence over an icon, with a typeof check choosing the name or component form of the icon, then the label and an optional badge.

## Layout and the crate
Lines: 296-347

The outer Box is a row for vertical orientation. In horizontal mode the strip is wrapped in a relative Box with gradient fades and chevron Buttons shown only when tabs are hidden at that edge, using logical start and end classes and rotation in right-to-left layouts. Vertical mode renders the strip directly.

When the active tab has content, a tabpanel Box is rendered with an id and an aria-labelledby that point back to the tab, and a tabIndex of zero.

Tabs is exported by name with a displayName. PageHeader, in the same folder, builds Tabs with the underline variant, and other callers are defined elsewhere.
