## What this file is for
Lines: 1-38
This file defines ModalRenderer, the Compose renderer for a modal dialog. It sits in the molecules tier of the Android shell and has the usual signature of props, modifier and onEvent. Most of the work happens elsewhere: the function reads the props and hands them to AlmadarModalFrame, which draws the dialog.

It reads the title, the close event name and a footer node. showClose is true only when showCloseButton is on, defaulting to true, and a close event exists. The && operator short-circuits, so the second check runs only if the first holds. look defaults to centered-card, size to md, and two helpers, almadarModalCap and almadarModalFloor, defined elsewhere, turn the look and size into a maximum and a minimum dimension.

If isOpen is false, the function returns an empty Box. Otherwise it calls AlmadarModalFrame and passes a trailing lambda as the content: each child node of the pattern is drawn through RenderChild at full width. A trailing lambda is the Kotlin syntax for passing the last function argument outside the parentheses, and it is how Compose containers take their content.

```mermaid
flowchart LR
A[props] --> B[ModalRenderer]
B --> C[AlmadarModalFrame]
C --> D[RenderChild]
```

The shell's renderer registry maps the modal pattern to ModalRenderer, and closing is reported through the closeEvent that the frame sends to onEvent.
