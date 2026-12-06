## What this file is for
Lines: 1-35
This file defines ConditionalWrapper, an atom that shows or hides its children depending on an S-expression condition. The header says it is used for dynamic field visibility in inspection forms. An S-expression is the list-shaped expression syntax of the Almadar language, here typed SExpr and imported from @almadar/core.

The condition is evaluated by the kernel and not by this file: guardsHold, from lib/render-eval, does the work, and toWireValue and the EvalContextWire type come from core. This matches the rule of the repository that a host never evaluates expressions itself.

ConditionalContext is a type with formValues, globalVariables, optional localVariables and an optional entity, each a Record from string to FieldValue. ConditionalWrapperProps has condition, context, children, fallback and animate.

```mermaid
flowchart LR
A[ConditionalContext] --> B[toEvalContext]
B --> C[guardsHold]
C --> D[ConditionalWrapper]
```

## Building the evaluation context
Lines: 37-60
toEvalContext builds the context the kernel reads. The comment documents the shape: an entity object holding formValues, globalVariables and localVariables, plus any extra entity fields, so bindings such as at-entity dot formValues dot field resolve. The function builds that object by spreading the extra entity fields last, converts it with toWireValue into the kernel's wire representation, and sets the state to active. The default of an empty object for localVariables uses the nullish operator.

```mermaid
stateDiagram-v2
[*] --> Evaluating
Evaluating --> ShowChildren : condition true
Evaluating --> Hidden : condition false
```

## The component
Lines: 62-133
A long doc comment lists supported bindings, such as formValues, globalVariables, localVariables, the current state and now, and gives three examples of conditions. They show that visibility is declared as data with an operator and operands in a list, such as an equals test.

ConditionalWrapper is a React.FC. With no condition, it returns its children inside a fragment. Otherwise it calls guardsHold with the context and a one item list of conditions, and takes the first element of the returned array by destructuring. guardsHold returns one boolean per condition, so the result array has a single entry here.

With animate, it renders a Box with hidden overflow and classes that switch between full opacity with a tall max height and zero opacity with zero max height, so the CSS transition animates the change. Note the fallback is shown inside the same box. Without animate, it returns either the children or the fallback in a fragment. The file ends with a displayName.

## How the crate uses it
Lines: 133-133
The file does not show its users. Forms that need conditional fields compose it, and the evaluation code is defined elsewhere in the kernel.
