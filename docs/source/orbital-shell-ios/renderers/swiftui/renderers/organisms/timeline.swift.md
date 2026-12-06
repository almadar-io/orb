## What this file is for
Lines: 1-28
This file draws the timeline organism for the iOS shell's SwiftUI renderers: a list of events with icons, titles, dates, descriptions, tags and actions, laid out vertically or horizontally. The tier comment says organisms are List, Form or ScrollView fragments.

TimelineOrganismView is a View struct with props, onEvent and the theme from the environment. The computed property items uses the items prop when it is not empty. Otherwise it builds items from the entity rows. It reads four configurable field names, and for each row, using enumerated to get an offset, creates a var dictionary with an id, a title and a status that defaults to pending. A description and a date are added only when the field name is set and the value is non-empty, with the if clause combining a boolean test and optional bindings separated by commas. The helpers AtomKit.rows, rowKey, cell and scalar are defined elsewhere.

```mermaid
flowchart LR
A[items prop] --> C[items]
B[entity rows and field names] --> C
C --> D[entry]
```

## The body states and layouts
Lines: 30-62
body picks a state: a skeleton while loading, an ErrorStateRenderer with a Timeline error title, an EmptyStateRenderer with a No events fallback, or the timeline. The look prop decides the layout. Any look beginning with vertical, tested with hasPrefix, draws a VStack whose spacing is smaller for vertical-compact. Otherwise a horizontal ScrollView draws the entries in an HStack. Both call entry with a last flag and a vertical flag. The atomSurface modifier and accessibility container finish the view.

```mermaid
stateDiagram-v2
[*] --> Loading
Loading --> Error : error text
Loading --> Empty : no items
Loading --> Vertical : vertical look
Loading --> Horizontal : other look
```

## Status and entries
Lines: 64-111
status returns a tuple with an icon, a tone and a line colour, chosen by a switch on the item status: complete, active, error or the default pending. The tuple has named elements, so callers write style.icon.

entry builds one event. It picks an icon, using the item's own icon when given. It chooses a layout as AnyLayout, an HStackLayout for vertical timelines and a VStackLayout for horizontal ones, a way to switch axis at runtime with one expression. The marker column shows the icon and, unless last, a vertical connecting line. The text column shows the title, a formatted date, the description, tags as badges, and item actions as buttons built with AtomKit.actionProps, passing the item as the row. Bottom padding is dropped for the last entry. The verificationContainer modifier, defined elsewhere, tags the entry with its id for tests.

## How the rest of the crate uses it
Lines: 114-121
TimelineRenderer is a ViewBuilder function returning AnyView. Type erasure lets a registry defined elsewhere keep every renderer under one signature of props, optional modifier and onEvent.
