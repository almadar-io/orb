## What this file is for
Lines: 1-11
This file is the terminal renderer for the range-slider pattern in the Rust shell's ratatui backend. A TypeScript generator wrote it, so edits belong in the generator or the pattern source. The imports bring in the PatternRenderer trait, the client helpers, Value, and ratatui's Rect and Frame.

## The renderer type and its trait
Lines: 12-23
RangeSliderRenderer is a unit struct. Its inherent impl declares the associated constant NAME as range-slider, and the PatternRenderer impl returns it from pattern_name as a borrowed static str. The trait is defined elsewhere.

```mermaid
classDiagram
PatternRenderer <|-- RangeSliderRenderer
RangeSliderRenderer --> NAME : constant
```

## The render method
Lines: 24-45
render reads min, max and value with get_number_or, with defaults of 0, 100 and min. It computes the position of the value as a ratio: value minus min, divided by the span max minus min. The span goes through max(1.0) first, which stops a zero or negative span from dividing by zero, and clamp from 0.0 to 1.0 keeps the ratio in range. Both max and clamp are methods on f64.

Instead of a Paragraph, the code uses ratatui's Gauge widget. Gauge::default builds an empty one, then block adds a bordered Block, ratio sets the filled fraction and label prints the value as a whole number. The chain is the builder pattern, and frame.render_widget paints the Gauge at the area.

```mermaid
flowchart LR
A[min max value] --> B[ratio clamp]
B --> C[Gauge]
C --> D[render_widget]
```

## How the crate uses it
Lines: 46-46
The file ends with the impl's closing brace. The atoms module declares this file and the crate's registry resolves the pattern name range-slider to it. The registry is defined elsewhere.
