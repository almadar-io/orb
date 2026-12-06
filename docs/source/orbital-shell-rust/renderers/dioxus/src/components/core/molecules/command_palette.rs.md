## What this file is for
Lines: 1-48
This file renders the command-palette pattern, a searchable list of commands shown in a modal. It mirrors the web CommandPalette molecule and sits in the core molecules folder of the Dioxus renderer crate. The palette builds specs for a modal, an input, boxes and more, then lets the registry draw them.

CommandPaletteRenderer is a unit struct with a NAME constant. PaletteProps carries the props, an owned view and the registry. matches_query does a fuzzy subsequence match. It lowercases both strings with flat_map over char::to_lowercase, since one character can lowercase to several, and walks the text while a peekable iterator over the query advances each time the next wanted character is seen. The query matches when every wanted character was consumed. A peekable iterator lets you look at the next item without taking it.

command_matches tests the query against the label and against each keyword. The alias emit stands for emit_event from the renderer module.

```mermaid
flowchart LR
A[query] --> B[matches query]
C[label and keywords] --> B
B --> D[filtered commands]
```

## State, callbacks and the relay
Lines: 49-152
The Palette component holds two signals, the query text and the highlighted index. It reads the open flag, placeholder texts and commands, and filters the commands by the current query.

close is a Callback that clears the query and the highlight and sends an open change event with open false. select_command is a Callback that finds the command by id, ignores a disabled one, and sends up to three events: the command's own event with its id, its action with its payload, and the palette's select event with the whole command. It then calls close.

The relay is a callback that receives events from the controls inside the palette. A match on the event name handles __cp:query, __cp:clear, __cp:close and __cp:select. Other names are checked in the fallback arm for a hover prefix with a number, parsed with strip_prefix and parse, which sets the highlight. A derived view with for_source sends events from the specs to this relay, so the controls are wired without any host code.

## Grouping and rows
Lines: 153-244
If the palette is not open the component returns an empty element. Otherwise it collects the group names in first seen order, using a Vec of Option of String and contains to avoid repeats. A command without a group has the None group.

For each group it builds a box spec. A group title is added as a caption. Then it goes over all filtered commands in order and skips the ones of other groups, with a continue. Each row is a box with a computed class, role option, an aria-selected value, an icon if present, a label, and a shortcut badge if present. An enabled row gets a hover event named with its index, a select action and an id payload. A disabled row gets aria-disabled instead.

## The modal spec
Lines: 245-319
The search input spec uses the search type, a left icon, a clearable flag and the query and clear event names. The body is an empty message when nothing matches, or a scrolling listbox of the group boxes. These are put in a vstack and wrapped in a box. The modal spec takes the passthrough attributes, then fields such as isOpen, closeEvent, size and children. A modal is a pattern defined elsewhere, so the palette gets focus handling and overlay behavior from it.

```mermaid
sequenceDiagram
participant U as User
participant P as Palette
participant R as Relay
participant K as EventSink
U->>P: type in search
P->>R: __cp:query
R->>R: set query and highlight
U->>P: choose a row
P->>R: __cp:select
R->>K: command events
```

## Keyboard and registration
Lines: 320-366
The final rsx wraps the modal in a div with display contents, which adds no box, and puts an onkeydown handler on it. Arrow keys move the highlight with wraparound, and Enter selects the highlighted id. peek reads a signal without subscribing. The registry, defined elsewhere, uses this renderer for command-palette specs, and the DioxusPatternRenderer impl mounts Palette with cloned props, an owned view and a registry clone.
