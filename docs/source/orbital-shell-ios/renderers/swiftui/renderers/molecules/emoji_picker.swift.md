## What this file is for
Lines: 1-43
This file draws an emoji picker on iOS: a trigger button that opens a searchable panel of emoji grouped by category. It sits in the molecules folder of the SwiftUI renderers, and the comment says a molecule is a grouped container styled by tokens only. EmojiPickerSection is a small struct with a category name and a mutable list of items, where AlmadarEmojiItem is defined elsewhere in the shell with an id, a label, keywords and a category.

EmojiPickerMoleculeView is a struct that conforms to View with the props as an AnyCodable value, an onEvent closure, the theme and two State values: whether the panel is open and the search query. The matches property filters AlmadarEmoji.items, also defined elsewhere, by the lowercased query against the label and keywords, and returns all items for an empty query.

sections groups items into runs by category. It loops over the items and appends to the last section when the category is the same as the last one, or starts a new section. The code assumes the items arrive sorted by category. It changes an element of the array by index, which works because the array and the struct are values.

```mermaid
flowchart LR
A[query] --> B[matches]
B --> C[sections by category]
C --> D[emoji buttons]
```

## Picking and the panel
Lines: 38-90
pick closes the panel, clears the query and sends the pick event with the emoji glyph when an event name is set. The panel property is a View: a search InputRenderer whose local change event stores the text in query, then AlmadarBoundedScrollView, a helper defined elsewhere, around a LazyVStack. Each category has a caption heading and a LazyVGrid with adaptive columns sized from the icon size token, so the number of columns follows the width. Each emoji is a ghost ButtonRenderer whose label is the glyph itself and whose accessibility label is the name. When there are no groups a message appears. The panel has a fixed width and a surface.

## The body and the entry point
Lines: 92-120
The body shows the trigger button and the panel, above or below the button depending on the position prop, which defaults to top. The trigger toggles open with a local action, so opening the panel never touches the kernel. EmojiPickerRenderer is a ViewBuilder function that wraps the view in AnyView with the signature shared by every renderer in this folder, so a registry elsewhere can look it up by pattern name.

```mermaid
stateDiagram-v2
[*] --> Closed
Closed --> Open : trigger pressed
Open --> Closed : emoji picked
Open --> Closed : trigger pressed
```
