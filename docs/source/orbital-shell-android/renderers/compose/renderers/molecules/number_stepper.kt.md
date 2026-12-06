## What this file is for
Lines: 1-30
This file defines NumberStepperRenderer, a control with a minus button, a number and a plus button. It is a molecule in the Android shell, with the usual signature of props, modifier and onEvent.

The function reads optional min and max by parsing scalars with toFloatOrNull, which gives null when a limit is absent. The step is read with a default of 1, and let replaces any step that is not positive with 1. The value is state: var value by remember(incoming) mutableStateOf(incoming), reset when the program changes the value. atMin and atMax compare the value with the limits, using null checks first, since Kotlin's smart cast lets min be used as a Float after the check.

```mermaid
flowchart LR
A[min and max] --> C[atMin and atMax]
B[value] --> C
```

## Changing the value
Lines: 31-38
change is a lambda taking a raw Float. It rounds to the nearest multiple of the step with Math.round, so the value stays on the grid, and clamps it with coerceIn. The bounds use the Elvis operator to fall back to the extreme float values when no limit is declared. The new value is stored in state. When an action event exists, the code builds a merged payload from the existing actionPayload plus the new value with the plus operator on maps, then calls onEvent with an envelope from props.merging. The action carries the value to the runtime, while the display updates immediately by itself.

## The row of controls
Lines: 39-57
A Row holds three items. The decrease button is an AlmadarButton with a minus icon, disabled at the minimum or when the whole control is disabled, whose callback calls change with value minus step when allowed. The display is formatted text whose variant depends on the size, with a minimum width so the layout does not jump. The increase button mirrors the decrease. Both buttons are marked local when there is no action, so without an action the stepper works purely on screen.

```mermaid
sequenceDiagram
participant User
participant Button
participant Stepper
participant Runtime
User->>Button: tap plus
Button->>Stepper: change value plus step
Stepper->>Runtime: onEvent action and value
```

The renderer registry of the shell maps the number stepper pattern to this function.
