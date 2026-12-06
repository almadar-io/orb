## What this file is for
Lines: 1-60
DataGrid is the schema-driven card grid of the web renderer. The header says it was extracted from the CardGrid organism with the complexity removed: no built-in search, sort, filter, pagination, selection or bulk actions. It accepts a fields config for how each value is drawn and an itemActions list that wires buttons to the event bus, and it uses atoms only inside.

The import list is long because the grid touches many parts of the shell. From @almadar/core it takes actionTestId and ACTION_OVERFLOW_TESTID plus the types A11yProps, SkeletonSpec, EntityRow, EventKey, EventEmit, FieldValue and EntityFieldName. From @almadar/core/patterns it takes payload types. Local imports cover item move animations, row action hooks, formatting, drag scrolling, drag and drop through useDataDnd, a menu, a skeleton, the empty state and many atoms. A module-level logger named almadar:ui:data-grid is created.

DataGridField is a type alias for DisplayField, the shared display-field shape, so a DataGrid field declares its title, badge, format and colour in one common place.

## Item actions and props
Lines: 62-171
DataGridItemAction has a label, an optional event of type EventKey, a navigatesTo route, an icon, a variant, a when condition and a payload. The comments explain the contract: a navigating action never emits an event, when is authored in the language as a function over the row and decides if the button is drawn, and payload adds keys to the emitted data, which already holds id and row.

DataGridProps extends three interfaces: DataDndProps, EmptyStateSlotProps and A11yProps. entity is a readonly list of rows, tagged by comment as the collection entity. fields and columns are aliases, since the compiler emits columns. The rest are itemActions, itemClickEvent with an ItemActionPayload, maxInlineActions, scrollX for kanban rows, fillHeight, cols limited to a union of 1 through 6, gap, minCardWidth, className, loading, skeleton and error states, imageField, selection props, infinite scroll props, children and renderItem render props, itemEnter animation, pageSize, a look, surface and relationsData. The JSDoc has tags like @capabilities, @fieldsContract and @minWidth that discovery tools read.

```mermaid
classDiagram
DataGridProps --|> DataDndProps
DataGridProps --|> EmptyStateSlotProps
DataGridProps --|> A11yProps
DataGridProps --> DataGridField : fields
DataGridProps --> DataGridItemAction : itemActions
```

## Helpers and look styles
Lines: 173-204
renderIconInput draws an icon from either a name or a component, using the typeof check on the input. fieldLabel returns the name unchanged. gapStyles maps gap names to Tailwind classes. lookStyles is a Record keyed by NonNullable<DataGridProps['look']>, an indexed access type with NonNullable removing undefined, so the keys are exactly the look names. The selectors with [&>*]: apply styles to the children of the grid, so one class string restyles every card.

## Hooks and state
Lines: 206-314
DataGrid is a plain function with a very long destructured parameter list, defaults included. It gets the bus, nav stack, item move helpers, row action hooks, translation, surface and format context. The item move hooks animate cards as they join, leave or change place, and useNewItemMoveScope makes a scope that nested lists share, so a card can glide between them.

State holds the selected ids in a Set and how many items are visible. fieldDefs and actionDefs are coerced to arrays with Array.isArray, and a comment explains why: a transient render can hand the component an unresolved forward string, and rendering an empty grid is better than a TypeError. entityRows normalises the entity, and useDataDnd adds drag and drop and returns the ordered items. The visible slice is cut by pageSize.

toggleSelection and toggleAll use the functional setState form on a Set copy and emit the selection event with the selected ids as a payload typed SelectionChangePayload, so what is emitted is checked by the compiler.

## Fields, actions and the render prop
Lines: 316-386
Fields are sorted into roles: the title field, badge fields, an icon field and body fields. cardActionsFor applies a card geometry rule with a long comment: at most one primary action stays inline and everything else goes into an overflow menu, so extra actions cannot squeeze the title. It uses the row actions hook to filter by the when condition, then splits into visible, inline and menu lists.

fireAction does navigation first and returns early, so a navigating action never also emits, and an action with no event never emits UI:undefined. Otherwise fireRowAction runs. handleActionClick stops propagation. The renderItemFn logic accepts a per-item renderer from either children or renderItem, because the compiled path and the interpreted path pass it differently. A comment names the gap this fixed, where every compiled grid rendered zero items.

A useEffect placed above the early returns logs a warning when rows exist but there is nothing to render them. The comment explains the rule of hooks: all hooks must run on every render, so effects go before any early return.

```mermaid
flowchart LR
A[itemActions] --> B[rowActions filter]
B --> C[inline primary]
B --> D[overflow menu]
C --> E[fireAction]
D --> E
```

## Layout and early states
Lines: 388-450
gridTemplateColumns uses auto-fit with a minimum card width when cols is not set. colsClass maps the number of columns to container query classes, so columns follow the grid's own width and not the viewport. asRows is true for a single column without scrolling or a render prop. useDragScrollX and useFillToViewportBottom return callback refs, and stripRef is a useCallback that calls both, because one element may need two ref callbacks.

Early returns follow: loading shows a Skeleton, an error shows its message, and an empty list shows an EmptyState. When drag and drop is enabled, the empty state is still wrapped, so an empty kanban column can accept drops. Selection flags are computed after that.

## Rendering the items
Lines: 452-814
The output passes through contentSurface.provide and dnd.wrapContainer inside an ItemMoveScopeProvider. A selection toolbar shows when something is selected. The grid Box picks classes for rows or cards, horizontal scrolling with snap, and fill height, and a style for column templates and sizes.

Each item gets an id, selection state, actions, an optional click handler that emits UI: plus itemClickEvent with the id and row, and a wrapper for drag and drop. With a render prop, the card draws the custom content, a stretched invisible control for clicks and a corner action cluster shown on hover. Otherwise the fields path builds the title text, which can resolve a relation id to a label, the body with caption text, label and value pairs, boolean Badges and progress bars, an optional image with a placeholder, selection Checkbox, badges coloured by colorMap, and the action cluster of at most one primary Button and a Menu.

## Show more, infinite scroll and the rest of the crate
Lines: 815-840
When pageSize cuts the list, a Show more Button raises the visible count. With infiniteScroll and loadMoreEvent, an InfiniteScrollSentinel asks for more. displayName is set at the end. The pattern registry and generated code use DataGrid for card galleries and boards, and the sibling DataList covers row based lists. Hooks like useRowActions and the DnD helper are defined elsewhere.

```mermaid
stateDiagram-v2
[*] --> Loading
Loading --> Error : error
Loading --> Empty : no rows
Loading --> Cards : rows
Cards --> Cards : show more
```
