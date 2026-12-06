## What this file is for
Lines: 1-30
This file draws the wizard container molecule for the iOS shell's SwiftUI renderers: a multi-step flow with a progress bar, a step title, the step content and navigation buttons. The tier comment marks it as a molecule styled only by theme tokens. It composes two sibling molecules, WizardProgressRenderer and WizardNavigationRenderer, defined in other files.

WizardContainerMoleculeView is a View struct with props, onEvent and the theme from the environment. It has one State value, internalStep, used when the caller does not control the step.

Computed properties read the data. steps is the array from the steps prop. current starts from internalStep, is overridden by the currentStep prop when it parses as an Int, and is clamped with min and max to the valid range. Three tokens, backToken, nextToken and completeToken, return the declared event names, or a local event name built from AtomKit.localEvent plus a suffix when none is declared. titles maps each step to a dictionary with an id and a title, using nested defaults and string interpolation for a fallback title.

```mermaid
flowchart LR
A[steps] --> B[titles]
A --> C[current]
D[events] --> E[tokens]
```

## Handling navigation events
Lines: 32-46
handle receives an event name from the navigation child and compares it to the tokens. A back event, when the index is above zero and allowBack is true, sends the declared backEvent if there is one and moves internalStep down. A next or complete event checks whether the current step is the last. On the last step it sends the completeEvent. Otherwise it sends the nextEvent if declared and moves internalStep up. Local tokens never reach the runtime, since events are sent only when the matching prop is non-empty. This is how the container works both with and without a runtime driving it.

```mermaid
stateDiagram-v2
[*] --> Step
Step --> Step : next
Step --> Step : back
Step --> Done : complete on last
```

## The body
Lines: 48-95
body shows a skeleton when isLoading is true, error text when an error exists, and otherwise a VStack. The VStack contains the progress component when showProgress is on, a step title and optional description with a divider when not compact, the step content drawn by AtomSlot, and the navigation component.

The navigation child gets its props through AtomKit.child, including the current step, the total, and the three tokens as onBack, onNext and onComplete. Its onEvent closure ignores the payload and calls handle, so the container, not the runtime, decides what each press means.

## How the rest of the crate uses it
Lines: 98-105
WizardContainerRenderer is a ViewBuilder function returning AnyView. Type erasure lets a registry defined elsewhere store every renderer under one signature of props, optional modifier and onEvent.
