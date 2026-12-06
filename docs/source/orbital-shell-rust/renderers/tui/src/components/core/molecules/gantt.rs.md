## What this file is for
Lines: 1-11
This file is a generated terminal renderer for the gantt pattern, in the TUI renderer of the Rust shell. The header names the TypeScript generator that wrote it. The imports bring in the PatternRenderer trait, the orbital_core client helpers, Value, and the ratatui Rect and Frame types.

## The renderer type
Lines: 12-22
GanttRenderer is a unit struct. Its associated constant NAME holds gantt, and the PatternRenderer impl returns it from pattern_name as a borrowed string slice.

```mermaid
flowchart LR
A[GanttRenderer] -->|has const| B[NAME]
A -->|implements| C[PatternRenderer]
C --> D[render]
```

## Reading the field names
Lines: 24-38
The render method reads the tasks array and four field names from the props: titleField, statusField, startField and endField. Each uses get_string_or with a default such as title or status. This lets the same renderer work on any row shape, because the props say which keys hold the data.

## Building one line per task
Lines: 39-70
If the rows are empty, the code shows a single line, No scheduled items. Otherwise it maps each row. as_object returns an Option of a map, and and_then chains lookups: get the field by key, then as_str to get text, and unwrap_or supplies an empty string. For start and end it uses map with format_value, a helper that turns any Value into text, and unwrap_or_default gives an empty String. Chaining Option methods avoids nested matches.

Each row becomes a line with the title, the start and end joined by an arrow, and the status in brackets. The if expression returns a Vec of Line from either branch. The lines are drawn in a bordered Block titled Gantt.

```mermaid
flowchart LR
A[tasks array] --> B[empty check]
B -->|empty| C[No scheduled items]
B -->|rows| D[read four fields]
D --> E[format one Line]
C --> F[Paragraph in Block]
E --> F
```

## How the crate uses it
Lines: 70-70
The molecules module beside this file registers the renderer by its pattern name, and the shell calls it when a gantt node appears.
