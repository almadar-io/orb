## What this file is for
Lines: 1-31
This is a generated terminal renderer for the dock-layout pattern, written by the generator script named in the header comments. It is an organism renderer in the TUI renderer's core components in the Rust shell.

DockLayoutRenderer is a unit struct with an associated constant NAME of dock-layout. The PatternRenderer impl returns that name from pattern_name, and render takes a mutable Frame, an area Rect, borrowed props, and an unused entity and context.

## The has closure
Lines: 32-34
After local imports, the code defines a closure named has. It takes a key string, treats props as an object, gets that key, and reports whether it is present with is_some. The closure captures props by reference, which is why it can be called many times without moving anything. A closure is an anonymous function that can use variables from the scope around it.

```mermaid
flowchart LR
A[props] --> B[has closure]
B --> C[region present]
```

## Describing the regions
Lines: 35-64
A mutable Vec of String collects region descriptions. If a rail is present, it pushes the rail with its width, read as a number with a default of 56 and cast to i64. The sidebar is pushed only when present and not collapsed, using get_bool_or with a default of false. The word main is always pushed. A secondary sidebar follows with the same present and not collapsed rule and a default width of 280. These are joined with a vertical bar into the first Line of a vec.

Then a bottom panel line is added when present and not collapsed, with a percentage default of 30, and a status bar line when present. The code describes each region in words and numbers, rather than splitting the screen, so the terminal view is a summary of the layout.

```mermaid
stateDiagram-v2
[*] --> Rail
Rail --> Sidebar : present
Sidebar --> Main : not collapsed
Main --> Secondary : present
Secondary --> Bottom : not collapsed
Bottom --> [*]
```

## Drawing and use
Lines: 65-71
The lines become Text in a Paragraph with a bordered Block titled dock layout. The registry finds this renderer by pattern name and calls render; that registration is defined elsewhere in the crate.
