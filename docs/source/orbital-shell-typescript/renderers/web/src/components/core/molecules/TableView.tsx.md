## What this file is for
Lines: 1-52

This file defines TableView, a table that renders rows of entity data as aligned columns under a header. The header comment calls it the table-shaped sibling of DataList, which draws rows, and DataGrid, which draws cards. They share the same contract: an entity, columns or fields, itemActions and the same drag-to-reorder machinery from useDataDnd. Selection, drag-reorder and per-column sorting are opt-in, each switched on by its own prop and each reporting through the event bus.

The imports are long. They come from the core package for types such as EntityRow and EventEmit, the patterns subpath for payload types, a logger from @almadar/logger, helpers from the lib folder for nested values, grouping, relation labels and display fields, hooks for row actions, and the sibling molecules Menu, EmptyState and Skeleton. createLogger builds a named logger, and tableViewLog is created at module level with the name almadar:ui:table-view.

## Column and action types
Lines: 53-108

TableViewColumn describes one column. The key has the type EntityFieldName from core, a name type for entity fields. The optional fields cover the entity field to read, header and label text, a CSS grid track width, alignment, extra classes, font weight, a format hint that includes badge, and badge helpers: colorMap, labels and iconMap, each a readonly Record keyed by the exact value. The variant marks a title column, an icon, a sortable flag and a wrap flag. Readonly Record types promise the component never mutates the maps.

TableViewItemAction has a label, an event key, an icon, a variant, a when condition and a payload. The comments say when and payload are authored in .lolo as functions of the row, so a row action can be hidden or can send extra data.

## Props
Lines: 109-187

TableViewProps extends three interfaces at once: DataDndProps for drag and drop props, EmptyStateSlotProps for the empty-state props and A11yProps. An interface can extend several others, merging their members.

The entity prop is a readonly array of EntityRow. Then come columns and fields as aliases, surface, itemActions and a deprecated maxInlineActions that is accepted and ignored. The itemClickEvent is typed EventEmit of ItemActionPayload. Then selectable, selectEvent, selectedIds for controlled selection, sortEvent, the current sort column and direction, className, emptyMessage, isLoading, skeleton, error, groupBy and pageSize. The children prop is a function from a row and an index to a node, a render prop that replaces the body cells. renderItem is a deprecated alias kept for the pattern registry. The look prop is a union of five visual densities, and relationsData maps field names to option lists so foreign ids can be shown as names. The capabilities, fieldsContract and minWidth doc tags are metadata for tooling.

## Helpers and look table
Lines: 188-263

renderIconInput returns an Icon through the name prop for a string and through the icon prop otherwise. columnLabel takes the header, then the label, then the key. asFieldValue narrows the loosely typed result of getNestedValue to a FieldValue: it keeps null and undefined, primitives, dates, arrays and objects, and gives undefined for anything else. formatCell first asks resolveRelationCellDisplay to turn a hydrated relation or a foreign id into a label, and otherwise falls back to formatValue.

MAX_MEASURED_COL_CH caps a measured column width at 32 characters, and BADGE_CHROME_CH is the extra width a badge adds. alignClass and weightClass are Records keyed by the column's own optional types, using NonNullable to remove undefined from the key type. Their classes use container query prefixes such as at-sm slash table.

LookConfig describes row padding, header padding, striping and dividers, and LOOKS is a Record from each look name to its config.

```mermaid
classDiagram
TableViewProps --> TableViewColumn : columns
TableViewProps --> TableViewItemAction : itemActions
TableViewProps --> LookConfig : look
TableViewProps <|-- A11yProps
```

## State, selection and measuring
Lines: 264-445

TableView is a function component with a long destructured parameter list. The drag props are listed explicitly so they can be handed to useDataDnd, and renderItem is renamed with a leading underscore since it is unused. The component reads the event bus, row actions, translation and the format context, and keeps the visible row count and a local selection Set in state.

The long comment explains a defensive step: a transient render can give columns or itemActions as an unresolved string, and a string has a length, so a plain truthiness check would later throw on map. The code coerces with Array.isArray first, and warns not to harmonize the column precedence with DataGrid.

useRowActionFire gives a fire function and a pending check. entityRows normalizes the entity. useDataDnd returns ordered items and the drag helpers. The visible slice follows pageSize, and hasMore is computed.

An effect logs a debug line on render and warns when rows exist but columns did not resolve. Selection is controlled when selectedIds is given and local otherwise. emitSelection updates local state when uncontrolled and emits UI: plus the select event with the ids. toggleAll and toggleRow build new Sets, never mutating the old one. handleSort flips between ascending and descending and emits the sort event. handleRowClick returns a handler that emits the item click event with the id and row.

colFloors is a useMemo that measures the longest cell text for each column, starting from the header length, adds badge padding and caps it, so one floor is shared by the header and every row, which keeps columns aligned. The comment warns it must run before any early return, because a hook below an early return changes the hook count when data arrives.

statusNode is a ternary chain: a Skeleton while loading, an error message, or an EmptyState when there are no rows, and null otherwise. The comment explains that the header is now always kept and the status row sits beneath it, which removes a flicker where headers appeared and disappeared.

```mermaid
flowchart LR
A[entity] --> B[entityRows]
B --> C[useDataDnd]
C --> D[data]
D --> E[colFloors]
D --> F[statusNode]
```

## Grid template and the header
Lines: 446-522

useContentSurface supplies the surface. gridTemplateColumns builds the CSS grid template from an auto track for the checkbox, each column's width or a minmax using its measured floor in ch units, and a fixed 3rem actions track. An array with null entries is filtered with Boolean and joined with spaces. The comments explain why the actions track must be fixed: each row is its own grid, so an auto track would measure differently per row and the columns would drift.

The header is a Box with role row. It holds a select-all Checkbox, then each column header with an aria-sort value computed from the active column and direction. A sortable header is made pressable with pressableProps given a handler or undefined, and shows an icon, the label and a sort chevron. A sticky spacer cell is drawn above the actions track.

```mermaid
sequenceDiagram
pressableProps->>handleSort: click header
handleSort->>eventBus: emit UI sortEvent
```

## Body rows, grouping and the result
Lines: 523-709

renderRow builds one row. It computes the id from the idField, a click handler, and the allowed actions from rowActions. The row Box carries data attributes for the entity, a pending flag and aria-selected. When a render prop exists it renders children for the row, with an invisible open control laid over it. Otherwise it maps the columns. For each, it reads the value, decides if this column holds the open control, builds the cell classes, and prints a stacked label for narrow layouts. Badge columns resolve a label through relation data, label maps or boolean formatting, then render a Badge with a color from badgeVariantFor. Other columns render the formatted text in a span.

When actions exist, a sticky actions cell holds a Menu opened by a kebab Button, with items that call fireRowAction. The whole cell stops click propagation so the row click does not also fire. In drag zones the row is wrapped in a SortableItem from the drag helper.

The data is copied with Array.from and grouped by groupRows when groupBy is set. A running index counter is incremented inside the map so striping stays continuous across groups. showHeader is true when there are columns or a render prop.

The return value is contentSurface.provide around a Box with role table and the container class. It shows the header, then either the status row or the body inside dnd.wrapContainer, which keeps an empty list a valid drop target, and then a Show more button when more rows remain.

TableView is exported with its column, action and props types, and its displayName is set at the end. Other files such as pages and behaviors that use it are defined elsewhere.
