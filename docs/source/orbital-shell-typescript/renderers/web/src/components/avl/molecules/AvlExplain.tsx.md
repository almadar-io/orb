## What this file is for
Lines: 1-27

This file defines AvlExplain, the shared hover and focus explanation that every AVL mark uses. By default it wraps a child in a tooltip with built-in lines; when the mark has an author note or code, it uses a popover instead that stays open while the reader moves into it. It is in the avl molecules folder of the web renderer.

The imports are React, Tooltip and Popover from the core molecules, Box, VStack and Typography from the renderer core, and the AvlNote type from avl-annotations. AvlExplainProps has lines, a readonly array of strings with the name first, an optional note, an optional code string and a required children. The type of children is React.ReactElement, a single element, not any node, because both tooltip and popover need one element to attach to. The readonly modifier on the array type tells callers it will not be mutated.

## Popover when there is more to say
Lines: 28-59

AvlExplain is a React.FC. The first branch runs when a note or code is defined, tested with strict comparison against undefined so an empty string still counts. It returns a Popover on hover at the top. Its content is a vertical stack with a maximum width. If the note has a title it shows it in semibold, and the note body follows. Then the built-in lines are listed, and the first line is highlighted with inherited color and semibold weight while the others are muted. A top border and padding appear only when there is a note, which uses a ternary that gives undefined for no class. Last, if code exists, a pre element in left to right direction and monospace shows it, with a maximum height and scrolling.

## Tooltip otherwise
Lines: 60-78

When there is no note and no code, an empty lines array returns the child as is, which is allowed because the child is already an element. Otherwise a Tooltip at the top shows the lines in a stack of spans, the first semibold and the rest dimmed. The key in each map is the index, acceptable here since the list is static. The last line sets displayName.

```mermaid
flowchart LR
A[AvlExplain] -->|note or code| B[Popover]
A -->|only lines| C[Tooltip]
A -->|no lines| D[Child alone]
```

## How the crate uses it
Lines: 77-77

The AvlEffectChip file in the same folder wraps its glyph in AvlExplain and passes lines, note and code. The other AVL marks the header mentions are defined in other files.
