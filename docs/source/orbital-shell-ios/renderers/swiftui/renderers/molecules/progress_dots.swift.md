## What this file is for
Lines: 1-10
This file renders the progress dots molecule, a row of small circles showing which step of a sequence is current. It is part of the iOS shell's SwiftUI renderers in the molecules tier.

ProgressDotsMoleculeView is a struct conforming to View with props, onEvent and the theme from the environment.

## The body
Lines: 11-29
The body reads the dot count, floored at zero with max so a negative value cannot break the range, and the current index. A scale of 0.75, 1.25 or 1 comes from the size prop. An HStack holds a ForEach over the half open range zero up to count.

Each dot is a Circle filled with primary when active and muted otherwise. The active dot is a quarter larger. The size is a spacing token times the scale. An outer frame with a minimum size keeps the tap target and layout slot constant when the dot shrinks. Each dot ignores its children for accessibility and carries a label such as Step 2 of 5, plus the selected trait when active. The row is grouped as one accessibility container.

```mermaid
flowchart LR
A[count] --> B[Range of dots]
C[currentIndex] --> D[Active dot]
B --> E[Row of circles]
D --> E
```

## The public renderer
Lines: 31-38
ProgressDotsRenderer is the ViewBuilder entry returning AnyView with props, an unused modifier and an escaping onEvent. The registry elsewhere in the shell calls it for the progress dots pattern.

```mermaid
stateDiagram-v2
[*] --> Inactive
Inactive --> Active : index equals current
Active --> Inactive : current moves
```
