## What this file is for
Lines: 1-33
This file defines WizardContainerRenderer, a molecule-tier Compose renderer for a multi step wizard: a progress header, the current step's content, and Back, Next and Complete buttons. It follows the standard renderer signature of props, a Modifier and an onEvent callback.

It reads the steps as JSON objects, the three event names, the compact and allowBack flags, and an optional controlled currentStep parsed from a scalar. Local state internal, kept with remember, holds the step when the host does not control it. The current step is the controlled value if present, else the internal one, using the elvis operator. isFirst, isLast and the padding follow from that.

```mermaid
flowchart LR
A[currentStep prop] --> C[current]
B[internal state] --> C
C --> D[isFirst and isLast]
```

## Loading, error and header
Lines: 34-61
If isLoading is set a skeleton is drawn, and if an error object exists error text is drawn. Otherwise a Column holds the wizard. When showProgress is on, WizardProgressRenderer, defined in a sibling file, is called with JSON built by almadarJson that lists steps with ids and titles, the current index and the allowNavigation and compact flags, and with the same onEvent.

When not compact and a step exists, the step title and description show above a divider. The step's content node is drawn by AlmadarNode inside a padded Box, which renders whatever JSON the step carries.

## Navigation buttons
Lines: 62-99
A Row with space between holds Back, a Step x of y caption, and Next or Complete. Back uses the backEvent, or the local action when none is declared. Its click handler runs only if the wizard is not on the first step and going back is allowed; it lowers the internal step when the wizard is uncontrolled and sends the back event with the new step in the payload. Next raises the internal step when uncontrolled and within range, and sends nextEvent with the next index. On the last step Next is replaced by Complete, which sends completeEvent with the current step.

Because controlled mode never touches internal state, the host stays the single source of truth, and events are the only way to move.

```mermaid
stateDiagram-v2
Step1 --> Step2 : Next
Step2 --> Step1 : Back
Step2 --> Done : Complete
```

The shell resolves this renderer by pattern name. WizardProgressRenderer, AlmadarButton, AlmadarNode and eventEnvelope are defined elsewhere in the package.
