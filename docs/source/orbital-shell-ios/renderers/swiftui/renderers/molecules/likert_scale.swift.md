## What this file is for
Lines: 1-16
This file renders the Likert scale molecule, a survey question with ordered agreement options shown as radios or as a row of buttons. It is part of the iOS shell's SwiftUI renderers in the molecules tier.

LikertScaleMoleculeView is a struct conforming to View. Its State property current holds the selected value as a string. A custom init copies props and onEvent and seeds current through the _current storage, using AtomKit.scalar to turn the incoming value into text.

## Options and picking
Lines: 18-30
The options property returns the given array when present with if let. Otherwise it maps an array of tuples, from one with Strongly Disagree to five with Strongly Agree, into dictionaries with an integer value and a label, using the shorthand argument names dollar zero and dollar one.

The pick function ignores disabled scales through guard, stores the chosen value in current, and, when a changeEvent exists, sends it with a payload carrying the value. Updating local state first keeps the UI responsive.

```mermaid
flowchart LR
A[Options prop] --> B[Given list]
A --> C[Default five points]
B --> D[Pick]
C --> D
```

## The body
Lines: 32-85
The body shows an optional question, whose type size follows the size prop. It then branches on the variant. For buttons it lays out an HStack of ButtonRenderer values, each primary when its value equals current and secondary otherwise, marked selected for accessibility, and calling pick when pressed.

For the default radios variant it maps the labels, finds the chosen label with first(where:), and renders a RadioRenderer whose callback reads the picked label from the envelope payload and finds the matching option. The id modifier on the chosen label forces a rebuild when the selection changes.

The container gets an accessibility label and an onChange handler that copies a new incoming value prop into current, so the runtime can change the selection from outside.

```mermaid
stateDiagram-v2
[*] --> Unselected
Unselected --> Selected : pick
Selected --> Selected : pick other
Selected --> Selected : value prop changes
```

## The public renderer
Lines: 88-95
LikertScaleRenderer is the ViewBuilder entry returning AnyView, with props, an unused modifier and an escaping onEvent. The shell's renderer registry, defined elsewhere, calls it.
