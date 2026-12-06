## What this file is for
Lines: 1-28
CommandPalette is a VS Code style command overlay opened with Command K or Command Shift P: a search field above a filtered list that can be driven by the keyboard. The header says it composes existing pieces. Modal supplies the portal, overlay, focus trap and Escape handling, the Input atom is the search field, and rows follow the Menu styling. Registering the global key binding is the job of the app that uses it, since this is a controlled component.

The imports are React hooks, the types EventKey, EventPayload and A11yProps from @almadar/core, atoms from the core barrel, the useEventBus and useTranslate hooks, and the Modal sibling.

## Command and props types
Lines: 29-71
CommandPaletteCommand has an id, a label, an optional icon of type IconInput, a shortcut hint, extra keywords, a group, a disabled flag, an event and an action. The comments explain the two declarative routes: event emits UI:{event} with the command id, and action emits UI:{action} with actionPayload, a convention shared with FloatingToolbarItem. The tag @payloadFor action ties the payload to its action.

CommandPaletteProps extends A11yProps. open is required, onOpenChange is called for Escape, overlay clicks or a selection, commands is the list, onSelect is optional, and placeholder, emptyLabel and className are optional.

```mermaid
classDiagram
CommandPaletteProps --|> A11yProps
CommandPaletteProps --> CommandPaletteCommand : commands
CommandPaletteCommand --> EventKey : event and action
```

## Matching and dispatch
Lines: 73-111
matchesQuery implements a case-insensitive subsequence match: each character of the query must appear in order in the text. The loop uses two indices and moves the query index only on a match. The comment notes this needs no fuzzy matching library, because a contiguous substring is also a subsequence. commandMatches checks the label and then any keyword with the array method some.

UNGROUPED is a Symbol, a unique value that cannot clash with any string group name. DispatchCommandPaletteCommandDeps is an interface with an emit function and an optional onSelect. dispatchCommandPaletteCommand is an exported pure function. It does nothing for a disabled command. It emits the event with the command id, emits the action with its payload or an empty object, and then calls onSelect. The comment says it is extracted so a host can run the same dispatch for a COMMAND bus request without duplicating it.

## State and derived lists
Lines: 113-172
CommandPalette takes its props and defaults the placeholder and empty label to translated texts through the nullish operator. State holds the query and the highlight index. filtered is useMemo over the command list. groups is another useMemo that keeps the first-seen order of groups: an order array of keys and a Map from key to commands. Its key type is string or typeof UNGROUPED, and the non-null assertion operator ! tells the compiler that the Map entry exists after the check. The result maps each key to an object with an undefined group for ungrouped commands.

resetQuery clears the query and the index. handleClose resets and calls onOpenChange with false. handleSelect ignores disabled commands, runs dispatchCommandPaletteCommand with the bus emit and onSelect, then closes. handleQueryChange stores the text and resets the highlight to the top.

## Keyboard handling and rendering
Lines: 174-287
handleKeyDown ignores keys when nothing matches. ArrowDown and ArrowUp move the highlight with wrap-around, using the functional form of setState so the new value depends on the previous one, and Enter selects the highlighted command.

The component returns a Modal with the controlled open flag, onClose, an onExited callback that resets the query once the exit animation ends, no close button and medium size. Inside it is an Input of type search with a left icon, a clear control, autoFocus and the key handler. With no matches it shows the empty label. Otherwise it renders a scrollable listbox. Each group shows its heading and its commands as buttons with role option, aria-selected for the highlighted row, aria-disabled for disabled ones, a hover handler that moves the highlight and a click handler that selects. Each row shows an icon, a truncated label and a Badge with the shortcut.

```mermaid
stateDiagram-v2
[*] --> Closed
Closed --> Searching : open
Searching --> Searching : type or arrow key
Searching --> Closed : select or escape
```

## How the rest of the crate uses it
Lines: 289-291
displayName is set, and the component is exported by name and as default. The exported dispatchCommandPaletteCommand function lets a host handle commands that arrive by a bus request. Modal and Input are defined elsewhere.
