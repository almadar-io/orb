## What this file is for
Lines: 1-94

This file defines Pagination, a navigation control with previous and next buttons, numbered pages with ellipses, an optional page size selector, a jump-to-page input and a total count. It sits in the web renderer's molecules folder and composes Button, Typography, Input, Select, HStack and Box atoms. Icons are given to Button by name.

PaginationProps extends A11yProps. currentPage and totalPages are required and described as one-indexed in the comments. Optional fields cover the callbacks, the page size options, the toggles for page size, jump and total, and maxVisiblePages. Two fields, pageChangeEvent and pageSizeChangeEvent, have the type EventEmit with a payload shape, so a trait can receive page and pageSize payloads over the event bus. The JSDoc at-default tags record the defaults.

## The component and its handlers
Lines: 95-133

The component destructures props and gives defaults, including a no-op onPageChange and page size options of ten, twenty, fifty and one hundred. It reads the event bus and translate function, and keeps the jump text in useState as a string.

handlePageChange emits UI: plus the event name with a page payload when configured, then calls onPageChange. handlePageSizeChange does the same for size, with optional call syntax because that callback may be missing. handleJumpToPage parses the text with parseInt in base ten and accepts it only if it falls between one and totalPages, so NaN fails both comparisons. On success it changes the page and clears the field.

```mermaid
sequenceDiagram
Button->>handlePageChange: onClick
handlePageChange->>eventBus: emit UI event
handlePageChange->>onPageChange: page
```

## Computing the page list
Lines: 134-174

getPageNumbers returns an array typed as numbers or the string ellipsis, a union that lets the renderer tell them apart. If the total fits within maxVisiblePages it lists every page. Otherwise there are three cases. Near the start it shows the first pages, an ellipsis and the last page. Near the end it shows the first page, an ellipsis and the last pages. In the middle it shows the first page, an ellipsis, a window around the current page, another ellipsis and the last page. halfVisible is the integer half of the maximum, from Math.floor. The loops are plain for loops with push.

```mermaid
flowchart LR
A[currentPage] --> D[getPageNumbers]
B[totalPages] --> D
C[maxVisiblePages] --> D
D --> E[ellipsis]
```

## Rendering
Lines: 175-285

The root is a Box rendered as a nav element with an aria-label that falls back to a translation. The class at-container makes it a container query root, so the md variants, written with an at sign, respond to the width of the nav and not the window.

The left group shows the total and the page size Select. The Select returns a value typed as a union, so Number of the value cast to string converts it. The middle group has the previous button, a compact page of total text shown on narrow containers, the page buttons shown on wide ones, and the next button. Each ellipsis is a muted Typography with aria-hidden, and each page is a Button whose variant shows the active page and whose aria-current is page when active. The previous button is disabled on page one and the next on the last page.

The jump group has a number Input that triggers the jump on Enter, and a Go button. The component is exported by name with a displayName. Which tables or lists mount it is defined elsewhere.
