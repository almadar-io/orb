## What this file is for
Lines: 1-15
This file is a hand-written terminal renderer for the annotated-media pattern. Its doc comment explains the idea: a terminal cannot click on media, so the renderer lists the media and its numbered pins, and a pin is chosen by its number. It is not generated, unlike most neighbors.

The imports are the PatternRenderer trait and TuiChildTarget from the crate root, core client helpers, child_patterns from the client recurse module, Value, and ratatui layout types. AnnotatedMediaRenderer is a unit struct with an associated constant NAME.

## Helper functions
Lines: 17-47
The private function clock turns seconds into minutes and seconds text. It clamps at zero, floors, casts to u64 and formats with a two digit width. pin_where takes a pin and a video flag and returns an Option of String. It matches on a tuple of three Option values: if x and y exist it shows percent coordinates, otherwise if a time exists it shows an at-time label, and otherwise None. Matching a tuple lets one match test several optional values together.

The public function emit_pin_select queues the pinSelectEvent for a pin by its one-based number. It uses let-else, a form that binds a pattern or runs a diverging block, to return false early when the event name, the pin or its id is missing. checked_sub(1) avoids underflow on zero. On success it calls ctx.queue_event with a small JSON payload converted by from_json and returns true.

```mermaid
flowchart LR
A[emit pin select] --> B[pinSelectEvent]
A --> C[nth pin]
C --> D[pin id]
D --> E[queue event]
```

## Building the lines
Lines: 49-110
The PatternRenderer impl returns NAME and implements render, this time using ctx. It reads mediaType, which defaults to image, and sets video and content flags. A mutable lines Vec gets a bold cyan title when present, and unless the type is content, a line with the media kind and src.

A for loop over the pins array uses enumerate to get an index. Each pin makes a numbered text, built with push and push_str, with an optional label and position. Style depends on whether the pin is the active one, resolved, or neither. Comparing Option values with equality works because Option implements PartialEq when its content does.

## Content mode and child rendering
Lines: 112-139
For content media, a vertical Layout splits the area into a flexible top and a bottom block sized to the number of lines plus two border rows, capped by the area height. saturating_add and min avoid overflow. child_patterns returns child patterns paired with their source traits from the props and the trait content.

Children are laid out in equal rows. For each child, the previous source_trait is saved and replaced when the child has its own, a TuiChildTarget wraps the frame and area, and ctx.render_one is called with a raw pointer cast to the unit pointer type. The previous trait is then restored. The raw pointer cast is how the shell erases the concrete target type across the kernel boundary, so it needs care. The bottom part becomes the pin area.

```mermaid
sequenceDiagram
Renderer->>Layout: split area
Renderer->>child_patterns: read children
Renderer->>Context: render_one child
Context-->>Renderer: draws into target
```

## Drawing the pins
Lines: 141-150
The lines are shown in a bordered dark gray Paragraph inside the pin area, which is the whole area unless content mode shrank it.

## How the crate uses it
Lines: 150-150
The crate's input handling can call emit_pin_select when a number key is pressed, which is the only way a terminal user picks a pin; the call site is defined elsewhere. The renderer is registered by pattern name like the others.
