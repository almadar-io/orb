## What this file is for
Lines: 1-16
This file renders the tabs pattern. Unlike many renderers it does not write the behavior itself: it uses the Tabs, TabList, TabTrigger and TabContent components from the dioxus_primitives crate, which handle the active tab, keyboard moves and ARIA state. This file maps the program's props onto those components.

TabsRenderer is a unit struct. tab_id reads an item id from id, or from value if id is missing, with or_else and unwrap_or_default.

```mermaid
flowchart LR
A[props items] --> B[Tabs]
B --> C[TabList]
B --> D[TabContent]
C --> E[TabTrigger]
```

## Reading items
Lines: 17-60
render finds the items array under items or tabs, using or_else on the lookup. With let else it returns an empty div if there are no items, and again if the list is empty. The default tab is a chain: the defaultActiveTab prop, or the first item marked active, or the first item. Each step uses filter, or_else and unwrap_or_else so the first choice that exists wins.

The orientation and variant props pick root classes. A horizontal flag is derived from the orientation. The code builds the root class with merge_class_name.

## Classes and events
Lines: 61-87
The list class depends on orientation and variant, written as nested if else expressions that return &'static str. The variant class match handles pills, underline and a default. The trigger class is built with format, combining the common classes, the variant class and a snap class for horizontal lists. tabChangeEvent is read, and item_events is a Vec of id and event name pairs for items that declare their own event, built with filter_map.

## The rsx and the two callbacks
Lines: 88-114
The Tabs component gets the controlled value from activeTab, the default value, the orientation flag, and two callbacks. on_value_change sends the tabChangeEvent with a tabId payload, and on_trigger_click looks up the clicked id in item_events and sends that item's own event. Having two different events means a program can react to any change in one place and to one specific tab in another. The shared root attributes are passed through the attributes prop.

## Triggers and panels
Lines: 115-162
A for loop with enumerate draws a TabTrigger for each item. For each item the code builds icon, badge and image specs as ValueMap objects, and renders an image if the item has an iconAsset, an icon if it has an icon, then the label and an optional badge. The if else if chain inside rsx picks one of the first two.

A second loop draws a TabContent for each item that has content that is not Null, with if let Some and filter. The content is a node drawn by view.render_node. Controlled and uncontrolled use both work because the Tabs component accepts an optional value and a default.

```mermaid
sequenceDiagram
participant U as User
participant T as TabTrigger
participant S as sink
U->>T: click
T->>S: tabChangeEvent
T->>S: item event
```

## The test and crate use
Lines: 163-341
The test module compiles only with the native feature outside wasm. It builds a document with a Blitz renderer, three tabs with one disabled, and a thread local EVENTS list as the sink. It checks the active tab and panel, that a disabled tab sends nothing, that clicking the active tab sends both events with the tab id, and that ArrowRight moves to the next enabled tab, skipping the disabled one. The registry maps tabs to this renderer, and the page header and other patterns build tabs specs that reach it.
