## What this file is for
Lines: 1-19
This file defines ViolationAlertRenderer, a molecule-tier Compose renderer that shows a legal or compliance violation as an alert. It takes props, a Modifier and an onEvent callback, and it does not draw anything itself: it builds a JSON description and hands it to AlertRenderer, defined elsewhere in the package. That is composition by delegation, where a renderer is just a function from JSON to UI.

## Deriving the alert content
Lines: 20-36
The violation object is read with a nullable helper. The actionType defaults to measure, and the severity defaults to warning for measure and error otherwise. Two when expressions map the action type to an icon name and a label such as Administrative Action, Penalty Proceedings or Corrective Measure. The message comes from the violation or from a message prop, and the citation joins law and article text with elvis defaults.

A small lambda named line builds a typography JSON node from text, variant and colour. A mutable list of notes gets the type label when not compact, the message, and, when not compact, the admin and penalty actions. takeIf drops empty strings and let adds a line only when a value exists.

```mermaid
flowchart LR
A[violation] --> B[severity]
A --> C[icon and label]
A --> D[notes]
D --> E[AlertRenderer]
B --> E
C --> E
```

## Handing off to AlertRenderer
Lines: 37-45
AlertRenderer is called with JSON built by almadarJson: variant from severity, icon, the citation as title, dismissible from the prop, the notes as children, aria-label and sourceTrait from almadarTrait. The same modifier and onEvent pass through, so dismiss events behave as AlertRenderer defines them.

```mermaid
sequenceDiagram
Shell->>ViolationAlertRenderer: props
ViolationAlertRenderer->>AlertRenderer: alert JSON
AlertRenderer->>onEvent: dismiss event
```

The shell resolves this renderer by pattern name; AlertRenderer and almadarTrait are defined in sibling files.
