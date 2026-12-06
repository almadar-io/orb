## What this file is for
Lines: 1-57
This file renders the data-grid pattern, which shows a list of entity rows as cards or as compact rows, with titles, badges, details, actions, selection and infinite scroll. It sits in the core molecules folder of the Dioxus renderer crate. It imports CheckboxRenderer from the atoms folder so it can render checkboxes with a change callback, and renames some helpers, such as pattern_spec to pattern and object_value to pattern_payload.

DataGridRenderer is a unit struct. GridProps carries the props, an owned view and the registry. Small helpers read the data: display turns a value into text, row_id reads the id or uses the row index, field_value reads a field from a row by name or key using a path, field_label picks the label, name or key, and text builds a typography spec.

## Empty state, selection, field text and row actions
Lines: 58-236
empty_state builds an empty-state spec from props such as emptyTitle, emptyIcon, emptyDescription and an action with a label and an event. selection_payload builds an event payload with the selected ids. selected_next toggles an id in a copy of the list, by finding its position and removing it, or by pushing it. emit_selection sends the payload when a sink and an event name exist.

relation_options reads a list of related options from the relationsData prop with a chain of get calls and the question mark operator. field_text first tries relation_cell_display, defined elsewhere in the renderer module, which shows a related record by name, and falls back to format_display_value with the field's format.

action_button_with builds a button spec for a row action. A row route comes from logged_row_route, defined elsewhere, and an action with navigatesTo gets a route and no event. If there is neither a route nor an event it returns None. The overlay flag changes the look: a primary button with a label, not a small icon button. The payload comes from logged_row_payload, with the question mark, so an action whose payload cannot be built produces no button.

action_menu builds a menu spec from the remaining actions. Each item has an index as its id, a label, a variant and either an href, an event, or a disabled flag when the route cannot be resolved. The trigger is a ghost button with a more icon.

```mermaid
flowchart LR
A[action] --> B[route]
A --> C[event]
B --> D[button spec]
C --> D
A --> E[menu item]
```

## The Grid component, layout and toolbar
Lines: 237-398
Grid holds a selected signal. It returns early with a skeleton spec when loading and an error text when there is an error, and with the empty state when there are no rows. The rows come from get_entity_rows_from, defined in the recurse helpers, which reads rows from the props or from the entities in the view.

Fields come from fields, or from columns when fields is not an array. The title field is the first with variant h3 or h4. The component reads many options: item actions, a custom render lambda, an image field, a click event, selection settings, and the gap, look and column count. Matches turn those options into class strings. A column count of one without scrolling and without a custom lambda switches to row layout. Responsive column classes use container query variants. A style string sets automatic columns when no count is given. A grid class is chosen for row or card layout, and the surface class is applied only when no outer surface exists, found with try_consume_context.

An optional enter animation class is built from the itemEnter prop, and an infinite scroll sentinel spec is built with bool-like filter on a flag. A select-all checkbox is a spec rendered later with a callback. The toolbar_change Callback selects all or none and emits the selection event.

The rsx shows the toolbar when something is selected, then the grid div, which has a data attribute naming its layout. A for loop over the rows begins; each iteration is a block that computes many values before an rsx.

## Building and drawing one row
Lines: 399-560
For every row the block computes the id, whether it is selected, the title from the field and its relation display, a title spec, a title icon, the badge fields and nodes, the body node, and the image URL taken from a string or from a url field. It chooses the actions to show with row_action_is_shown, defined elsewhere. It finds one primary action to show inline, and puts the rest in a menu.

When there is a menu, a menu view is created. Its relay Callback reads the picked item's id from the payload, finds the action, builds the payload for the row and sends it to the sink. A per-row checkbox spec and change Callback toggle the id in the selected signal. Class strings are built for row and card layouts, selection, clickability, and overlay actions. Many variables are cloned because each move closure needs its own copy.

```mermaid
sequenceDiagram
participant U as User
participant R as Row
participant K as EventSink
U->>R: click row
R->>K: item click event with row payload
U->>R: choose menu action
R->>K: action event with row payload
```

The row rsx has data attributes, an onclick that sends the item click event with the row payload, and two cases. With a custom lambda, the row draws a hidden open button for keyboard users, the custom spec rendered by the registry, and an overlay with the inline action and the menu. Without one, it draws the image or a placeholder, the title with its icon, the badges, the checkbox, and the actions. In row layout the body sits beside the title, in card layout it sits below.

Clicks inside action areas call stop_propagation, so they do not trigger the row click. After the loop, the sentinel is drawn.

## Helpers for icons, badges and body
Lines: 561-754
Two constants hold class strings for the title box and for a stretched control that makes the whole row clickable. icon_node builds an icon element from a field's icon. present reads a field value and treats null and empty strings as absent. render_badge shows a badge: it finds its label from a relation, or from the format and an optional labels map, picks a variant from a colorMap, and maps destructive to danger.

render_body gathers the fields that are not the title or a badge. Captions are small text lines, clamped to two lines. Inline fields show a label and a value, with booleans shown as yes and no badges. Progress fields show a label and a progress-bar spec with the number. The three groups are put in a column. Each part uses filter_map, so a missing value simply leaves out that part.

## Registration
Lines: 755-770
The DioxusPatternRenderer impl returns the name data-grid and mounts Grid with cloned props, an owned view and a registry clone. The registry, defined elsewhere, uses this renderer for data-grid specs.
