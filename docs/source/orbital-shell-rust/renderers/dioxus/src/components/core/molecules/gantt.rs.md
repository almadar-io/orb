## What this file is for
Lines: 1-28
This file renders the gantt pattern for the Dioxus renderer: a timeline chart where each task is a horizontal bar, optionally grouped, with dependency links and a marker for today. The header comment says it mirrors Gantt.tsx on the web. GanttRenderer is a unit struct with an associated constant NAME, and everything happens inside one long render method.

The imports bring in cn and pattern_spec, BOX_ATOM_BASE, the helpers and the recurse module of orbital_core. The render method has the signature every renderer shares, with props, an optional entity, a view and the registry.

## Date helpers inside render
Lines: 29-79
The method starts with nested functions, items declared inside a function body that only that body can see. days_from_civil turns a date into a day count since the epoch and day_of_month does the reverse for the day number. parse_day reads a day from a number of milliseconds or from a string that starts with a year, a month and a day, and returns Option of i64. The slice get calls and parse with ok and the question mark return None on bad text.

nested walks a dotted path through an object and returns a reference. The lifetime a, written with an apostrophe, says the returned reference lives as long as the row it points into, so no copy is needed. text_of turns an optional Value into a String, with an empty string for missing or null values.

```mermaid
flowchart LR
A[parse_day] --> B[days_from_civil]
C[nested] --> D[row field]
E[text_of] --> F[label text]
```

## Reading props and placing tasks
Lines: 80-159
The code reads the field names for title, start, end, status and group, the day width, the click event, error and loading state, and a status color map. Tasks come from the tasks prop or, when it is empty, from the entity rows through get_entity_rows_from.

Each row becomes a tuple in the placed vector: id, title, status, group, start day, end day and a reversed flag. A let-else with or falls back to the end date when there is no start, and skips the row with continue when neither exists. If the end is before the start, the bar is flipped and marked reversed. With no end date, a duration field gives the span, and a match guard checks that it is a positive finite number, otherwise one day is used.

## Early states and the axis
Lines: 160-206
Loading shows a loading-state spec, an error shows a red text, and no tasks shows an empty-state. The registry draws these through spec values. The axis start and end come from rangeStart and rangeEnd or from the smallest and largest placed days with a margin of two days. The total number of days and the chart width follow, and a closure offset turns a day into a pixel position.

## Items, links and days
Lines: 207-306
The items vector mixes group rows and task rows, using a boolean first field to tell them apart. A group row is added the first time a group name appears. Each task gets a bar class from the color map through a match on the status color, and a dashed red class when its dates are reversed.

geometry holds, for each task row, the left edge, the right edge and the vertical middle. The link paths are built from the links prop: each finds its two tasks with find and the question mark, and draws an elbow path with a small arrow head. The days vector holds one entry per day with a weekend flag, computed from the day number with rem_euclid, which stays positive for negative numbers. A today offset is computed from the system time with web_time and kept only when it is inside the axis.

```mermaid
flowchart LR
A[placed tasks] --> B[items]
B --> C[geometry]
C --> D[link paths]
A --> E[axis range]
```

## Layout and the final markup
Lines: 307-460
A long block builds class and style strings, mostly with cn and format!. The rsx output has a scrolling root, a sticky header with one cell for each day, and a body with rows. Group rows show a label. Task rows show a sticky label and a bar placed with left and width styles. The bar carries data attributes, a title and role when dates are reversed or clicks are enabled, and its onclick closure sends the click event with the task id through the sink.

An svg overlay draws the link paths with path and polygon elements, and a thin line marks today when showToday is on.

The registry module registers GanttRenderer under gantt. Programs supply tasks or rows with date fields, and listen for the bar click event.

```mermaid
sequenceDiagram
participant U as User
participant B as task bar
participant S as sink
U->>B: click
B->>S: barClickEvent with id
```
