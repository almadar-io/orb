## What this file is for
Lines: 1-27
WizardContainer is a React molecule for a multi-step wizard: a progress bar, a step header, the step content, and Back and Next buttons. It lives in the web renderer's molecules folder and is built from the primitives Box, Typography, Button, HStack and Icon, taken from the renderer's core barrel.

It imports two chevron icons from lucide-react, several types from the core package, and three sibling molecules: WizardProgress, LoadingState and ErrorState. The use client line marks it as client-side code.

## Schema shaped types
Lines: 28-150
WizardField, WizardSection, WizardEntityMapping, WizardValidationRule, WizardLawReference and WizardStep are exported interfaces. They describe a wizard that can be driven by a schema: sections of fields, conditions written as SExpr values (an expression type defined in the core package), entity mapping modes, validation rules and law references.

Each of the larger interfaces ends with an index signature, a line of the form open bracket key colon string close bracket followed by a union type. An index signature lets an object carry extra properties, as long as each one fits the union. TypeScript requires the named fields to be compatible with that union, which is why the unions here list many types. WizardEntityMapping has a mode typed as a union of literals plus the plain string type, which accepts any other string while still documenting the known values. WizardStep can carry either a React content node, for component use, or sections, for schema use.

## Props
Lines: 152-182
WizardContainerProps extends A11yProps. The steps array is required. The current step is controlled when given, and it may be a number or a string for the sake of generated code. Callbacks onStepChange and onComplete exist beside three event props typed with EventEmit and EventKey: nextEvent, backEvent and completeEvent. Those are names the component emits on the event bus, with a UI prefix.

## Controlled and uncontrolled step state
Lines: 184-258
The component keeps an internalStep with useState. An immediately invoked arrow function turns controlledStep into a number, handling number, string and other values, and gives undefined when it cannot. The current step is the controlled value when present, and the internal one otherwise. This is the usual controlled or uncontrolled component pattern in React.

goToStep is wrapped in useCallback. It ignores out of range indexes, updates internal state only when the component is uncontrolled, and always calls onStepChange. handleNext first runs the optional isValid function of the current step, and stops if it returns false. On the last step it emits the complete event and calls onComplete; otherwise it emits the next event with the next index and moves on. handleBack does the same backwards, only when allowBack is true.

```mermaid
stateDiagram-v2
[*] --> Step0
Step0 --> StepN : next
StepN --> Step0 : back
StepN --> Done : complete
```

## Rendering
Lines: 260-340
Two early returns come first: a LoadingState while loading, and an ErrorState with the error message when there is an error. Otherwise the component renders a Box column. When showProgress is true it renders WizardProgress, mapping each step to an id and a title with the nullish coalescing operator, falling back to a translated Step of text. Unless compact, a header shows the title and description. The content area shows currentStepData content, and the footer has a Back button, a step counter and a Next button that reads Complete on the last step.

```mermaid
flowchart LR
A[WizardContainer] --> B[WizardProgress]
A --> C[LoadingState]
A --> D[ErrorState]
A --> E[Button]
```

## Export and use
Lines: 342-344
displayName is set, and the component is both a named and a default export. The file shows only its own use of WizardProgress; other callers live elsewhere in the renderer.
