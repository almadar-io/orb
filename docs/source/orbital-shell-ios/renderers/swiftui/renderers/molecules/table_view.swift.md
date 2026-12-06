## What this file is for
Lines: 1-27
This file draws the table view molecule for the iOS shell's SwiftUI renderers. It turns a list of entity rows and a list of column definitions into a header and rows, with optional sorting buttons, selection checkboxes, grouping, row actions and a Show more button. The tier comment marks it as a molecule styled by theme tokens only.

TableViewMoleculeView is a View struct. Besides props, onEvent and the theme, it reads the horizontalSizeClass from the environment, which tells it whether the screen is compact. It has two State values: visible, the number of rows currently shown, and chosen, a set of selected row ids used when the caller does not control selection. The custom init seeds visible from the pageSize prop, using Int.max when no page size is set.

Computed properties give shortcuts: columns from AtomKit.fieldDefs, the relations data, the id field name with a default of id, and selection. selection picks the caller's selectedIds when present and the local chosen set otherwise, which is the controlled versus uncontrolled pattern.

## The body and its states
Lines: 28-57
body fetches an error text and all rows from AtomKit, then slices them with prefix to the visible count. A VStack shows the header when there are columns, then one of four things: a skeleton when isLoading is true, centred error text, an EmptyStateRenderer when no rows are shown, or the rows plus a Show more button. The button's closure grows visible by the page size, with a minimum step of five. The surface prop can turn the card background off.

```mermaid
stateDiagram-v2
[*] --> Loading
Loading --> Error : error text
Loading --> Empty : no rows
Loading --> Rows : has rows
Rows --> Rows : show more
```

## Header, sorting and selection
Lines: 59-118
The helpers name and align read a column's field, key or name with nested defaults and turn the align string into a SwiftUI Alignment through a switch. The header function builds an HStack. When selectable is true it shows a select all CheckboxRenderer, checked only if every visible id is in the selection; its closure commits either an empty set or the full set.

For each column, ForEach over indices builds either a sort button, when the column is sortable and a sortEvent exists, or a plain overline label that is hidden on compact screens. The sort button chooses the arrow icon from the current sort column and direction and puts the next direction in the action payload. A trailing Spacer keeps the columns aligned with the action menu. The background and a bottom hairline come from table tokens.

## Rows, cells and selection commit
Lines: 120-217
The rows function groups the data with AtomKit.grouped by the groupBy prop, draws a divider with a label for each named group, and calls line for each row. The look prop selects striped backgrounds or hairline separators.

line computes the row id, the click event, the actions and a title column. In compact mode each column becomes a label and value pair in a VStack; otherwise cells sit side by side in an HStack. A tap sends the itemClickEvent with a row payload, and row actions appear through AtomRowActions. The line is marked with a selected accessibility trait and a verification container id.

cellView draws a badge when the column format is badge and the value is not blank, otherwise truncated text. commit updates local state only when selection is not controlled, then sends selectEvent with the sorted ids. Helper functions such as AtomKit.cell and AtomKit.fieldText are defined elsewhere.

```mermaid
flowchart LR
A[rows] --> B[grouped]
B --> C[line]
C --> D[cellView]
C --> E[AtomRowActions]
C --> F[commit]
```

## How the rest of the crate uses it
Lines: 219-226
TableViewRenderer is a ViewBuilder function that returns AnyView. Erasing the type lets a registry defined elsewhere store every renderer under the same signature of props, optional modifier and onEvent closure.
