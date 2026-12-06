## What this file is for
Lines: 1-41
This file draws the accordion molecule on iOS. It sits in the molecules folder of the SwiftUI renderers, and the comment on line 4 says a molecule is a grouped container styled by tokens only. The renderer receives the pattern's props as an AnyCodable value, a type defined elsewhere that holds any JSON-like data, and an onEvent closure that sends events back to the kernel.

AccordionMoleculeView is a struct that conforms to View. It stores the props, the closure and an optional map of ready-made SwiftUI bodies by item id. The theme comes from the SwiftUI environment, and open is a State property holding the set of open item ids. State is storage that SwiftUI owns and that redraws the view when it changes.

The custom init cannot use normal assignment for State, so it writes the underlying wrapper with the underscore name and State(initialValue:). It decides the starting open set in order: a list of ids in defaultOpenItems, then a list of indices in defaultOpen, then a defaultOpen flag on each item. The static itemId function gives each item a stable id: its own id, or one built from the header or title text and the index. Optional chaining with question marks and nil-coalescing keep missing props from crashing.

```mermaid
flowchart LR
A[props] --> B[initial open set]
A --> C[controlled openItems]
B --> D[current]
C --> D
```

## The body and the toggle
Lines: 38-99
The computed property controlled reads openItems from the props with Optional map. When it exists the accordion is controlled by the kernel, and otherwise the local State decides. The body picks current as controlled or open, then loops with ForEach over the item indices. For each item it builds a header row with an AtomSlot for the header text and a chevron icon that rotates 180 degrees when open. Modifiers such as padding, background, opacity and tap gesture chain onto the row, and accessibility traits mark it as a button with an expanded or collapsed value. The atomAction modifier is defined elsewhere.

When an item is open, a divider and the content are shown. The content is the host-supplied view from the rendered dictionary, or an AtomSlot made from the item's content node. A Group lets an if statement choose between two views.

The private toggle method copies the current set into a mutable local, removes the id when open, and otherwise clears the set unless multiple is true before inserting. It writes the local State only when the accordion is not controlled, then sends the toggle event with an envelope that holds the item id and the new open flag. This shows value semantics: Set is copied on assignment, so the original is not changed by mutating the copy.

```mermaid
stateDiagram-v2
[*] --> Closed
Closed --> Open : tap header
Open --> Closed : tap header
Open --> Closed : another item opens
```

## The renderer entry point
Lines: 101-108
AccordionRenderer is a free function marked ViewBuilder that returns AnyView, a type-erased view. It ignores the modifier argument and wraps the molecule view. Every renderer in this folder has the same signature, props, modifier and onEvent, so a registry elsewhere in the shell can call any of them by pattern name. The registry that maps the accordion pattern to this function is defined elsewhere.
