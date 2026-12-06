## What this file is for
Lines: 1-5
This Swift file defines CorePatternRegistry, the lookup table the iOS shell uses to turn a pattern name from the program's UI tree into a SwiftUI view. It sits in the SwiftUI renderers folder of the iOS shell. Every pattern the kernel can emit, such as accordion, button or card, needs an entry here so that the shell can paint it.

The type is a struct used only for its static members, a common Swift way to group functions and constants under a name without making instances. The file imports Foundation and SwiftUI.

## The registry dictionary
Lines: 5-254
The private static constant registry is a dictionary from String to PatternRenderer. PatternRenderer is defined elsewhere in the shell. From the closures written here it is a function type taking props, modifier and onEvent and returning a view.

Each entry is a closure with the parameter names props, modifier and onEvent. It builds a renderer struct named after the pattern, for example AccordionRenderer, BadgeRenderer or ButtonRenderer, and passes the three values through. A closure in Swift is a function value that can be stored in a dictionary and called later. Because the dictionary is a static let, it is built once and lazily, the first time it is read.

The first block runs alphabetically from accordion to wizard-progress and maps each name to its own renderer. The second block starts at canvas. The names canvas, game-canvas, canvas-2d and game-canvas-2d all map to GameCanvas2dRenderer, so several aliases share one implementation.

The last block maps many names, such as algo-graph-canvas, math-canvas and the svg-flow family, to LearningCanvasRenderer. These calls pass an extra pattern argument with the name, and some pass fixedSize true. That lets one renderer behave differently per pattern.

```mermaid
flowchart LR
A[Pattern name] --> B[registry]
B --> C[Own renderer]
B --> D[GameCanvas2dRenderer]
B --> E[LearningCanvasRenderer]
```

## The renderer function
Lines: 256-268
The static function renderer(for patternName:) returns a PatternRenderer. It first looks the name up with the dictionary subscript. The nil-coalescing operator then supplies a fallback closure that builds a FallbackRendererView, so an unknown pattern still shows something instead of crashing. Subscripting a dictionary returns an Optional, and the double question mark operator unwraps it or takes the right side.

The function then returns a new closure wrapping the inner one. It calls the inner renderer, reads the string prop enter, and checks whether it is empty or equal to none. If so it tags the view with verificationContainer using VerificationIds.pattern(patternName). Otherwise it first applies an AlmadarNodeEnter modifier built from the enter prop and the enterDelay float prop, then the same tag.

Both branches are wrapped in AnyView. AnyView erases the concrete view type so the two branches of the conditional have one type. The result is finally wrapped in AlmadarClassGate with the className prop. AlmadarNodeEnter and AlmadarClassGate are defined elsewhere.

```mermaid
sequenceDiagram
participant Caller
participant Registry as renderer
participant Inner as inner renderer
Caller->>Registry: patternName
Registry->>Inner: props modifier onEvent
Inner-->>Registry: view
Registry-->>Caller: tagged gated AnyView
```

## How the crate uses it
Lines: 269-269
RenderChild in RenderersCommon.swift calls CorePatternRegistry.renderer(for:) for every child dictionary, so nested trees are painted by recursion through this table. Container renderers do the same for their own children.
