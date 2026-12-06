## What this file is for
Lines: 1-11
This file is the terminal renderer for the progress-bar pattern in the Rust shell's ratatui backend. A TypeScript generator wrote it, so edits belong in the generator or the pattern source. The imports bring in the PatternRenderer trait, the client helpers, Value, and ratatui's Rect and Frame.

## The renderer type and its trait
Lines: 12-23
ProgressBarRenderer is a unit struct. Its inherent impl declares the associated constant NAME as progress-bar, and the PatternRenderer impl returns it from pattern_name as a borrowed static str. The trait is defined elsewhere.

```mermaid
classDiagram
PatternRenderer <|-- ProgressBarRenderer
ProgressBarRenderer --> NAME : constant
```

## The render method
Lines: 24-46
render reads value and max with get_number_or, with defaults of 0 and 100. It divides them and calls clamp from 0.0 to 1.0, which pins the ratio into range, so a value above max or a negative one cannot overflow the bar. Multiplying by 100 and casting with as i64 gives a whole percent.

The number of filled cells is the percent divided by ten, using integer division on a usize. The bar string joins that many full-block characters with 10 minus that many dashes, using str::repeat, plus the percent, all through format!. Since filled is at most 10, the subtraction cannot underflow. If it could, an unsigned subtraction would panic in a debug build. A Paragraph draws the line at the area.

```mermaid
flowchart LR
A[value and max] --> B[clamp ratio]
B --> C[percent]
C --> D[filled cells]
D --> E[bar string]
```

## How the crate uses it
Lines: 47-47
The file ends with the impl's closing brace. The atoms module declares this file and the crate's registry resolves the pattern name progress-bar to it. The registry is defined elsewhere.
