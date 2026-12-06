## What this file is for
Lines: 1-63

Gantt is a React molecule in the web renderer of the TypeScript shell. It is a view only timeline: task bars on a day axis, optional group headers, SVG arrows for dependencies, a marker for today, and horizontal scrolling. There is no drag editing and no zoom. The bar placement comes entirely from fields on the rows.

The header says the field mapping follows CalendarGrid: the host names its own columns, such as titleField and startField, instead of renaming entity fields. GanttLink is an interface with a from and a to task id. Four constants set the geometry: DAY_MS, row height, header height and label width. BAR_CLASS is a Record keyed by BadgeVariant that maps each variant to a Tailwind class pair for normal and hover states.

## Props and internal types
Lines: 57-131

GanttProps extends A11yProps. tasks is a readonly array of EntityRow, and its comment says the pattern tooling tags it as an entity collection. The field mapping props are titleField, startField, endField, durationField, statusField and groupField. Others are a status color map, range start and end, a today flag, day width, a bar click event, a surface mode, loading and error. Readonly arrays document that the component will not change the caller's data.

PlacedTask is an internal interface for a task after its dates are parsed, including a reversed flag for a row whose end comes before its start. parseDay returns a Date at local midnight or null. It accepts a FieldValue, a Date or undefined, copies a Date before changing it, and checks Number.isNaN on the time value to reject bad input. DisplayItem is a discriminated union, with a kind of group or task, so a switch on kind narrows the type.

```mermaid
classDiagram
GanttProps --> EntityRow : tasks
GanttProps --> GanttLink : links
PlacedTask --> EntityRow : row
DisplayItem --> PlacedTask : task kind
```

## Placing tasks and computing the axis
Lines: 132-245

Gantt is a function with destructured, defaulted props. The first useMemo turns rows into PlacedTask values. A row with only an end is a milestone on that day. A reversed row uses the two dates it carries, and the bar covers its last day by adding one day to the end. A row with no end uses the duration field in days, or one day. The id comes from the row id or its index, and every field is turned into a string with a fallback.

The second useMemo computes the axis start and end as a tuple. Without explicit range props it extends two days before the earliest start and after the latest end, using spread arguments to Math.min and Math.max, and with no tasks it uses today and thirty days. A guard makes sure the end is after the start. The total days and the chart width follow, and dayOffset converts a date into pixels.

displayItems builds the row list, adding a group header the first time each group appears, tracked with a Set. barGeometry builds a Map from task id to the bar's left and right edges and its vertical center, for the arrows. days lists every date on the axis, and todayOffset is null when today is outside the range.

## Early returns and the grid
Lines: 246-361

Loading, error and no data cases return LoadingState, a plain error text and EmptyState before the main layout. The main return calls contentSurface.provide with a scrolling Box, as DocumentViewer does.

The header is sticky and has one cell per day, with weekend shading from getDay, a month and year label on the first day of each month using toLocaleDateString with the format locale, and a day number when the day width is at least twenty pixels. The rows are mapped from displayItems and split by kind. A group row shows a label cell and an empty chart area. A task row has a sticky label cell and a bar Box positioned by pixel offsets.

The bar color uses badgeVariantFor with the status and the color map, looked up in BAR_CLASS. A reversed task shows a dashed error bar with a data attribute and a tooltip. When barClickEvent is set, the label and the bar get action and actionPayload props with the task id, so the atom emits the UI event.

## Dependency arrows and use
Lines: 362-409

When there are links, an SVG layer is drawn over the chart area. A marker definition makes the arrowhead. For each link the code looks up both bars in barGeometry and skips the link if either is missing. It draws a path with straight segments, going right from the end of the source bar, vertically to the target row, and then to the start of the target bar, with a minimum horizontal gap of eight pixels.

The today marker is a thin red Box placed at the label width plus the today offset. The component sets displayName at the end.

Project and roadmap pages use this molecule, bound to a task entity. The helpers getNestedValue and badgeVariantFor come from the renderer lib folder, and the surface hooks from the renderer core.

```mermaid
flowchart LR
A[Task rows] --> B[placed tasks]
B --> C[axis range]
B --> D[bar geometry]
D --> E[Dependency arrows]
C --> F[Day header]
```
