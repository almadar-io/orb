## What this file is for
Lines: 1-30
This file renders the pagination molecule: previous and next buttons, numbered pages, an optional total, a page size picker and a jump to page field. It sits in the iOS shell's SwiftUI renderers under molecules.

PaginationMoleculeView is a struct conforming to View with props, onEvent, the theme and a State string named jump. The computed properties current and total read currentPage and totalPages, with total floored at one using max.

The body is a VStack. A top row shows the total item count when showTotal is set and the size picker when showPageSize is set and the size is positive. Then a ViewThatFits tries the numbered controls first and falls back to a compact version, then the jumper appears when showJumpToPage is true.

## Building the controls
Lines: 32-59
The go function builds the base props for a page button, with the pageChangeEvent action and a payload holding the page number. The controls function takes a numbered flag. It draws a Previous button, disabled on the first page, either the numbered pages or a text saying Page N of M, and a Next button disabled on the last page. The merging method comes from the dictionary extension defined elsewhere in the shell.

In the numbered form, ForEach over pages treats zero as an ellipsis and any other number as a button that is primary for the current page and ghost otherwise.

```mermaid
flowchart LR
A[Previous] --> B[Numbered pages]
B --> C[Next]
A --> D[Page N of M]
D --> C
```

## Which pages to show
Lines: 61-68
The pages function returns an array of integers where zero means a gap. The visible count comes from maxVisiblePages, defaulting to seven, with a floor of five. If every page fits it returns the closed range one through total using Array(1...total). Near the start it returns the first pages, a gap and the last page. Near the end it returns the first page, a gap and the last pages. In the middle it returns the first page, a gap, a window around the current page, another gap and the last page. Arrays are joined with the plus operator.

```mermaid
stateDiagram-v2
[*] --> All
All --> Start : too many pages
Start --> Middle : current moves
Middle --> End : current moves
```

## Size picker and jumper
Lines: 70-107
The sizePicker property reads pageSizeOptions, defaulting to 10, 20, 50 and 100, and converts each to text with compactMap. It renders a SelectRenderer whose closure reads the chosen value from the envelope, falls back to the current page size, and sends pageSizeChangeEvent with a pageSize payload.

The jumper property shows a number InputRenderer that stores its text in jump, and a Go button. The button's guard let checks that jump parses to an integer between one and total, then sends pageChangeEvent and clears the field. A failed guard just returns.

## The public renderer
Lines: 109-116
PaginationRenderer is the ViewBuilder entry returning AnyView. The registry defined elsewhere in the shell calls it for the pagination pattern.
