## What this file is for
Lines: 1-28
This file defines WizardNavigationRenderer, a molecule-tier Compose renderer that draws only the footer bar of a wizard: Back, a step counter, and Next or Complete. It has the usual props, Modifier and onEvent signature. Unlike the container renderer it holds no state; the current and total steps come in as props.

It reads currentStep and totalSteps, compact, isValid, and three event names with defaults WIZARD_BACK, WIZARD_NEXT and WIZARD_COMPLETE. A position JSON object with the two numbers is built once and used as the payload of all three events. isLast is true when current equals total minus one.

## Building the bar
Lines: 29-58
The outer Column starts with a divider, then a Row with space between. If showBack is true (default) it shows a secondary Back button with a left chevron, disabled on the first step, sending the back event with the position payload. Otherwise an empty Spacer keeps the layout balanced. A caption shows Step x of y.

On the last step, with showComplete on, an AlmadarButton labelled by completeLabel sends the complete event, disabled when isValid is false. Otherwise, when showNext is on, it calls ButtonRenderer directly with a JSON description: label, action, right chevron icon, a disabled flag, the position as actionPayload and the sourceTrait from almadarTrait. If neither applies a Spacer fills the slot.

```mermaid
flowchart LR
A[currentStep] --> B[isLast]
B --> C[Complete button]
B --> D[Next button]
A --> E[Back button]
```

```mermaid
sequenceDiagram
User->>Next: tap
Next->>onEvent: WIZARD_NEXT with position
```

## How the crate uses it
Lines: 58-58
The shell finds this function by pattern name. The state lives in the runtime, which feeds new props after each event. Helpers AlmadarButton, ButtonRenderer and almadarJson are defined elsewhere in the package.
