## What this file is for
Lines: 1-37
This file renders the repeatable form section molecule, a list of items the user can add, remove and reorder, such as several addresses or line items. It belongs to the iOS shell's SwiftUI renderers in the molecules tier.

RepeatableFormSectionMoleculeView is a struct conforming to View. Its State array order holds the current items, seeded by a custom init from the items prop. The maximum property reads maxItems and defaults to Int.max, the largest integer, so no limit is expressed without a special case. The minimum property reads minItems.

The addPayload function builds a dictionary with the section type and the new index. When trackAddedInState is on and a current state exists, it adds the state name and an ISO 8601 timestamp from ISO8601DateFormatter. The addButton function renders a ButtonRenderer that sends SECTION_ADDED with that payload.

## The body
Lines: 39-69
The body derives three booleans: canAdd when not read only and below the maximum, canRemove when above the minimum, and canReorder from allowReorder. A header row shows the title, a count such as 2 of 5 and an add button. With no items it shows a placeholder message and a primary add button inside a surface. Otherwise a ForEach draws each item. A warning caption appears when the count is below the minimum. An onChange handler resets order when the items prop changes.

```mermaid
flowchart LR
A[Header and count] --> B[Empty message]
A --> C[Item list]
C --> D[Minimum warning]
```

## One item
Lines: 71-113
The item function is a ViewBuilder. It optionally shows audit information, the state in which the item was added and a formatted time from AtomKit.formatted, above a divider. The main row has optional reorder buttons, the item body, and a remove button.

The body uses the renderItem template when it is a dictionary or array, binding the row into it with AtomRowTemplate.bind and drawing it through AtomSlot. Otherwise AtomRowFields draws the row's fields. Both helpers are defined elsewhere. The remove button's closure removes the item from the local array at once and then sends SECTION_REMOVED with the section type, index and item id. The section is wrapped in a surface and given a verification container id from the row key.

```mermaid
sequenceDiagram
participant U as User
participant V as Section
participant R as Runtime
U->>V: tap remove
V->>V: order remove at index
V->>R: SECTION_REMOVED
```

## Reordering and the renderer
Lines: 115-134
The shift function builds a small up or down button. It is disabled when the target index is outside order.indices, tested with contains. Its closure uses guard to double check the bound and then swaps the two items with swapAt. Reordering stays on the device in the local order array.

RepeatableFormSectionRenderer at the end is the ViewBuilder entry returning AnyView with props, an unused modifier and an escaping onEvent. The renderer registry defined elsewhere in the shell calls it.

```mermaid
stateDiagram-v2
[*] --> Empty
Empty --> HasItems : add
HasItems --> HasItems : add or reorder
HasItems --> Empty : remove last
```
