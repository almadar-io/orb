## What this file is for
Lines: 1-17
This is a generated terminal renderer for the star-rating pattern, produced by the generator script named in the header comments. It lives in the molecules folder of the TUI renderer's core components, in the Rust shell.

StarRatingRenderer is a unit struct with no fields. Its associated constant NAME holds the string star-rating. It imports the PatternRenderer trait from the crate root, orbital_core client helpers, Value, and the ratatui Rect and Frame types.

## The render method
Lines: 19-44
The PatternRenderer impl returns NAME from pattern_name and draws in render. The render method receives a mutable Frame, an area Rect, borrowed props as a Value, and an unused entity and context, marked with leading underscores.

The body reads two numbers from props with get_number_or, a helper from the client helpers: value defaults to 0.0 and max defaults to 5.0. Each is cast to usize with as, which truncates the float and clamps negatives to zero. The stars string is built by iterating the range 0 to max, using map with a closure that returns a filled star when the index is below value and an empty star otherwise, then collect gathers the chars into a String. collect works because String implements FromIterator for char. The result becomes a Line inside a Paragraph with a bordered Block.

```mermaid
flowchart LR
A[props] --> B[value and max]
B --> C[star string]
C --> D[Paragraph]
D --> E[Frame]
```

## How the crate uses it
Lines: 44-44
The renderer registry looks renderers up by the pattern name returned from pattern_name and calls render with the frame area. The registry code is in other files and is not shown here.

```mermaid
sequenceDiagram
participant R as Registry
participant S as StarRatingRenderer
R->>S: pattern_name
S->>R: star-rating
R->>S: render
```
