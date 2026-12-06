## What this file is for
Lines: 1-27
This file renders the vote-stack pattern, an up arrow, a count and a down arrow. The doc comment says it mirrors VoteStack.tsx. VoteStackRenderer has a NAME constant, and the impl of DioxusPatternRenderer returns it. Unlike many renderers here, there is no inner component function, because there is no local state: the vote is held by the program and passed in as userVote.

```mermaid
flowchart LR
A[props] --> B[classes]
A --> C[emit]
C --> D[sink]
```

## Sizes, state and classes
Lines: 28-85
A match on the size string returns a tuple of button, text and icon sizes. vertical is true unless the variant is horizontal. The user vote is read as an Option<String> and compared with as_deref to make the flags is_up and is_down. The count comes from props.get with map and format_value, a helper from orbital_core, and unwrap_or_default gives an empty string when it is missing.

The root class, the up and down button classes and the count class are built with format. Each button class picks rounded corners by orientation, and the text color by whether that button is the active vote. The aria label falls back from aria-label to label to a translation, with or_else and unwrap_or_else.

## Emitting votes
Lines: 86-112
The two icons are pattern specs. emit is a move closure that takes Option<&str>. It builds the next value as a string or Null with map and unwrap_or, and sends the voteEvent with an object holding next. The closure is cloned into emit_down, because each button handler needs its own copy and a move closure that owns a String cannot be shared. attrs are the shared attributes with role and aria-label removed, since the component sets its own.

```mermaid
sequenceDiagram
participant U as User
participant B as up button
participant S as sink
U->>B: click
B->>S: voteEvent with next up or Null
```

## The tree and use
Lines: 113-137
The rsx makes a group div with two buttons around a count span. Each button has an aria-pressed attribute and a click handler. If the user clicks the arrow of the vote already cast, the handler sends None, which becomes Null, so the vote is cleared. Otherwise it sends up or down. The count span has aria-live polite so changes are announced. The registry maps vote-stack to this renderer, and reply_tree uses the vote-stack pattern by name with a local event.
