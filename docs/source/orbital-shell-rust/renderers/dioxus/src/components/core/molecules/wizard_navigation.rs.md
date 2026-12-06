## What this file is for
Lines: 1-36
This file renders the wizard-navigation pattern, the back, step counter and next buttons of a wizard, driven completely by props. Unlike wizard-container it keeps no state, and it sends the program's own event names. WizardNavigationRenderer is a unit struct.

step_button builds a button spec from a variant, label, event, payload, disabled flag and two optional icons. The payload is passed as a borrowed Value and cloned into the spec.

```mermaid
flowchart LR
A[props] --> B[back]
A --> C[counter]
A --> D[forward]
B --> E[box spec]
C --> E
D --> E
```

## Reading the props
Lines: 37-70
The impl of DioxusPatternRenderer names the pattern wizard-navigation. render reads the current step and total, which are cast to i64, and several flags: isValid, showBack, showNext, showComplete and compact. The labels default to translated texts. The event names default to WIZARD_BACK, WIZARD_NEXT and WIZARD_COMPLETE, so a program that uses these names needs no extra wiring. is_first and is_last compare the step with zero and total minus one. The payload carries both numbers.

## Building the three parts
Lines: 71-127
empty is a closure that returns an empty box spec, used as a placeholder when a part is hidden, so the layout keeps its three columns. The back button is shown if showBack, and disabled on the first step. The counter is an hstack with a caption that reads Step N of M, using current plus one.

forward is a chain of if, else if and else. On the last step, if showComplete is on, it is a complete button. Otherwise, if showNext is on, it is a next button with a right icon. Otherwise it is empty. Both buttons are disabled while the step is not valid, which is how a form can block moving on. All branches return a Value, so the types match.

## The root and use
Lines: 128-144
The class combines border and flex classes with padding for compact or normal and any className. The root fields go into a Vec of pairs, and dom_passthrough adds the extra fields with extend. The three specs are the children of a box spec, which the registry renders with the same view, so button events go straight to the program. The registry maps wizard-navigation to this renderer. The button and box renderers are defined in other files.

```mermaid
sequenceDiagram
participant R as render
participant G as registry
R->>G: render_spec box
G-->>R: Element
```
