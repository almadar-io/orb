## What this file is for
Lines: 1-13
This file draws the wizard progress molecule for the iOS shell's SwiftUI renderers: a row of numbered step circles joined by lines, with the titles of the steps beside them. The tier comment marks it as a molecule styled only by theme tokens.

WizardProgressMoleculeView is a View struct with props, an onEvent closure and the theme from the environment. The computed property titles reads the steps array and maps each entry to a string: the entry itself when it is a string, otherwise its title field. The nil-coalescing operator provides that fallback.

## Fitting the row to the width
Lines: 15-27
body reads the compact flag and builds a VStack with a ViewThatFits container and a divider. ViewThatFits takes several candidate views and shows the first that fits in the proposed space. Here the first candidate shows every title, and the second shows only the current step's title, so a narrow screen shrinks gracefully without any size calculation in the code. Padding depends on compact, and the group is marked as an accessibility container.

```mermaid
flowchart LR
A[ViewThatFits] --> B[All titles]
A --> C[Current title only]
```

## Rows and connectors
Lines: 29-46
row takes showAll and compact and returns an HStack. ForEach goes over the title indices. For each index it draws a marker, then the title when not compact and either showAll is true or the index is the current step. The title is coloured primary for the current step and muted for the others, and is truncated. Between steps a Rectangle is drawn as a connector, filled with the primary colour for finished steps and the border colour otherwise, stretching between a minimum and an infinite width. It is hidden from accessibility, since the markers already carry the information.

## The step markers
Lines: 48-65
marker builds a circular button. A step is completed when its index is below the current one, and it is navigable when completed and allowNavigation is true. A var dictionary holds the variant, size, disabled flag and an accessibility label such as Step 2 of 4 with its title. A completed step gets a check icon, and the others show their number as a label. A navigable step also gets the stepClickEvent as its action with a stepIndex payload.

The result is a ButtonRenderer clipped to a Circle with a selected trait on the current step. The outer onEvent is passed straight through to the caller. Helpers such as AtomKit.child are defined elsewhere.

```mermaid
stateDiagram-v2
[*] --> Upcoming
Upcoming --> Current : reach step
Current --> Completed : move on
Completed --> Current : click when allowed
```

## How the rest of the crate uses it
Lines: 68-75
WizardProgressRenderer is a ViewBuilder function returning AnyView. Type erasure lets a registry defined elsewhere store all renderers under one signature. The wizard container molecule in a sibling file calls it directly to draw its progress bar.
