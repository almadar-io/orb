## What this file is for
Lines: 1-5
This file renders the stack pattern, the main layout atom. The hstack and vstack patterns are aliases of it. It is in the atoms tier of the iOS SwiftUI renderers and holds a custom Layout, AtomFlowLayout, and the view StackAtomView.

## The flow layout
Lines: 6-43
AtomFlowLayout conforms to the Layout protocol, which asks for sizeThatFits and placeSubviews. It wraps items onto new rows, like CSS flex-wrap. The private function arrange walks the subviews, asks each for its size, and moves the cursor to a new row when the item would pass the width. It records each origin, tracks the row height and the widest row, and returns the total size with the origins as a tuple.

placeSubviews calls arrange with the final width and places each subview at its origin. The static function itemProposal gives each item at most the row width, so text wraps instead of overflowing, or an unspecified proposal when the width is infinite. AtomKit.swift uses this layout for field metadata and trait state views.

```mermaid
flowchart LR
A[subviews] --> B[arrange]
B --> C[origins]
C --> D[placeSubviews]
```

## The stack body
Lines: 45-87
StackAtomView reads the direction, gap, align and justify props, an optional action, the children, which may be reversed, and a flex flag called grow. A Group picks one of three layouts. A horizontal stack with wrap uses AtomFlowLayout. A horizontal stack otherwise sits inside AtomRowBound, from AtomKit.swift, around an HStack with a leading spacer, the children and a trailing spacer. A vertical stack is a VStack that only adds spacers when grow is true. The group is stretched to fill when grow is set.

If an action is named, the stack gets a content shape, a tap gesture that sends the action, and the button trait. The spacers are how justify values are turned into alignment, since SwiftUI stacks have no justify setting.

```mermaid
flowchart LR
A[direction and wrap] -->|horizontal wrap| B[AtomFlowLayout]
A -->|horizontal| C[AtomRowBound HStack]
A -->|vertical| D[VStack]
```

## Rows, justify and alignment
Lines: 89-126
The private function rows renders each child with RenderChild. For justify values between, around and evenly it puts a Spacer between children when distribution applies. Each child gets the almadarInFlexRow environment value set to whether the stack is horizontal, which the class gate in AtomKit.swift reads. With align stretch, a child is told to fill the width in a vertical stack or the height in a horizontal one.

The functions lead and trail emit spacers for the start and end of the row, depending on justify. The functions crossHorizontal and crossVertical turn an align token into a SwiftUI HorizontalAlignment or VerticalAlignment, including the first text baseline.

## The renderer
Lines: 128-135
StackRenderer wraps the view in AnyView and CorePatternRegistry stores it under stack. HstackRenderer and VstackRenderer call it with a forced direction.

```mermaid
classDiagram
Layout <|-- AtomFlowLayout
StackAtomView --> AtomFlowLayout : wrap
HstackRenderer --> StackAtomView
VstackRenderer --> StackAtomView
```
