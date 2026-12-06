## What this file is for
Lines: 1-9
This small module groups entity rows by a field for display. It imports the EntityRow type from core, the DisplayFieldFormat type, formatValue and the FormatContext type from the renderer core, and getNestedValue from the sibling file. The doc comment says it buckets rows by a field in first-seen order. With a format, the formatted value is both the bucket and its label, so a date format gives one bucket per day. Without a format, the raw value is used.

## The grouping function
Lines: 10-25
groupRows takes a readonly array of rows, a field path, an optional format and a format context that defaults to an empty object. It returns an array of objects with a label and a mutable array of items. Using a default parameter value for the context lets callers omit it.

It builds a Map from string key to a list of rows. For each row it reads the value with getNestedValue, so dotted paths work. The key is the formatted value when a format is given, with the raw value turned into undefined when it is null, and otherwise the string form of the raw value, with an empty string for missing values. The row is pushed onto an existing group or starts a new one. A Map keeps insertion order, which is why groups appear in first-seen order. The result maps the entries into label and items objects with Array.from.

```mermaid
flowchart LR
A[rows] --> B[getNestedValue]
B --> C[key]
C --> D[Map of groups]
D --> E[label and items list]
```

List and table display components in the renderer, defined elsewhere, call groupRows when a group-by field is declared.
