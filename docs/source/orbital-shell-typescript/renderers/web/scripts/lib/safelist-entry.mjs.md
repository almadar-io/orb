## The safelist entry helper
Lines: 1-4
This four-line module exports one function, safelistEntryLine. It returns the text of one line for the Tailwind preset's safelist array, given a class name. The doc comment says the line is a double-quoted JavaScript string when the class holds a single quote, and a single-quoted string otherwise.

The function tests the class with includes for a single quote. If there is one, it uses JSON.stringify to produce a correctly escaped double-quoted string; otherwise it wraps the class in single quotes by hand. Both forms are indented two spaces and end with a comma, so the result can be pasted straight into an array literal. A conditional expression chooses between the two template strings.

```mermaid
flowchart LR
A[Class name] --> B[Has single quote]
B -->|yes| C[JSON stringify line]
B -->|no| D[Single quoted line]
```

## How the crate uses it
Lines: 4-4
The safelist audit script imports it to build the lines it appends to the preset file in fix mode. No other file in this batch uses it.
