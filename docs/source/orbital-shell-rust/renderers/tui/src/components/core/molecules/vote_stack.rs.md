## What this file is for
Lines: 1-17
This is a generated terminal renderer for the vote-stack pattern. The generator script named in the header comments writes it. It is one of the molecule renderers in the TUI renderer's core components in the Rust shell.

VoteStackRenderer is a unit struct with no fields and an associated constant NAME of vote-stack. The imports are the PatternRenderer trait, orbital_core client helpers and Value, and ratatui Rect and Frame.

## The render method
Lines: 19-44
The PatternRenderer impl returns NAME from pattern_name. In render, get_number_or reads count with a default of 0.0, and the as i64 cast truncates the float to an integer. The renderer then builds a vector of three Lines with the vec macro: an up triangle, the count formatted into a string, and a down triangle. Paragraph::new accepts that vector because it converts anything that can become Text. The result is a vertical stack with no border. A cast with as is a plain numeric conversion that never fails but may lose precision.

```mermaid
flowchart LR
A[count prop] --> B[i64 count]
B --> C[Three lines]
C --> D[Paragraph]
D --> E[Frame]
```

## How the crate uses it
Lines: 44-44
The renderer registry looks renderers up by pattern name and calls render. That registration is defined elsewhere in the crate.

```mermaid
sequenceDiagram
participant R as Registry
participant V as VoteStackRenderer
R->>V: pattern_name
V->>R: vote-stack
R->>V: render
```
