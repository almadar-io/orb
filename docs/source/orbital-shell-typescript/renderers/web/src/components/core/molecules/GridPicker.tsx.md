## What this file is for
Lines: 1-61

GridPicker is a React molecule in the web renderer of the TypeScript shell. It is a chooser with a search box, a row of category chips and a scrolling grid of fixed size cells, like an emoji picker. The header says it is purely presentational: the host owns the item list and the selected value, and the component only filters, highlights and reports clicks through onChange. EmojiPicker, a sibling file, builds on it.

PickerItem is an interface for one cell: an id, a label, a category and optional keywords. Its comment says it is a UI type kept local, not a domain type from the core package. GridPickerCellSize is a union of three pixel sizes. GridPickerProps has the items, a selected value, onChange, optional categories, a search placeholder, a renderThumbnail function that returns a React node for each item, a cell size and a className. Passing a render function lets the host decide what a cell looks like, a glyph or an image, with no change to the picker.

Two constants follow: a marker for the all category and a cap of three hundred cells mounted at once.

## State and derived lists
Lines: 62-112

The component destructures its props with a default cell size of 32 and reads translation. It holds the search text and the active category in useState, and a ref to the grid element.

categoryChips is a useMemo. It uses the given categories, or collects the distinct categories from the items in order, with an array and includes. filtered is another useMemo: it lowercases the trimmed search, and keeps an item when it matches the category and when the label or any keyword contains the text. The check for undefined keywords comes before the some call. visible slices the filtered list to the cap, and the comment explains why: mounting a thumbnail for each of about fifteen hundred icons would be heavy. truncated counts the rest. select is a useCallback that calls onChange with the item id.

```mermaid
flowchart LR
A[items] --> B[category filter]
C[search text] --> B
B --> D[filtered]
D --> E[first 300 visible]
D --> F[truncated count]
```

## Keyboard navigation
Lines: 113-149

handleKeyDown takes the key event and the cell index. It queries the grid for every cell with a data attribute, using querySelectorAll with a type argument. To move up and down it needs the number of columns, which the code reads at run time from the grid's computed style by splitting the template columns string on spaces. That works because the grid uses auto-fill columns, so the count depends on the width.

The arrow keys compute the next index, and Enter or Space call select for the filtered item and stop the default action. Other keys return at once. A move is applied only when the next index is within the cell list. The handler is wrapped in useCallback with the filtered list and select as dependencies.

## Rendering
Lines: 150-250

The returned tree is a VStack with a search Input that is clearable. Category chips are Badge components made keyboard usable by hand with a role of button, a tab index and aria-pressed, plus a key handler for Enter and Space. The first chip is the all chip, and the rest come from categoryChips. The active chip has the primary variant.

The grid is a div with a listbox role, whose template columns use auto-fill and minmax with the cell size. Each visible item becomes a button with an option role, aria-selected, an aria-label and a title from the label, and a marker attribute used by the key handler. The roving tab index puts focus on the selected cell, or the first cell when there is no selection. The cell content comes from renderThumbnail. Below, a hint shows how many items were left out, using a translation with a count.

The file sets displayName. EmojiPicker uses this component, and the icon pickers use the same pattern. The atoms it uses are defined in the renderer core.

```mermaid
stateDiagram-v2
Idle --> Searching : type text
Searching --> Idle : clear
Idle --> Picked : click or Enter
Picked --> Idle : onChange called
```
