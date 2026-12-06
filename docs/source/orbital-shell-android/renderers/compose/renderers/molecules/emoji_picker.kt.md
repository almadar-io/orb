## What this file is for
Lines: 1-35

This file renders an emoji picker on Android: a trigger button that opens a panel with a search box and a grid of emoji grouped by category. It is a molecule renderer in the Compose shell, with props as JSON, a Modifier and an onEvent callback.

EmojiPickerRenderer reads the pick event name and a position, top or bottom. Remembered state holds whether the panel is open and the search query. The needle is the trimmed lowercase query. The emoji list comes from AlmadarEmoji.items, defined elsewhere, filtered by label or any keyword containing the needle. An empty query keeps all items.

The groups value is computed inside remember keyed on the matches. It builds a list of pairs of a category and a mutable list of items, by looping once and appending to the last group when the category is the same, or starting a new group. This assumes items arrive sorted by category, and keeps the order they have.

```mermaid
flowchart LR
A[AlmadarEmoji items] --> B[filter by query]
B --> C[group by category]
C --> D[grid]
```

## The panel
Lines: 36-72

The panel is a composable lambda stored in a variable, so it can be placed above or below the trigger. It has a search input, which is local, and a LazyVerticalGrid with adaptive columns sized by a spacing token. Inside the grid, each group adds a header item that spans every column with GridItemSpan and maxLineSpan, then one item per emoji. Each emoji is a small ghost button whose label is the emoji id and whose accessibility label is the emoji name.

The button handler closes the panel, clears the query and, when a pick event is named, sends it with the chosen emoji. With no event, the button is local. If no emoji matches, a single spanning item shows the empty message.

## The trigger
Lines: 73-81

A Column holds the panel above the trigger when open and the position is top, the trigger button, and the panel below it otherwise. The trigger toggles the open flag, with an icon and an accessibility label from the props.

```mermaid
stateDiagram-v2
Closed --> Open : trigger tapped
Open --> Closed : emoji picked
Open --> Closed : trigger tapped
```

The pattern registry, defined elsewhere, maps the pattern name to this function.
