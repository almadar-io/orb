## What this file is for
Lines: 1-16
This file renders the split pattern, two panes side by side with a chosen width ratio. The doc comment says it mirrors the web Split molecule. SplitRenderer is a unit struct with a NAME constant. It takes the first two child patterns as the left and right pane.

## The ratio table
Lines: 17-31
ratio_widths matches a ratio string such as 1:2 or 3:1 and returns a pair of width classes as &'static str, for example w-1/3 and w-2/3. The underscore arm returns two empty strings, so an unknown ratio adds no widths. A match on a string literal is the usual way to build a lookup table in Rust that the compiler can check.

```mermaid
flowchart LR
A[ratio] --> B[ratio_widths]
B --> C[left width]
B --> D[right width]
```

## Reading props
Lines: 32-73
render picks the ratio, gap and alignment classes with match expressions. The breakpoint prefix comes from stackBreakpoint and is one of the container query prefixes such as @md:. Three more props set extra classes for the pane and the root. children.first() and children.get(1) return Options of a reference to the first two child entries, so a missing pane is just None and not a panic.

## Stacked or side by side
Lines: 74-118
A tuple of four Strings is chosen by an if else on the stack flag. When stacking, each pane is full width on narrow containers and takes its ratio width above the breakpoint, and the row is a column that becomes a row. When not stacking, the row is always a row. Both branches return the same tuple type, which is why some values are converted with to_string and others built with format. reverse adds flex-row-reverse.

The panes are built once as an rsx value, with an if let that draws the child through view.render_child when one exists. An rsx value is an Element, so it can be stored in a variable and used in two places.

```mermaid
stateDiagram-v2
[*] --> Stacked : stackOnMobile
[*] --> Row : not stacked
Stacked --> Row : above breakpoint
```

## The tree and use
Lines: 119-127
If stacking, the output has an outer container div and an inner row div. Otherwise the row div carries the shared root attributes itself. Using the container query class on the outer element makes the layout react to the width of its container. The registry maps split to this renderer, and cn and child_patterns come from the renderer module and orbital_core.
