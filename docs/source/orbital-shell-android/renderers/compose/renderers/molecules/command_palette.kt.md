## What this file is for
Lines: 1-29

This file renders a command palette on Android: a search box over a grouped list of commands. It is a molecule renderer in the Compose shell, taking props as JSON, a Modifier and an onEvent callback.

Two private functions do the matching. paletteMatches treats the query as a subsequence: it walks the lowercased text with a for loop over characters and advances an index into the query whenever the character matches, so the query matches when every query character appears in order. An empty query matches everything. paletteCommandMatches applies it to a command's label or to any of its keywords, using any on the list of strings from almadarStrings, defined elsewhere. A function with an expression body, written with an equals sign, is used for the second.

```mermaid
flowchart LR
A[query] --> B[paletteMatches]
C[label] --> B
D[keywords] --> B
B --> E[filtered commands]
```

## State and the closed case
Lines: 30-58

CommandPaletteRenderer reads the open-change and select event names, keeps the query in remembered state and filters the commands with the two helpers. The close lambda clears the query and, when an open-change event is named, sends it with open set to false. If the open prop is false, only an empty Box is drawn, so the palette occupies no space when closed.

When open, a panel holds a Column whose first child is an InputRenderer built from JSON with a search icon and clear button. It is marked local, so its edits do not reach the kernel; its callback reads the new value out of the action payload with a safe chain and the elvis operator and stores it as the query.

## The grouped list
Lines: 59-96

With no matches a centered muted message is shown. Otherwise a scrolling Column of limited height is drawn. The filtered commands are grouped with groupBy on the group field, and the forEach destructures each entry into the group name and the items. A non-empty group gets a small heading.

Each command is a Row with a ghost button and an optional shortcut badge. The button's action name is the command's action, its event or the local action, using ifEmpty twice as a chain of defaults. Clicking sends up to three events: the command's event with its id, the command's action with its payload, and the select event with the whole command. Then close runs. The button is disabled per command and is local only when neither event nor action is named.

```mermaid
sequenceDiagram
User->>Button: tap command
Button->>onEvent: event with commandId
Button->>onEvent: action with payload
Button->>onEvent: select event with command
Button->>Palette: close
```

The pattern registry, defined elsewhere, maps the pattern name to this function.
