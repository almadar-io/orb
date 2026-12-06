## What this file is for
Lines: 1-33
CommitRow is a molecule for one entry in a version history. It shows the message, a short sha, the author, the time, the kind of change that made it (a user save, an agent turn, a restore, an undo) and line statistics. The header says that selecting the row and restoring to it are separate controls.

The imports are React and useCallback, the types EventEmit and A11yProps from @almadar/core, and atoms and hooks from the core barrel. CommitKind is a union of seven names: user, agent, restore, undo, redo, snapshot and merge. KIND_ICONS is a Record<CommitKind, string> mapping each kind to an icon name, so every kind must have an icon.

## The props
Lines: 34-60
CommitRowProps extends A11yProps. The JSDoc tag @capabilities lists phrases such as version history row and restore point. sha is the commit id, of which the first seven characters show and the whole id appears on hover. message is required. author, timestamp, kind, additions and deletions are optional. The timestamp is documented as already formatted, such as 2 min ago, so the component does no date work. selected marks the row the user picked and current marks the version the app is at, which cannot be restored to. selectEvent and restoreEvent are EventEmit values with a sha payload.

```mermaid
classDiagram
CommitRowProps --|> A11yProps
CommitRowProps --> CommitKind : kind
CommitRowProps --> EventEmit : selectEvent
CommitRowProps --> EventEmit : restoreEvent
```

## Selection logic
Lines: 62-83
CommitRow destructures its props with selected and current defaulting to false. shortSha takes the first seven characters through substring when the id is longer, and is the whole id otherwise. select is a useCallback that emits UI: plus the select event with the sha, and only when the event exists. The dependency list holds the bus, the event and the sha, so the function is recreated only when one of them changes.

## The row markup
Lines: 85-136
The root is an HStack that forwards DOM attributes and changes its background when selected or on hover. Inside is a Box that acts as a button: role button, tab index 0, aria-pressed with the selected flag, and a keyboard handler for Enter and Space that prevents default and calls select. This gives keyboard users the same control as a click, although the element is a div and not a real button.

The first line shows an icon for the kind, with a title from a translated key such as commitRow.kind.user, and the message truncated. The second line shows the short sha in monospace with the full sha as a title, the author, the time, a success Badge with a plus sign and the additions, an error Badge with the deletions, and a Badge marking the current version. The checks additions !== undefined keep a value of zero visible, which a plain truthiness test would hide.

A ghost Restore Button follows, shown only when restoreEvent is set and the row is not current. It emits UI: plus the restore event with the sha.

```mermaid
sequenceDiagram
participant U as User
participant R as CommitRow
participant B as EventBus
U->>R: click row
R->>B: emit UI:selectEvent sha
U->>R: click Restore
R->>B: emit UI:restoreEvent sha
```

## How the rest of the crate uses it
Lines: 138-138
displayName is set at the end. A history panel maps a list of versions into CommitRow elements and a trait handles the two events. The atoms, the bus and the translation keys are defined elsewhere.
