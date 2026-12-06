## What this file is for
Lines: 1-61
DataList is the schema-driven list molecule of the web renderer. The header says it was extracted from the List organism with complexity removed: no built-in search, filter, selection, bulk actions or custom renderers. Ordering is possible through sortBy and sortDirection, but it only orders the rows it is given, so a set larger than its limit must be ordered upstream. A fields config controls how each value is drawn and itemActions wires buttons to the event bus.

The imports resemble the sibling DataGrid: core helpers such as actionTestId, types for rows and events, the logger, the formatters including sortRows and formatTime, grouping through groupRows, row action hooks, item move helpers, atoms, the Menu, drag and drop through useDataDnd, and the display field helpers. DataListField is a type alias of DisplayField, the shape shared with DataGrid.

## Actions and the large props interface
Lines: 63-227
DataListItemAction has a label, a required event of type EventKey, an icon, a variant, a when condition, a payload and a navigatesTo. DataListSwipeAction describes the actions revealed by a swipe.

DataListProps extends DataDndProps, EmptyStateSlotProps and A11yProps. It has the entity rows, fields and its alias columns, itemActions, itemEnter, maxInlineActions and itemClickEvent, typed EventEmit<ItemActionPayload>. selectedId marks the open row and scrollToSelected scrolls it into view once per id. A variant union offers default, card, compact, message and feed, and each has its own fields: groupBy and groupFormat for section headers, senderField, senderLabelField, currentUser for the message variant, and senderAvatarField, feedGroupMinutes, replyCountField, repliersField and replyEvent for the feed variant. Further props cover emptyMessage, loading, skeleton and error states, reorder, swipe and long press props, infinite scroll, render props, pageSize with a default of 5, sortBy with sortDirection, look, surface and relationsData.

```mermaid
classDiagram
DataListProps --|> DataDndProps
DataListProps --|> EmptyStateSlotProps
DataListProps --|> A11yProps
DataListProps --> DataListField : fields
DataListProps --> DataListItemAction : itemActions
```

## Helpers and look styles
Lines: 229-265
renderIconInput and fieldLabel match the DataGrid helpers. A local formatValue wraps the shared formatter: it first tries to resolve a relation value to its label through resolveRelationCellDisplay, which can use the options from relationsData, and otherwise calls the library formatter, imported under the alias libFormatValue so the names do not clash. listLookStyles is a Record keyed by the look names, using descendant selectors such as [&_[data-entity-row]>div] to style the inner box of each row.

## Props, hooks and data preparation
Lines: 267-380
DataList is a plain function with many defaulted props. The gesture props reorderable, swipe events and long press are destructured with underscore names, and the comment says the compiler consumes them to wrap items, and they are taken out here only to keep them from reaching the DOM. The component creates the bus, nav stack, item move helper, row action hooks, translation, format context and a surface that is turned off for the card-rows look because every row is its own surface.

State holds how many rows are visible and two refs for scrolling to the selected row. fieldDefs falls back from fields to columns to an empty list through the nullish operator. entityRows normalises the entity and useDataDnd adds drag and drop. The rows are sorted with sortRows inside a useMemo before they are paginated, since slicing an unsorted set would make the first N arbitrary. The per-item renderer is taken from children or renderItem, because the compiled path and the interpreted path hand it over differently, and a comment names the gap fixed by this.

## Diagnostics and field roles
Lines: 382-442
A useEffect logs a warning when there are rows, no renderer and no fields, listing the type of the render prop and the first keys of a row, and detects an unconverted fn lambda array. The comment says the hook must stay above early returns to follow the rules of hooks. A second effect scrolls the selected row into view once per selected id, using a ref that remembers the last id.

Fields are sorted by role: title, avatar, overline, badge, progress, prose for caption fields and body for the rest. fireAction is navigation first with an early return, so a navigating action never also emits. handleActionClick stops propagation and calls it.

## Row actions and early states
Lines: 444-544
renderItemActions builds the action cluster for a row. The onPrimary flag recolours actions for a filled surface, such as a sent message bubble, because a ghost button would be dark on purple. It filters the actions through the rowActions hook, splits them into inline and overflow by maxInlineActions with slice, and renders Buttons plus a Menu for the overflow. Setting the click handler on the cluster stops the row click from also firing when the menu trigger is used.

handleRowClick returns a handler that emits UI: plus itemClickEvent with a typed ItemActionPayload. Early returns cover loading, error and empty. In the empty case a message of an empty string makes the list say nothing, unless a title or action was declared, and with drag and drop on, the empty state is rendered inside the drop wrapper so an empty kanban column can still accept drops.

```mermaid
stateDiagram-v2
[*] --> Loading
Loading --> Error : error
Loading --> Empty : no rows
Loading --> Rows : rows
Rows --> Rows : show more
```

## The feed variant
Lines: 546-748
The variant flags are derived first. For the feed variant, rows are grouped with groupRows when groupBy is set, and helper closures read the sender, time, display name and avatar through getNestedValue. continues decides whether a row joins the previous author's block, when the sender is the same and the time gap is within feedGroupMinutes, computed in milliseconds.

Each row renders an avatar or a hover time stamp in a narrow column, an author header with the time unless it continues the previous row, the message text, meta fields as badges or captions, and a reply line with small avatars of the people who replied, which emits UI: plus replyEvent. A floating action bar shows on hover for fine pointers, and a Menu replaces it on coarse pointers.

## The message variant
Lines: 750-876
The message variant draws chat bubbles. The sender label can come from a separate field, so an id keyed thread shows a name. A row is sent when currentUser equals its sender, which right-aligns it and uses the primary colour. The bubble shows the sender for received messages, the content, meta fields, a formatted timestamp and the action cluster. Both variants share the Show more button that raises the visible count by pageSize.

```mermaid
flowchart LR
A[variant] --> B[feed]
A --> C[message]
A --> D[default card compact]
```

## The default rows and the custom render prop
Lines: 878-1102
The last part handles the other variants. renderItem is a local function for one row, with a drag and drop wrapper, a pending flag and selection props. With a render prop, the custom card owns its chrome. Opening the row is a named overlay control below the content, primary actions stay visible in a footer, and other actions appear on hover or under a menu on coarse pointers.

Without a render prop, the fields path places each field by role. The avatar leads, a title icon appears in a tinted square, the overline sits above the title, the title is a heading or small text for compact rows, badges follow, prose fields show beneath, body fields form a meta line whose labels are only for screen readers except for booleans, and progress fields use a ProgressBar. The comment records a past fix: items-start so actions anchor to the title and not the vertical middle. A divider separates rows in the card and compact variants.

## The final output and the rest of the crate
Lines: 1104-1155
The result passes through contentSurface.provide and the drag and drop wrapper. The root Box gets flex column layout, gap, look classes and the caller's className, and the comment explains that gap does nothing on a block container, which is why flex is added. Groups render with Divider headings, the Show more button and an infinite scroll sentinel follow. displayName is set at the end. The pattern registry maps list patterns to this component, and hooks like useRowActions and useDataDnd are defined elsewhere.

```mermaid
sequenceDiagram
participant U as User
participant L as DataList
participant B as EventBus
U->>L: click row
L->>B: emit UI:itemClickEvent id row
U->>L: click action
L->>B: emit UI:action event id row
```
