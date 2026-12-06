## What this file is for
Lines: 1-42
This file renders the accordion pattern, the native counterpart of the web Accordion molecule. It sits in the core molecules folder of the Dioxus renderer crate. Molecules are patterns built from smaller atoms, and this one asks the registry to draw icons and typography for its rows.

AccordionRenderer is a unit struct with a NAME constant. Its render method mounts an AccordionBody component, passing a clone of the props, an owned view and a clone of the registry. AccordionBodyProps derives Props, Clone and PartialEq. A component needs owned props, so the borrowed view is converted with to_owned.

## Helper functions for ids
Lines: 43-85
header_of returns an Option reference to the header or title field of an item. Its lifetime is tied to the item by elision, the rule that lets the compiler link one input reference to the output reference.

dashed lowercases text and turns each run of whitespace into one dash. It tracks a boolean in_space while walking the characters. item_id prefers an explicit non-empty id, and otherwise builds one from the header text and index, or from the index alone. string_list reads an optional array and keeps only the string items, using filter_map, which maps and drops None results in one pass.

```mermaid
flowchart LR
A[item] --> B[id field]
A --> C[header text]
C --> D[dashed]
B --> E[item id]
D --> E
```

## Open state
Lines: 86-135
AccordionBody collects the items and builds the id list with enumerate and map. The default open list has three sources in order: the defaultOpenItems list of ids, then a defaultOpen list of integer indices filtered to valid range and mapped to ids, then a per-item defaultOpen flag found by zipping items with ids. The if, else if and else chain is an expression, so each branch yields a Vec of String.

use_signal creates internal state from that list. The openItems prop makes the accordion controlled, meaning the caller owns the open set, in which case the signal is not updated. Otherwise the current set is read from the signal. The options multiple, toggleEvent and surface shape the root class.

## Building each row
Lines: 136-232
The loop zips items with ids and builds an Element per row. The button class changes when the row is open. The chevron is a spec made with pattern_spec, a helper defined elsewhere, and rotates when open. The header is rendered by a match: a string that is not a trait reference becomes a typography spec drawn through the registry, any other node is rendered with render_node, and a missing header gives an empty element. trait_ref_name, from orbital_core, decides whether a string names a trait.

The toggle closure clones what it needs, then returns early if disabled. When the row is open it removes its id with retain, and otherwise it clears the list unless multiple is true and pushes the id. The signal is set only when uncontrolled. If a toggleEvent name and sink exist, an event with itemId and isOpen goes out, so the runtime always learns of the change.

```mermaid
sequenceDiagram
participant U as User
participant B as Row button
participant S as Signal
participant K as EventSink
U->>B: click
B->>S: set open ids if uncontrolled
B->>K: toggleEvent with itemId
```

## Markup and use
Lines: 233-238
The rows are collected in a Vec of Element and rendered in a for loop inside a root div with the passthrough attributes. Each row has a key so Dioxus can match rows between renders. The registry, defined elsewhere, selects this renderer when a spec names accordion.
