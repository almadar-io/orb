## What this file is for
Lines: 1-39
This file draws the data grid molecule on iOS: entity rows shown as cards in a grid, a list of rows, or a horizontal strip, with selection, paging and actions. It sits in the molecules folder of the SwiftUI renderers, and the comment says a molecule is a grouped container styled by tokens only. DataGridMoleculeView is a struct that conforms to View with the props as an AnyCodable value, an onEvent closure and the theme.

It keeps two State values: visible, the number of rows to show, and selected, a Set of row ids. The init reads pageSize and seeds visible through the underscore wrapper name, with Int.max when paging is off, so a prefix call shows everything. Computed properties read the field definitions through AtomKit.fieldDefs, the relations data and an asRows flag, true when the grid has one column and does not scroll sideways.

The body picks a state. While loading it shows a skeleton, with an error it shows centered error text, with no rows an empty state, and otherwise it calls content with the shown rows and the remaining count. The rows come from AtomKit.rows, a helper defined elsewhere, and the first visible rows are taken with prefix.

```mermaid
flowchart LR
A[props entity rows] --> B[prefix visible]
B --> C[content]
D[isLoading] --> E[skeleton]
F[error text] --> G[error]
```

## Layout, selection and paging
Lines: 41-99
content computes a stable id for each row with AtomKit.rowKey and a gap from the theme. When selection is on and some rows are selected, a bar appears with a checkbox that selects or clears all and a count. Then it chooses a layout. As rows, it draws a VStack with a divider between cards. With scrollX it draws a horizontal LazyHStack, which builds its children lazily. Otherwise it draws AtomGridLayout, a helper defined elsewhere, with a minimum card width or a fixed column count.

When rows remain beyond the page, a Show more button raises visible by the page size, so paging happens in the view only. When infiniteScroll and a loadMoreEvent are set, an InfiniteScrollSentinelRenderer is added, which asks the kernel for more rows. Every inner control is a child renderer, and a local flag keeps the show-more press inside the view.

```mermaid
stateDiagram-v2
[*] --> Paged
Paged --> Paged : show more adds a page
Paged --> Selecting : row selected
Selecting --> Paged : selection cleared
```

## A card
Lines: 101-170
The card method sorts the field definitions into roles: a title when a field has the h3 or h4 variant, badges, prose captions, progress fields and the remaining meta fields. These use filter, first(where:) and comparisons between AnyCodable values. It builds a body VStack with prose text, meta and progress, using AtomFieldMeta and AtomFieldProgress helpers defined elsewhere.

The card then shows an optional image through the private media method, a row with an optional checkbox, the title and badges, and row actions. Tapping the text area sends the item click event with the row payload from AtomKit.rowPayload. The border is thicker and primary colored when the row is chosen. In row mode the card has no outline, so the cards look like list rows.

## Actions and selection
Lines: 172-208
actionSplit takes the actionable item actions, keeps at most one primary action as inline and puts the rest in the menu. toggle inserts or removes an id and calls announce. toggleAll selects every id, or clears them when all were already selected, using allSatisfy. announce sends the selection event with the sorted selected ids. Sorting makes the payload stable. DataGridRenderer is a ViewBuilder function that wraps the view in AnyView with the signature shared by every renderer in this folder, so a registry elsewhere can look it up by pattern name.
