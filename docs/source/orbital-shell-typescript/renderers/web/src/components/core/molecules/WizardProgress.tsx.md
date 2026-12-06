## What this file is for
Lines: 1-32
WizardProgress draws the step indicator of a wizard: numbered circles joined by lines, with titles. Completed steps show a check mark and can be clicked to go back. It is a molecule in the web renderer's core folder. WizardContainer uses it, and the comment says its step type is a subset of the container's step type.

WizardProgressStep is a small exported interface with an id, a title and an optional description.

## Props
Lines: 34-54
WizardProgressProps extends A11yProps. The steps prop is an array whose items are either a WizardProgressStep or a plain string, a union type. A string is shorthand for an object with the same id and title. The component needs currentStep, and takes an optional onStepClick, allowNavigation, compact and className. stepClickEvent is typed with EventEmit and a payload stepIndex. The comment explains the contract: the event must be declared in the trait and handled by a transition.

## The component and its click rule
Lines: 56-82
The function component reads the event bus with useEventBus and the translator. normalizedSteps maps each item: a string becomes an object, and an object is kept. The check typeof s equals string is a type narrowing, so the compiler knows which branch has which type.

handleStepClick only acts when the step index is before the current one, which means it is completed, and navigation is allowed. It then emits the declared event and calls the callback. Future steps cannot be clicked.

```mermaid
stateDiagram-v2
[*] --> Future
Future --> Active : reached
Active --> Completed : next
Completed --> Active : click back
```

## Rendering
Lines: 84-143
The outer Box uses the container query class, so widths follow the component rather than the screen. Inside, a flex row maps each step to a React.Fragment with a key, since a fragment lets one list item produce several siblings. Each step has a round Button, disabled unless navigable. aria-current is set to step on the active one, and an aria-label combines the translated Step of text with the title. Active and completed steps use primary colours. A completed step shows a check Icon and other steps show their number.

Unless compact, a title Box follows. Inactive titles are hidden at small widths and shown from the medium container size. Between steps a thin Box line is coloured primary when the step is behind the current one, and marked aria-hidden since it is decorative.

## Export and use
Lines: 145-147
displayName is set and the component is exported both ways. In this folder WizardContainer builds the steps list and passes goToStep as onStepClick.
