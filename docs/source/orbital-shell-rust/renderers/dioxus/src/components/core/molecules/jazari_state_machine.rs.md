## What this file is for
Lines: 1-24
This file renders the jazari-state-machine pattern for the Dioxus renderer: a small SVG picture of a state machine, with states placed on a circle and transitions drawn as lines. Its header comment says it is generated from a template by a script, so changes belong in the template and the file is regenerated.

JazariStateMachineRenderer is a unit struct with an associated constant NAME, and pattern_name returns it.

## Early states and reading the schema
Lines: 26-51
The render method merges a base class and handles three early cases. Loading returns a spinner block, an error string returns an alert, and a schema without states returns the title with a No state data note. Each is an early return with rsx.

The title defaults to State Machine, and traitIndex picks which trait of the schema to draw. get_array returns a Vec, and into_iter with nth takes the trait at that index. A tuple of states and transitions is built in a map and unwrap_or_default gives two empty lists when no trait exists.

```mermaid
flowchart LR
A[props] --> B{loading or error}
B -->|no| C[schema trait]
C --> D[states]
C --> E[transitions]
```

## Placing the states
Lines: 52-67
The picture is 480 units wide and at least 200 units high, growing with the number of states. The center and radius follow. Each state gets an angle from its index, with the full circle constant TAU from the standard library, shifted by a quarter turn so the first state is at the top. Its position is the center plus the cosine and sine of the angle times the radius. The result is a Vec of tuples of an id and two floats.

## The SVG
Lines: 68-70
The final rsx block draws a background rectangle, then a line for each transition between the positions of its two states, with the event name in the middle, and then a circle for each state with its name below. The lookup uses find over the positions, and the if let on a pair of two Options draws a line only when both ends exist. The color of each state comes from palette_hex, a helper from the shared client helpers.

The generator wrote the block on one line, so it reads dense, but it follows the order described here. The registry module registers this renderer under jazari-state-machine, and programs pass a schema with traits to see their state machines drawn.

```mermaid
sequenceDiagram
participant R as Registry
participant J as JazariStateMachineRenderer
participant S as svg
R->>J: render props
J->>S: lines and circles
S-->>R: Element
```
