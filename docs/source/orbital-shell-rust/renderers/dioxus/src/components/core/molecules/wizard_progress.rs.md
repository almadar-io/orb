## What this file is for
Lines: 1-21
This file renders the wizard-progress pattern, a row of numbered circles joined by lines, one for each step of a wizard. WizardProgressRenderer is a unit struct that implements DioxusPatternRenderer with the name wizard-progress. It is the pattern that wizard-container renders at the top, and it can also be used alone.

## Reading props
Lines: 22-38
render reads the steps array, the current step index as usize, the total, and the flags compact and allowNavigation. stepClickEvent is an Option<String>. The class is built with cn and merge_class_name, with a container query class so the step titles can hide on narrow containers, and padding that depends on compact. The cast with as usize turns a float into a step index and clamps negative values to zero in Rust.

```mermaid
flowchart LR
A[steps] --> B[button per step]
A --> C[title]
A --> D[separator]
```

## One circle per step
Lines: 39-77
The rsx loops over the steps with enumerate and uses a block inside the loop to compute values with let. A step can be a plain string or an object with a title, and the code uses if let on as_str, falling back to get_string with a default of Step N. A step is active when its index equals the current one and completed when it is lower. A step can be navigated to only if it is completed, navigation is allowed and a click event exists, which means a user can go back but not forward.

The button is built as a ValueMap spec with a number label, or a check icon when completed. It is disabled when navigation is not possible. Classes show the filled style for active and completed steps. An active step gets aria-current step. When it can be navigated to, the action is the click event with a payload holding stepIndex.

## Titles, separators and use
Lines: 78-105
The title spec is a small typography spec. Titles are shown for the active step always, and for others only at a medium container width. The separator between circles is a line that is colored when the step before it is complete, and is drawn only if more steps follow. The loop body ends with an rsx that has three siblings: the button, an optional title and an optional separator. The registry renders the button and title specs.

```mermaid
stateDiagram-v2
[*] --> Upcoming
Upcoming --> Active : current reaches it
Active --> Completed : current moves on
Completed --> Active : step clicked
```

The registry maps wizard-progress to this renderer. The wizard-container file builds a spec for this pattern with a stepClickEvent, and the button renderer is defined in another file.
