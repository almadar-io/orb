## What this file is for
Lines: 1-30
This file defines PaginationRenderer, page controls with previous and next buttons, numbered pages, a page size select and a jump to page field. It is a molecule in the Android shell with the usual signature of props, modifier and onEvent. The OptIn annotation covers FlowRow.

The function reads the current and total pages, event names, the maximum visible pages, the page size and the page size options, keeping only numeric ones and falling back with ifEmpty to 10, 20, 50 and 100. The jump text is remembered state.

## Which page numbers to show
Lines: 31-40
pages is a list of nullable Int, where null stands for an ellipsis. Four cases are chained. If everything fits, it is the range of all pages turned into a list. Near the start it shows the first pages, an ellipsis and the last page. Near the end it shows the first page, an ellipsis and the last pages. In the middle it shows the first page, an ellipsis, a window around the current page, another ellipsis and the last page. Kotlin ranges with the double dot operator and plus on lists make the arrangement short. goTo builds a payload with the page number.

```mermaid
flowchart LR
A[total and current] --> B[pages list]
B --> C[numbers]
B --> D[null ellipsis]
```

## Responsive row
Lines: 41-92
AlmadarBoxWithConstraints exposes the available width, and roomy is true when it reaches the medium breakpoint. A FlowRow can wrap on small screens. Optional pieces come first: a total count and a page size select, whose callback reads the chosen value, converts it to an integer and sends it as pageSize.

The core Row has a Previous button, disabled on the first page, then either the numbered buttons, where the current page is primary and a null shows an ellipsis, or on narrow screens a compact current of total text, then a Next button. Each button sends pageEvent with a payload from goTo, so the program learns the requested page, not a new state.

## Jump to page
Lines: 93-114
When showJumpToPage is set, an input field holds the typed number and a Go button sends the page. The button is disabled unless the number is inside the range, tested with the not in operator on the range 1 to total. After sending, jump is reset to empty.

```mermaid
sequenceDiagram
participant User
participant Button
participant Renderer
participant Runtime
User->>Button: tap page 3
Button->>Renderer: callback
Renderer->>Runtime: onEvent pageEvent page 3
```

The renderer registry of the shell maps the pagination pattern to this function.
