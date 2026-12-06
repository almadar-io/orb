## What this file is for
Lines: 1-52

This file renders one row of a commit or history list on Android: a message, a short hash, author, time, line counts and optional restore button. It is a molecule renderer in the Compose shell, taking props as JSON, a Modifier and an onEvent callback. OptIn marks the experimental FlowRow layout.

CommitRowRenderer reads the sha, the select and restore event names, flags for selected and current, the kind, author and timestamp. The additions and deletions are read as JSON primitives by safe cast, so a missing value is null and can be told apart from a zero. A when expression maps the kind to an icon name: user, agent, restore, undo, redo, snapshot or merge, and an empty string otherwise.

The select modifier starts as a plain Modifier stored in a var. If a select event is named, it is rebuilt with clickable using the Button role, which sends the select event with the sha, and an action tag for tests. Building a Modifier incrementally and applying it with then lets the rest of the chain stay unconditional.

```mermaid
flowchart LR
A[kind] --> B[icon name]
C[selectEvent] --> D[clickable modifier]
```

## The row layout
Lines: 53-80

A Row fills the width, is clipped to the interactive corner radius, is tinted with the muted color when selected and carries an accessibility label. Its left Column has two parts. The top line shows the kind icon, if any, and the message in caption text, truncated. Below, a FlowRow shows the first seven characters of the sha in monospace, the author, the time, a green badge with the additions count, a red badge with the deletions count and a Current badge.

The sha is shortened with substring only when it has more than seven characters, which avoids an index error on a short value.

A Restore button is shown only when a restore event is named and the row is not the current one, and it sends the sha. So the host cannot restore the state that is already live.

```mermaid
sequenceDiagram
User->>Row: tap message
Row->>onEvent: selectEvent with sha
User->>Button: tap Restore
Button->>onEvent: restoreEvent with sha
```

The pattern registry, defined elsewhere, maps the pattern name to this function. A list pattern that holds many commits composes rows like this one.
