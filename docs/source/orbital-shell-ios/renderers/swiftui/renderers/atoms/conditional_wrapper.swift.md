## What this file is for
Lines: 1-10
This file renders the conditional-wrapper pattern, which shows its children only when a condition holds and otherwise shows a fallback. It is in the atoms tier of the iOS SwiftUI renderers. ConditionalWrapperAtomView holds props and onEvent and reads the theme.

## The body
Lines: 11-21
The body calls isVisible once and keeps the result. A VStack then shows AtomChildren when visible. Otherwise an else if let binds the fallback prop, if present, and renders it with RenderChild. Both helpers are defined elsewhere in the shell. When neither applies the stack is empty.

The animation modifier applies the theme's transition animation only if the animate prop is true, and animates changes of the visible value. Passing nil to animation disables it.

```mermaid
flowchart LR
A[isVisible] -->|true| B[AtomChildren]
A -->|false| C[fallback]
```

## The visibility rule
Lines: 23-37
The private function isVisible uses two guard statements. The first returns false when the context prop is missing. The second returns true when there is no condition prop. Otherwise the condition value is read as a bool, defaulting to false.

So a missing context hides the content, a missing condition shows it, and a present condition decides. The value comes already evaluated from the kernel, so the shell only reads it and does not evaluate an expression itself, which fits the rule that hosts never evaluate. ConditionalWrapperRenderer wraps the view in AnyView and CorePatternRegistry maps conditional-wrapper to it.

```mermaid
stateDiagram-v2
[*] --> Hidden : no context
[*] --> Shown : no condition
Shown --> Hidden : condition false
```
