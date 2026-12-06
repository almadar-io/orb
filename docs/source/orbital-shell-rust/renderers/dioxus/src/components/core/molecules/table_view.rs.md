## What this file is for
Lines: 1-37
This file renders the table-view pattern, a data table built from divs with ARIA roles. The doc comment says it mirrors TableView.tsx. It supports columns, sorting, row selection, row actions, a show more button, empty, error and loading states, and a custom item renderer.

TableViewRenderer has a NAME constant. Two constants, STRETCHED_CONTROL and STRETCHED_ABOVE, are class strings that make a small control cover its whole row as a click target. Column is a private struct that holds all the settings of one column: key, field, label, width, alignment, class, weight, format, color map, labels, variant, icon and a sortable flag.

```mermaid
flowchart LR
A[columns_of] --> B[TableViewBody]
C[rows] --> B
B --> D[header]
B --> E[body rows]
B --> F[status]
```

## Reading columns
Lines: 38-95
columns_of reads columns, or fields when columns is missing, using find_map over two names. find_map returns the first Some, and here it clones each array into an owned Vec with to_vec. Each definition then goes through filter_map. The line def.as_object()? returns None from the closure for a non object, and the key is required, taken from key or name. A closure that returns Option is a compact way to skip bad items.

align_class matches an alignment string to container query classes. relation_options digs into relationsData with question marks on each step. badge_variant looks up a color for a cell value and maps destructive to danger. match with a guard handles that special case.

## The body component: state and rows
Lines: 96-196
TableViewBody makes two signals: visible, the number of rows to show, starting at the page size or usize::MAX, and local_selected. A look prop chooses padding and style flags by a match returning a tuple of four values. The rows come from get_entity_rows_from, which reads from the entities in the view or from the props, so the renderer does not fetch anything. take(shown) limits them and has_more says if more exist.

ids gives each row an id from the id field or its index. Selection is controlled when selectedIds is passed, and local otherwise: controlled_selection.clone().unwrap_or_else with the signal. row_actions, a Vec of Vec of usize, lists for each row which action indexes are visible and have a payload, checked with row_action_is_shown and logged_row_payload.

## The relay
Lines: 197-258
relay is an EventSink that handles internal names sent by the checkboxes, buttons and menus. emit_selection is a mutable closure that updates local state unless controlled and sends the select event with the id list. __tv_more raises the visible count with saturating_add, which stops at the maximum instead of overflowing. __tv_all selects or clears every row. A name with the prefix __tv_row: toggles one id. A name with the prefix __tv_act: has a row index and an action index split by a colon, and the code looks up both and sends the configured action event with its row payload. Any other event is passed on to the real sink.

The relay view is made with for_source, and render is a closure that renders a spec with it.

```mermaid
sequenceDiagram
participant C as checkbox or menu
participant R as relay
participant S as sink
C->>R: __tv_act row and action
R->>S: action event with row payload
```

## Grid tracks, status and header
Lines: 259-450
floors computes a minimum width for each column from the longest text in that column, capped at 32 characters, using fold over the rows. The grid template joins the tracks: auto for the checkbox, the given width or minmax with ch units, and 3rem for actions.

status is an Option<Element> built by an if else chain: a skeleton while loading, an error text, an empty-state spec when there are no rows, or None. The header is built only if there are columns or a custom item renderer. Each header cell gets a sort icon, an aria-sort value and a click handler that sends sortEvent with the column and the opposite direction. then and then_some on bools produce Options for optional attributes.

## Body rows and the tree
Lines: 451-731
Rows are mapped to Elements. For each row the code builds the class with striping and dividers, a checkbox, cells, and an optional actions menu. With a custom render item lambda, a single cell holds the output of lambda.apply. Otherwise each column makes a cell. A badge format draws a badge spec with a variant from the color map, using relation_cell_display, a labels map or the raw value. Other values are drawn with format_cell_text in a span. The first title column or the first column acts as the click target for the item click event, by stretching a button over the row.

The menu spec lists the visible row actions, using a route as href when the action navigates and an internal event name otherwise. The final rsx has role table, the header, either the status or the body, and a show more button. The impl of DioxusPatternRenderer names the pattern table-view and wraps the component. The registry maps the name to this renderer, and the cell formatting helpers are defined in the renderer module.
