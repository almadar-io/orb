## What this file is for
Lines: 1-38
This file draws a command palette on iOS: a search box over a grouped list of commands that a user can pick. It sits in the molecules folder of the SwiftUI renderers, and the comment says a molecule is a grouped container styled by tokens only. CommandPaletteMoleculeView is a struct that conforms to View with the props as an AnyCodable value, an onEvent closure, the theme and a State string named query.

The computed commands property reads the commands array. The private fuzzy method does subsequence matching: it lowercases the needle into an array of characters and walks the haystack with a for loop that has a where clause, removing the first needle character each time it matches. It returns true when all characters are consumed, so abc matches a-x-b-y-c. The matches method checks the label first and then each keyword.

The groups property keeps first-seen order. It keeps an order array and a dictionary of buckets, loops over the matching commands, appends a new group name when the bucket is missing, and uses the dictionary default value subscript to append. It returns an array of labelled tuples.

```mermaid
flowchart LR
A[query] --> B[fuzzy match]
C[commands] --> B
B --> D[groups in order]
```

## The body and rows
Lines: 40-111
The body draws only when the open prop is true. A VStack holds an InputRenderer search box whose local change event stores the text in query, then either a No matching commands message or a bounded scroll view of sections. The container is limited in width, padded as a dialog surface with a dialog shadow, and marked as modal for accessibility. AlmadarBoundedScrollView and the size constants come from elsewhere in the shell.

The section ViewBuilder prints a group heading when the name is not empty and a row for each command. A row is a ghost ButtonRenderer with the label, icon and disabled flag, and an optional badge with the shortcut text. When a command has no event or action, the button uses a local action through AtomKit.eventOrLocal.

## Picking a command
Lines: 113-134
pick returns early for disabled commands. It then sends up to three events: the command's own event with the command id, its action with the configured payload, and the palette's onSelect event with the whole command. It clears the query and, when the onOpenChange event is set, tells the host that open is now false, so the host closes the palette. The palette itself never closes; the open prop controls it. CommandPaletteRenderer is a ViewBuilder function that wraps the view in AnyView with the signature shared by every renderer in this folder, so a registry elsewhere can look it up by pattern name.

```mermaid
sequenceDiagram
participant U as User
participant R as Command row
participant K as onEvent
U->>R: tap
R->>K: event or action
R->>K: onSelect
R->>K: onOpenChange false
```
