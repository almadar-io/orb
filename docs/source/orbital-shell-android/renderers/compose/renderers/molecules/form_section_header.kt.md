## What this file is for
Lines: 1-35
This file defines FormSectionHeaderRenderer, the Compose renderer for the header bar of a form section. It lives in the molecules tier of the Android shell and uses the shared signature of props, modifier and onEvent.

The function pulls the theme palette and geometry tokens from CompositionLocals, which are implicit values passed down the Compose tree. Then it reads flags: the toggle event name, collapsed, hasErrors, complete, plus a badge, subtitle and icon. Two derived values use if and else if chains as expressions. badgeVariant becomes danger on errors, success when complete, otherwise the declared variant. statusIcon picks alert-circle, check-circle or an empty string. A rounded shape token is also built here.

```mermaid
flowchart LR
A[hasErrors] --> C[badgeVariant]
B[isComplete] --> C
A --> D[statusIcon]
B --> D
```

## Clickable surface
Lines: 36-48
surface is a var of type Modifier, built by chaining calls: fill width, clip to the shape, set the muted background and add a border. A var is used because the chain grows conditionally. If a toggle event name exists, clickable with a button role is appended, whose lambda calls onEvent with an envelope from eventEnvelope, and almadarActionTag marks the node with the event for tooling. Modifier chains are immutable values, so each call returns a new modifier.

## Layout of the bar
Lines: 49-67
The outer Row uses IntrinsicSize.Min height so a thin accent Box on the left, heavy border wide and filled with the primary color, can stretch to the full height. Inside, a weighted Row spaces the left group and right group apart. The left group shows the icon, the status icon, and a Column with the title and an optional caption subtitle. The right group shows a badge when set and, if toggling is possible, a chevron that points right when collapsed and down when open.

```mermaid
stateDiagram-v2
[*] --> Expanded
Expanded --> Collapsed : onToggle
Collapsed --> Expanded : onToggle
```

The shell's renderer registry calls this function for the form section header pattern, and the collapsed flag itself comes from the program through props.
