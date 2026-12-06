## What this file is for
Lines: 1-32

This file renders a list of changes for a version on Android, each marked added, modified or removed, with an optional before and after view. It is a molecule renderer in the Compose shell with the usual props, Modifier and onEvent arguments.

ChangeListRenderer reads the theme palette, geometry tokens and the inspect event name. The items come from a chain: the changes field as a JsonArray by safe cast, mapNotNull to keep objects, filter to keep those with a title and a type in a fixed list, and the elvis operator to default to an empty list. Entries that do not fit the shape are dropped, not guessed at. When no item is left, a centered muted message says there are no changes in this version.

## Drawing each change
Lines: 33-67

Otherwise a Column lists one panel per change. Two when expressions map the type to an icon name and to a tone name: added gets a plus circle and success, modified gets an edit icon and warning, and the else branch covers removed with a minus icon and error. Each panel has a header Row with the glyph, the title, truncated and allowed to shrink with weight and fill set to false, and a badge with the capitalized type. An optional description is shown below in muted text.

For a modified change with a before or an after text, a Row of two boxes is drawn using IntrinsicSize.Min so both columns match in height. A list of triples gives the heading, text and tint, and the loop draws a box only for the non-empty text. Each box is clipped to a rounded shape, tinted at 5 percent, bordered at 20 percent, and shows the heading and the text in monospace.

```mermaid
flowchart LR
A[changes array] --> B[filter valid]
B --> C[panel per change]
C --> D[before and after boxes]
C --> E[Inspect button]
```

## Inspect
Lines: 68-80

If an inspect event is named, a ghost button sends it with a payload of the title and the type. The renderer has no state: it draws what the props hold and only sends the one event. The pattern registry, defined elsewhere, maps the pattern name to this function.
