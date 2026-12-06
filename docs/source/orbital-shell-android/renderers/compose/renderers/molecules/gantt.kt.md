## What this file is for
Lines: 1-30
This file renders a Gantt chart, a set of task bars laid out against a calendar, in the molecules tier of the Android shell. The public entry point is GanttRenderer, and everything above it is private to the file. The long import list brings in Compose layout, drawing, semantics and scrolling pieces, plus java.time classes used with their full names for dates.

## Task model and date helpers
Lines: 31-61
GanttTask is a private class with val properties, which in Kotlin makes read-only fields declared in the constructor. It holds id, label, status, group, a start and end LocalDate, and a reversed flag for tasks whose end falls before their start.

ganttDay turns a JsonElement into a nullable LocalDate. It uses a safe cast with an early return through the Elvis operator, treats numbers as epoch milliseconds and strings through almadarParseDateTime, which is defined elsewhere. Returning null means the value is unusable, which keeps failure in the type rather than in exceptions.

Three private extension functions on Modifier, ganttBottom, ganttStart and ganttEnd, use drawBehind to paint a one-sided border rectangle. An extension function adds a method to an existing type without changing it.

```mermaid
flowchart LR
A[JsonElement] --> B[ganttDay]
B --> C[LocalDate]
C --> D[GanttTask]
```

## Building the task list
Lines: 62-99
GanttRenderer reads the theme, the geometry and configurable field names such as titleField and startField. The tasks come from almadarRows, and mapIndexedNotNull builds one GanttTask per row, skipping rows with no usable date through return@mapIndexedNotNull null, a labeled return from a lambda. If an end exists but is before the start, the dates are swapped and reversed is set. A missing end uses a duration field or one day. The end is always made exclusive by adding a day.

## Loading, error and empty states
Lines: 100-127
A chain of if and else if picks a skeleton while loading, an error text, an empty state when there are no tasks, or the chart itself. In the chart branch the code works out the visible range from rangeStart and rangeEnd or from the tasks with two days of padding, and the total day count with ChronoUnit. offsetOf is a lambda that converts a date into an x offset. rows is a list of pairs: a group header has a name and no task, a task row has the opposite. buildList and a mutable set insert a header the first time each group is seen.

```mermaid
stateDiagram-v2
[*] --> Loading
Loading --> Error : error set
Loading --> Empty : no tasks
Loading --> Chart : tasks found
```

## Labels column and calendar header
Lines: 128-177
The code finds today, either from an at prop or the clock, the bar shape, and a map from task id to a Triple of start x, end x and row center, which is later used to draw dependency arrows. Destructuring in forEachIndexed with the underscore skips the group half of each pair. A Row holds the fixed label column on the left and a horizontally scrolling chart on the right. The header repeats one cell per day, tinting weekends and showing the day number when columns are wide enough.

## Bars, links and today marker
Lines: 178-252
Each task row gets a fill chosen by a when over the status color map, mapping words such as success and warning to palette colors with alpha. A normal bar is a clickable Box that sends the barClickEvent with the task id through onEvent. A reversed task is drawn dashed in the error color with a content description explaining the date problem.

If links exist, a Canvas draws for each link a path with three segments and a triangular arrowhead from the source bar's end to the target bar's start. Finally, a thin vertical line marks today when it falls inside the range.

```mermaid
flowchart LR
A[tasks] --> B[bars]
A --> C[geometryById]
C --> D[link arrows]
B --> E[today line]
```

The renderer registry of the shell maps the gantt pattern to GanttRenderer.
