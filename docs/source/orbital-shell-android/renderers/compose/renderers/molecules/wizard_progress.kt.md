## What this file is for
Lines: 1-34
This file defines WizardProgressRenderer, a molecule-tier Compose renderer that draws a row of numbered step buttons joined by lines, showing how far the user is in a wizard. It has the usual props, Modifier and onEvent signature.

The steps array is mapped with mapIndexed into pairs of an id and a title. A step can be a plain string, in which case the id is made from the index, or an object with id and title; the check uses a smart cast with is JsonPrimitive. The current index, compact flag, allowNavigation flag and stepClickEvent are read next. wide is true when the screen width, from LocalConfiguration, reaches a medium breakpoint.

```mermaid
flowchart LR
A[steps array] --> B[id and title pairs]
C[currentStep] --> D[active and completed]
B --> D
```

## Drawing each step
Lines: 35-58
A Column holds a Row of steps. For each one, active means its index equals current and completed means it is before current. Only completed steps can be navigated to, and only when allowNavigation is on. The step is an AlmadarButton showing the number, or a check icon when completed, in the primary variant when active or completed and secondary otherwise. It carries a selected semantics flag, an accessibility label such as Step 2 of 4 with the title, and a stepIndex payload for the click event. If the step cannot be navigated it uses local mode, so tapping does not send an event.

Titles are shown beside the button when not compact and either active or the screen is wide, truncated if long.

```mermaid
stateDiagram-v2
Upcoming --> Active : current reaches step
Active --> Completed : current passes step
Completed --> Active : click back
```

## Connectors
Lines: 59-69
Between steps, a Box with weight one draws a horizontal connector with a heavy border height, coloured primary if the step before it is complete and border colour otherwise. The Column ends with a divider.

The shell resolves this renderer by pattern name; WizardContainerRenderer calls it directly for its header. Helpers like AlmadarButton and AlmadarBreakpoints are defined elsewhere in the package.
