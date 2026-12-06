## What this file is for
Lines: 1-40
This file draws the data list molecule on iOS: entity rows as a list, in several looks and variants including a chat bubble list and a feed. It sits in the molecules folder of the SwiftUI renderers, and the comment says a molecule is a grouped container styled by tokens only. DataListMoleculeView is a struct that conforms to View with the props as an AnyCodable value, an onEvent closure, the theme, and a State count of visible rows. The init reads pageSize, default 5, and uses Int.max when paging is off.

Computed properties read the field definitions, the relations data and the variant. The body sorts the rows with AtomKit.sortedRows by a field and direction, takes the visible prefix and chooses a state: a skeleton while loading, error text, an empty state unless the props say to show nothing when empty, or the content. Helpers named AtomKit come from elsewhere in the shell.

```mermaid
flowchart LR
A[props entity rows] --> B[sortedRows]
B --> C[prefix visible]
C --> D[content]
```

## Content, grouping and actions
Lines: 42-126
The content method either draws a reorderable List with an onMove closure, which sends the from and to index in the reorder event while edit mode is forced on, or draws groups. grouped builds groups by a field using an order array and a dictionary of buckets, as in the command palette, and returns labelled tuples of an offset and a row. Each group may start with a labelled divider. Each row is then drawn as a feed row, a bubble or a normal row, depending on the variant. A Show more button and an infinite scroll sentinel follow, as in the data grid.

actions merges the itemActions with swipe actions, copying each swipe action and setting its event to the configured swipe event, so a swipe action works as a normal action in the menu. clustered splits the actions into inline and menu parts with AtomRowActions.split, a helper defined elsewhere.

```mermaid
stateDiagram-v2
[*] --> Loading
Loading --> Error : error text
Loading --> Empty : no rows
Loading --> Listed : rows exist
Listed --> Listed : show more
```

## The standard row
Lines: 128-218
row sorts the fields into roles by variant: title, avatar, overlines, badges, progress, prose captions and body fields. The look prop picks the horizontal and vertical padding with nested conditionals: dense, spacious, compact or a default. The row draws an optional avatar through AvatarRenderer, an optional icon, overlines, the title with badges, prose, meta and progress. Gestures attach to the content: a tap sends the item click event with the row payload, a long press sends the long press event, and a simultaneous drag with a minimum distance sends the swipe left or right event when the move is mostly horizontal. The background and clip depend on the look: striped rows alternate, and card-rows use cards. verificationContainer lists test ids for the row and the gesture events.

## Bubbles and feed rows
Lines: 220-373
bubble draws a chat message. It finds the content field, the sender, a label and a timestamp, decides whether the message was sent by the current user, and aligns the bubble to the right with the primary color when it was, or to the left with a muted color otherwise. Spacers push it to the correct side.

feedTime parses a date string with three formatters, a fractional ISO 8601 one, a plain one and a day one, using the nil-coalescing operator to try each in turn. feedName picks a label or the sender. feedRow draws a chat feed line with an avatar and sender name, and it hides them for a continuation: the same sender within the configured number of minutes after the previous row. The continuation constant is made with an immediately called closure with guard statements. A feed row can also show a reply summary with small avatars and a reply count, and its actions appear in an overlay at the top trailing corner. feedMeta draws badges and captions.

```mermaid
sequenceDiagram
participant F as feedRow
participant P as previous row
F->>P: same sender
F->>P: within window
P->>F: continuation true
```

## The renderer entry point
Lines: 376-383
DataListRenderer is a ViewBuilder function that wraps the view in AnyView with the signature shared by every renderer in this folder, so a registry elsewhere can look it up by pattern name.
