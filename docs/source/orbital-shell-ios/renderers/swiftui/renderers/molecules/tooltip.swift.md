## What this file is for
Lines: 1-15
This file draws the tooltip molecule for the iOS shell's SwiftUI renderers. It wraps child content and, on tap or long press, shows a small bubble with an arrow next to it. The tier comment marks it as a molecule styled only by theme tokens.

The first type, AtomTooltipArrow, conforms to the Shape protocol. A Shape must implement path(in:), which receives a rectangle and returns a Path. Here the path starts at the top left corner, draws to the top right, then to the bottom centre and closes, which makes a downward triangle. A Path is built by calling mutating methods on a var, and closeSubpath finishes the outline.

## State and layout
Lines: 17-40
TooltipMoleculeView is a View struct with props, onEvent and the theme. It keeps two State values: shown, a Bool, and hideTask, an optional Task that returns nothing and never fails. A Task is Swift's handle for a unit of async work.

body reads the position, with a default of top, and works out whether the stack is horizontal and whether the bubble comes before the content. The layout is chosen as AnyLayout wrapping either an HStackLayout or a VStackLayout, so one layout expression can switch axis at runtime. Inside, the bubble appears before or after the children depending on position. The children are drawn by AtomChildren with a content shape, a tap gesture that toggles the bubble and a long press gesture that reveals it after a delay from the delay prop, with a floor of 0.01 seconds. The spoken text of the tooltip content becomes the accessibility hint.

```mermaid
flowchart LR
A[props] --> B[layout]
B --> C[bubble]
B --> D[Children]
```

## Showing and hiding
Lines: 42-56
reveal sets shown to true and cancels any earlier hide task. When the hideDelay prop is positive, it starts a new Task that sleeps with try and a question mark, so cancellation is ignored, then clears shown unless the task was cancelled. Task.sleep takes nanoseconds, so the milliseconds value is multiplied by one million and converted to UInt64. toggle hides when shown and reveals otherwise.

```mermaid
stateDiagram-v2
[*] --> Hidden
Hidden --> Shown : tap or long press
Shown --> Hidden : tap
Shown --> Hidden : hide delay passes
```

## Drawing the bubble
Lines: 58-78
bubble is a ViewBuilder function. It reads showArrow, with a default of true, and computes a rotation in degrees from the position by nested conditional expressions, with an explicit Double type. The arrow is the AtomTooltipArrow shape filled with the foreground colour, sized from spacing tokens and rotated. The label is AtomSlot content drawn in background colour on a foreground-coloured rounded rectangle.

A second AnyLayout stacks the arrow and label, placing the arrow before the label for bottom and right positions and after it for top and left. All sizes and colours come from the theme.

## How the rest of the crate uses it
Lines: 81-88
TooltipRenderer is a ViewBuilder function returning AnyView, which hides the concrete type. Every renderer shares this signature, so a registry defined elsewhere can look it up by pattern name.
