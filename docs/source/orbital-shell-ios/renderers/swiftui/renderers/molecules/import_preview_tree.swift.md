## What this file is for
Lines: 1-12
This file renders the import preview tree, which shows staged units grouped by target entity before a data import is confirmed, plus a list of skipped items. It sits in the iOS shell's SwiftUI renderers in the molecules tier.

ImportPreviewTreeMoleculeView is a struct conforming to View with props, onEvent and the theme. Two private computed properties, units and skipped, read arrays from props with an empty default.

## Formatting values
Lines: 14-34
The formatted function turns an AnyCodable into display text with a switch over its enum cases. Null becomes a dash. An array is mapped recursively and joined with commas. A dictionary is encoded by a JSONEncoder with sorted keys, using try? to turn a thrown error into nil and flatMap to build a String. Everything else goes through AtomKit.scalar.

The title function prefers the title and falls back to the ref. The summary function sorts the field keys and joins key and value pairs with a middle dot, so the output order is stable.

```mermaid
flowchart LR
A[Value] --> B[Null]
A --> C[Array]
A --> D[Dict as JSON]
A --> E[Scalar]
```

## Grouping and tree rows
Lines: 36-62
The groups function returns an array of named tuples. It keeps an order array and a dictionary from entity to units, so groups appear in first seen order. The subscript with a default value appends without a separate existence check.

The rows function flattens one group into depth annotated rows. It collects the set of refs, sorts units into roots and a children dictionary by parentRef, only counting a parent that exists in the group, then walks the tree with a nested function that appends a unit and recurses into its children. A nested function can capture and mutate the surrounding out array.

## Tiles and headings
Lines: 64-79
The generic function tile takes a ViewBuilder closure and wraps it in a padded, card colored, clipped and bordered VStack. The generic parameter Content is constrained to View, so any view content is accepted. The surface prop can switch the background to clear. The heading function shows a label and a count badge.

## The body
Lines: 81-156
The body reads the indent, confirm and cancel event names and the entityDisplay map. It shows a muted message when there are no units. For each group it makes a tile whose heading uses the plural display name when one exists, and whose rows show a file icon, a title, a summary caption and left padding proportional to depth.

If any items were skipped, a second tile lists each ref with its reason. When a confirm or cancel event is set, a button row appears, with labels from cancelLabel and confirmLabel or defaults. The final lines define ImportPreviewTreeRenderer, the ViewBuilder entry returning AnyView that the shell's renderer registry, defined elsewhere, calls.

```mermaid
sequenceDiagram
participant U as Preview tree
participant R as Runtime
U->>U: group units by entity
U->>U: flatten tree rows
U->>R: onConfirm or onCancel
```
