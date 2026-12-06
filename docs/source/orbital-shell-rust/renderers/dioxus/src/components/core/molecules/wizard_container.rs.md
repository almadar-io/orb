## What this file is for
Lines: 1-51
This file renders the wizard-container pattern, a multi step form frame with a progress bar, a title, a content area and back and next buttons. WizardContainerRenderer is a unit struct, and WizardContainerProps carries props, view and registry.

step_event takes an optional sink, an optional event name and a field name, and sends an event whose payload holds the step number. It filters out empty names with filter and uses let patterns on a tuple of two Options. button builds a button spec from a label, variant, disabled flag, action name and optional left and right icons.

```mermaid
flowchart LR
A[WizardContainer] --> B[relay]
A --> C[wizard-progress]
A --> D[back and next]
B --> E[sink]
```

## The current step
Lines: 52-88
WizardContainer makes a signal named internal_step. The current step can be controlled: currentStep may be a number or a numeric string, and the closure passed to or_else uses the question mark inside to try the string form, parse it and turn failure into None. If the program does not give a step, the internal signal is used. The current value is then clamped with min and saturating_sub so it never goes past the last step, even for an empty list.

Flags such as showProgress, allowBack and compact are read. When isLoading is true, the function returns a loading-state spec. When an error object is not Null, it returns an error-state spec. Both are early returns, so the rest of the body runs only for the normal case. The empty array typed as [] as [(&str, Value); 0] gives pattern an empty list of fields with the right type.

## The relay
Lines: 89-135
The event names for next, back, complete and the two callbacks are read. relay is a Callback that receives private names from the buttons and the progress bar. A match on the name uses guards after the pattern: __wizard_back is handled only if going back is allowed and the step is above zero, __wizard_next only if there is a next step, and __wizard_complete only on the last step. A guard is an if condition after a match pattern, and when it is false the next arm is tried.

On back and next, the code sends the event with the new step, moves the internal signal only if the step is not controlled, and sends onStepChange. A click on a completed step in the progress bar jumps back to it after checking that the index is a whole number before the current step. The program decides what to do with the events, and a controlled wizard simply receives the new step from the program.

```mermaid
sequenceDiagram
participant B as next button
participant R as relay
participant S as sink
B->>R: __wizard_next
R->>S: nextEvent with step
R->>S: onStepChange
```

## Progress, title and buttons
Lines: 136-237
progress_steps maps each step to an object with an id and a title, using or_else to try several field names and a formatted default. These go to a wizard-progress spec with the current step, the compact flag and a click event. The current step supplies a title, a description and optional content. The back button is disabled on the first step. The next button turns into a complete button on the last step, with different labels, action names and icon. Classes for the header, content and footer are built with cn.

## The tree and use
Lines: 238-276
The rsx draws the progress bar if enabled, and, when there are steps, a header with title and description unless compact, a content area, and a footer. The content comes from the step content, or from the child patterns if the step has none. The if else chain inside rsx picks one. The buttons are rendered with action_view, so their events reach the relay. The impl of DioxusPatternRenderer names the pattern wizard-container, and the registry maps it. The wizard-progress renderer it composes is defined in a sibling file.
