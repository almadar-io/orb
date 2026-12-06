## What this file is for
Lines: 1-6
CorePatternRegistry.kt holds the lookup table that turns a pattern name from the UI tree, such as button or data-grid, into the Compose function that draws it. It is in the package generated.patterns.core and imports PatternRenderer from the parent package generated.patterns, where that type is defined. From its use here, a PatternRenderer is a function that takes props, a modifier and an onEvent callback.

The file declares one object, CorePatternRegistry. In Kotlin an object is a singleton created on first use, so the table is built once per process and shared by every caller.

## The registry map
Lines: 7-255
The private val registry is a Map from String to PatternRenderer built with mapOf and the infix function to. Each entry pairs a kebab-case pattern name with a lambda that forwards its three parameters to a named renderer: accordion goes to AccordionRenderer, badge to BadgeRenderer, and so on for well over two hundred names. Those renderer functions live in other files of the same package.

Because the value type is a function type, each lambda is a closure that simply delegates. Kotlin infers the parameter types from the declared Map type, so none are written.

The list is alphabetical until the end, where several names share one renderer. Four canvas names, canvas, game-canvas, canvas-2d and game-canvas-2d, all route to GameCanvas2dRenderer. A group of learning and diagram names such as graph-canvas, math-canvas and svg-flow route to LearningCanvasRenderer, which takes the pattern name as its first argument so one function can serve many patterns. Some of those pass fixedSize = true as a named argument, a Kotlin feature that lets a call state which parameter it sets.

```mermaid
flowchart LR
A[Pattern name] --> B[registry map]
B --> C[Named renderer]
B --> D[GameCanvas2dRenderer]
B --> E[LearningCanvasRenderer]
```

## The get function
Lines: 256-267
The get function takes a pattern name and returns a PatternRenderer. It first looks the name up with registry[patternName] and uses the elvis operator, the question mark and colon pair, to supply a fallback lambda that calls FallbackRenderer when the name is unknown. That means an unknown pattern renders something instead of throwing.

It then returns a new lambda that wraps the inner renderer. The wrapper calls almadarClassVisible on the props, which reads the className display utilities and the current window width, and draws nothing when the node is hidden. When visible, it calls the inner renderer with the modifier extended by verificationContainer, which tags the node with a pattern id from VerificationIds, and almadarNodeEnter, which applies the node's declared enter animation. Both modifiers are defined in other files.

```mermaid
sequenceDiagram
participant Caller
participant Registry as CorePatternRegistry
participant Inner as Inner renderer
Caller->>Registry: get patternName
Registry->>Caller: wrapped renderer
Caller->>Inner: props modifier onEvent
```

## How the crate uses it
Lines: 267-267
RenderChild in RenderersCommon.kt reads the type field of a JSON node and calls CorePatternRegistry.get with it, so this table is the single place that decides which Compose function draws which pattern. Adding a pattern means adding one entry here and one renderer function elsewhere.
