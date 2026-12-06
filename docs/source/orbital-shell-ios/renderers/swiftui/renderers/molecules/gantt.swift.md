## What this file is for
Lines: 1-35
This file renders a Gantt chart for the iOS shell: task labels on the left and a horizontally scrolling timeline of bars on the right. It sits in the SwiftUI renderers under molecules, the tier of token styled grouped containers.

GanttMoleculeView is a struct conforming to View. It defines two private nested types. Placed is a struct holding a task's id, label, status, group, start and end dates and a reversed flag. Item is an enum with two cases carrying data: group with a string, and task with a Placed. An enum with associated values lets one array hold rows of different kinds, and a switch unpacks them.

A static day constant is 86,400 seconds. The midnight helper uses Calendar.current.startOfDay. The parseDay function accepts an optional AnyCodable: a number is treated as epoch milliseconds, a string is parsed through AtomKit.parseDate, and anything else gives nil. The guard let statements exit early on missing values.

## Placing tasks on the calendar
Lines: 37-84
The computed property placed reads the field names from props with defaults, then loops over rows from AtomKit.rows with enumerated. For each row it parses the declared end and the declared start, falling back to the end when the start is missing, and skips the row with continue otherwise.

When an end exists, a reversed flag marks tasks that finish before they start, the dates are swapped, and one day is added so the bar covers the last day. Without an end, a duration field is read, with one day as the default, and only finite positive numbers are accepted. Each result is appended as a Placed.

The items function returns plain task rows, or, when a group field is set, inserts a group heading the first time each group appears, tracking that with a Set.

```mermaid
flowchart LR
A[Rows] --> B[parseDay]
B --> C[Placed]
C --> D[Item list]
```

## Colors and the body
Lines: 86-116
The barFill function maps a status to a theme color through a statusColorMap dictionary in props and a switch over the resulting name, with eighty percent opacity and a primary default. The isWeekend helper checks the weekday component for one or seven.

The body computes an error string and the tasks, then branches. Loading shows a SkeletonRenderer, an error shows red text, no tasks shows an EmptyStateRenderer, and otherwise board draws the chart. Each branch goes through the shell's shared renderers rather than custom views.

```mermaid
stateDiagram-v2
[*] --> Loading
Loading --> Error : error text
Error --> Empty : no tasks
Empty --> Board : tasks
```

## The board
Lines: 118-179
The board function computes the geometry. It reads dayWidth, a now value that a test only at prop can pin, and the range from rangeStart and rangeEnd props or from the task dates padded by two days. It derives totalDays, chartWidth, row and header heights, and an offset closure that converts a date to an x position.

The layout is an HStack with a fixed label column on the left and a horizontal ScrollView on the right. Inside the scroll view a ZStack layers the header row of day cells, with weekends shaded and day numbers shown when there is room, then a chartRow per item, then the dependency arrows, and finally a red today marker when showToday is true and today lies in range.

## Rows and bars
Lines: 181-232
The labelCell function is a ViewBuilder with a switch over Item. A group row shows a bold caption on a muted band. A task row shows its label, truncated.

The chartRow function does the same on the timeline side. A group is a muted band. A task is a rounded rectangle bar placed with an offset and a width from the start and end positions. A reversed task is drawn dashed in the error color with an accessibility hint warning that it ends before it starts. A normal task uses barFill, and a tap gesture calls onEvent with the barClickEvent name and a payload holding the task id, via eventEnvelope. The atomId modifier adds a verification id for tests.

## Dependency arrows
Lines: 234-279
The arrows function first builds a dictionary from task id to a tuple of start x, end x and row center y. It then reads the links array and draws two Path values. The first strokes an elbow connector from the end of the source bar, across to a midpoint, down to the target row and into the target bar. The second fills a small triangle as the arrowhead. Links whose ends are missing are skipped with guard let.

GanttRenderer at the end is the ViewBuilder entry returning AnyView. The renderer registry elsewhere in the shell calls it for the Gantt pattern.

```mermaid
sequenceDiagram
participant L as Links
participant G as Geometry map
participant P as Path
L->>G: from and to ids
G->>P: elbow points
P->>P: arrowhead triangle
```
