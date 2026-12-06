## What this file is for
Lines: 1-38
This file defines DetailPanelRenderer, an organism-tier Compose renderer that shows one record: a header with title, status badges and actions, then either sections or a list of fields. It has the usual props, Modifier and onEvent signature.

The record data is the entity prop, using the first element when it is an array, else the initialData object, else an empty object, chained with the elvis operator. The fields prop mixes entries: objects that already carry a value and no name or key become detail fields, and the rest, plus fieldNames, go through almadarFields. Sections, actions, backAction, status, closeEvent and maxInlineActions are read next. The title falls back to the formatted value of a heading field. rowPayload carries the id and the full row for events. The close action is the action whose event equals closeEvent, and the others are the rest, compared by identity with the not identical operator.

```mermaid
flowchart LR
A[entity or initialData] --> B[data]
C[fields prop] --> D[detail fields]
C --> E[field list]
B --> F[title and rows]
```

## Helpers for badges and inline actions
Lines: 39-49
inlineOf is a local function reshaping an action into the JSON form that AlmadarRowActions expects. statusBadges is a composable lambda that draws the status badge, then a badge for every field whose variant is badge, with its text formatted and an optional labels map applied, and a variant from almadarBadgeVariant. Empty values are skipped.

## Loading, error and the panel
Lines: 50-88
After handling the loading and error cases, the panel is a composable lambda taking a Modifier, so it can be drawn in two containers. It is a LazyColumn, which only composes visible items. The first item is the header Row: an optional back button, an optional avatar built from the avatarField, the title with status badges, a subtitle, and the action buttons. The first maxInline actions are inline and the rest go to an overflow, and a close button appears if a close action exists.

## Sections and fields
Lines: 89-129
If sections exist, each becomes an item with a heading when there is more than one, and rows of label and value, where an entry is either an object with a label and value or a field path. Missing values show an em dash. Otherwise two items blocks run: first the detail fields, then the regular fields, skipping badges and the title field. A progress variant draws AlmadarProgress when the value is a number.

## Container and use
Lines: 130-140
When slideOver is set, the panel is placed at the top end with a maximum width and a card fill; otherwise it fills the available space. The shell resolves this renderer by pattern name. Helpers like almadarFields, formatFieldValue and AlmadarRowActions are defined elsewhere in the package.

```mermaid
stateDiagram-v2
Loading --> Error : error prop
Loading --> Ready : data arrives
Ready --> SlideOver : slideOver true
```
