## What this file is for
Lines: 1-17
This is a generated terminal renderer for the tabbed-container pattern, written by the generator script named in the header comments. It is an organism renderer in the TUI renderer's core components in the Rust shell.

TabbedContainerRenderer is a unit struct with no fields. Its associated constant NAME holds tabbed-container. It imports the PatternRenderer trait, orbital_core client helpers and Value, and ratatui Rect and Frame.

## Reading the labels
Lines: 19-44
The PatternRenderer impl returns NAME from pattern_name. In render, get_array reads the tabs list. A closure maps each tab to its label: the tab as an object, then the label key, then a string, with an empty default and an owned String. These are Option combinators, and each step runs only on Some. The collect call gathers the result into a Vec of String, as the type annotation requests.

```mermaid
flowchart LR
A[tabs] --> B[label per tab]
B --> C[Vec of String]
```

## Drawing the strip
Lines: 45-51
The labels are joined with two spaces, a bar and two spaces into one Line, drawn in a bordered Paragraph. The terminal shows the tab names in a row, without the tab content and without an active marker.

```mermaid
sequenceDiagram
participant R as Registry
participant T as TabbedContainerRenderer
participant F as Frame
R->>T: render
T->>F: render_widget Paragraph
```

## How the crate uses it
Lines: 51-51
The registry finds the renderer by pattern name and calls render. That registration is defined elsewhere in the crate.
