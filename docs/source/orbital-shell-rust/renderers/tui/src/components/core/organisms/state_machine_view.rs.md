## What this file is for
Lines: 1-34
This is a generated terminal renderer for the state-machine-view pattern, written by the generator script named in the header comments. It is an organism renderer in the TUI renderer's core components in the Rust shell.

StateMachineViewRenderer is a unit struct with an associated constant NAME of state-machine-view. The PatternRenderer impl returns it from pattern_name, and render takes a mutable Frame, an area Rect, borrowed props, and an unused entity and context.

## Loading and error states
Lines: 35-49
The body reads isLoading as a bool and error as a string. If loading, it draws a single line with a loading symbol and returns early. A bare return in a function with no result type simply ends it. If the error string is not empty, it draws a warning line in red, using the style method on a Line, and returns again. These early returns keep the main path flat, a pattern known as guard clauses.

```mermaid
stateDiagram-v2
[*] --> Loading : isLoading
[*] --> Error : error set
[*] --> Layout : otherwise
Loading --> [*]
Error --> [*]
Layout --> [*]
```

## Title and states
Lines: 50-73
Otherwise the title is read with the default State Machine and layoutData is looked up as an Option. The first line is the title styled cyan. When layoutData is present, if let binds it, and the nodes and edges arrays are read from it. A line reports their counts. Then the first six nodes are listed. Each node label falls back to its id and then to a question mark, by nesting get_string_or calls. The active flag chooses a filled or empty circle. The line is styled green when active and plain otherwise, with an if expression as the argument to style.

```mermaid
flowchart LR
A[layoutData] --> B[nodes]
A --> C[edges]
B --> D[first six]
D --> E[marked lines]
```

## Drawing and use
Lines: 74-84
The lines become Text in a bordered Paragraph titled state-machine-view. The loading and error cases skip this final draw. The registry finds the renderer by pattern name and calls render; that registration is defined elsewhere in the crate.
