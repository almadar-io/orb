## What this file is for
Lines: 1-16
This file draws the runtime debugger organism for the iOS shell's SwiftUI renderers: a collapsible card that lists the orbitals of a program and their traits with state names. The tier comment says organisms are List, Form or ScrollView fragments.

RuntimeDebuggerOrganismView is a View struct with props, an onEvent closure and the theme from the environment. It has one State value, open, which is SwiftUI's local mutable storage. A custom init seeds it as the opposite of the defaultCollapsed prop, which defaults to true, so the debugger starts closed unless told otherwise. It sets the State through its underscore-named backing storage.

## The header and the body
Lines: 18-51
body reads the orbitals array from the schema prop by optional chaining, defaulting to an empty list. It builds a VStack. The header row is an HStack with a bug icon, the title Runtime Debugger, a badge with the orbital count built by string interpolation, a Spacer and a ghost button. The button picks its icon and its accessibility label from the open flag, is marked local so it never reaches the runtime, and its closure toggles open.

When open is true the view shows a divider and a VStack with one entry per orbital plus any extra children drawn by AtomChildren. Modifiers then give the card a full width frame, a card background, a rounded clip, a border overlay and an accessibility container.

```mermaid
stateDiagram-v2
[*] --> Collapsed
Collapsed --> Open : toggle
Open --> Collapsed : toggle
```

## One orbital
Lines: 53-64
The private method orbital is a ViewBuilder function. It reads the traits array and draws the orbital name in semibold caption text. For each trait it reads the state names from the nested stateMachine dictionary, mapping each entry to its string value or its name field. It then draws the trait text, which is a string trait itself or its name or ref field, followed by the states in square brackets joined by commas, unless there are none. The line shows a common Swift idiom: a ternary expression inside string concatenation.

```mermaid
flowchart LR
A[schema orbitals] --> B[Orbital name]
B --> C[Trait]
C --> D[State list]
```

## How the rest of the crate uses it
Lines: 67-74
RuntimeDebuggerRenderer is a ViewBuilder function returning AnyView. Erasing the type lets a registry defined elsewhere store every renderer under one signature of props, optional modifier and onEvent. The helpers AtomKit and ButtonRenderer are defined elsewhere.
