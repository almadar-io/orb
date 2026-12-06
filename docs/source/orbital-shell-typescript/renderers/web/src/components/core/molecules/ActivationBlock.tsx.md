## What this file is for
Lines: 1-31
ActivationBlock is a molecule in the web renderer used in learning content. Before a lesson starts, it shows a question that asks the learner to write down what they already know. It emits an event with the answer, so it takes part in the Orbital event loop instead of storing the answer itself.

The header comment states the event contract: it emits UI:SAVE_ACTIVATION with a response, and it is not entity aware. The imports are React and useState, the Lightbulb icon from lucide-react, three helpers from the core barrel (useEventBus, useTranslate and cn), the A11yProps type from @almadar/core, and domPassthrough.

ActivationBlockProps extends A11yProps. It requires a question string. savedResponse pre-fills the text from saved state, saveEvent renames the emitted event and defaults to SAVE_ACTIVATION, and className adds classes.

```mermaid
flowchart LR
A[ActivationBlockProps] --> B[ActivationBlock]
B --> C[useEventBus]
B --> D[useTranslate]
```

## State and the submit handler
Lines: 32-47
The component is an arrow function typed React.FC<ActivationBlockProps>. Props are destructured with a default for saveEvent, and the rest of the props are collected for later. Two useState hooks hold the response text, starting from savedResponse or an empty string by the nullish operator, and isExpanded, which starts true only when no saved response exists. The expression !savedResponse turns a string into a boolean for that purpose.

The hooks useEventBus and useTranslate provide emit and t. handleSubmit emits the event with the name built as UI: followed by saveEvent, sends the response, and collapses the block. Because emit takes a template string, the event name can be changed by the caller without editing this file.

## Rendering the prompt
Lines: 49-101
The root div spreads domPassthrough of the remaining props, so only valid DOM attributes reach the element, and merges classes with cn. It shows the lightbulb, a translated title, and the question. The conditional expression chooses between an expanded and a collapsed view.

Expanded, it shows a controlled textarea: its value comes from state and onChange calls setResponse. Two buttons follow. Continue calls handleSubmit. Skip emits the same event with an empty response and collapses. When collapsed, a single button re-opens the editor with a translated label that reads answered, edit.

```mermaid
stateDiagram-v2
[*] --> Expanded
Expanded --> Collapsed : continue or skip
Collapsed --> Expanded : edit
```

## How the rest of the crate uses it
Lines: 104-104
The file ends by setting displayName. The pattern registry elsewhere can name ActivationBlock as a molecule, and a trait listens for the SAVE_ACTIVATION event to persist the answer. This file does not touch storage. The translation keys, such as activation.title, are defined in resources outside this file.
