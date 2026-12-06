## What this file is for
Lines: 1-11
This file draws the violation alert molecule for the iOS shell's SwiftUI renderers: a coloured alert box that cites a law and article, shows a message and optional admin and penalty actions, and can be dismissed. The tier comment marks it as a molecule styled only by theme tokens.

ViolationAlertMoleculeView is a View struct with props, an onEvent closure and the theme from the environment. It has one State value, dismissed, which is SwiftUI's local mutable storage that re-renders the view when it changes.

## Reading the violation
Lines: 12-20
body takes the violation dictionary from props, defaulting to an empty dict with the nil-coalescing operator. From it the view derives the kind (default measure), a severity (warning for a measure, error otherwise, unless the prop says so), a tone colour, a compact flag, the message with nested defaults, a citation built by string interpolation such as law and article, and an icon chosen by nested conditional expressions. The string helper on AnyCodable is defined elsewhere.

```mermaid
flowchart LR
A[violation] --> B[kind]
B --> C[severity]
C --> D[tone colour]
B --> E[icon]
```

## Drawing the alert
Lines: 21-50
When dismissed is false the view draws an HStack: an icon coloured by severity, then a VStack with the citation in semibold text, a kind label and the message, plus two detail lines when not compact, and finally an optional dismiss button when the dismissible prop is set. The button is a ghost ButtonRenderer marked local, and its closure ignores the event and sets dismissed to true, so dismissal never reaches the runtime.

Modifiers add padding that depends on compact, a faint tone background, a rounded clip, a tone coloured border and an accessibility container grouping. When dismissed is true, the if statement produces no view at all, which is how SwiftUI hides content.

```mermaid
stateDiagram-v2
[*] --> Visible
Visible --> Dismissed : dismiss button
```

## Helpers and entry point
Lines: 52-78
kindLabel is a switch on the kind string that returns Administrative Action, Penalty Proceedings or the default Corrective Measure. detail is a ViewBuilder function that draws a label and value pair only when the value is not empty.

ViolationAlertRenderer is a ViewBuilder function returning AnyView. Type erasure lets a registry defined elsewhere store every renderer under the same signature of props, optional modifier and onEvent, and call them by pattern name.
