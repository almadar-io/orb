## What this file is for
Lines: 1-30

This file renders the detail of one state machine transition on Android as plain text and badges. A comment at the top says it is the phone version of the web component AvlTransitionDetail.tsx, and that circuit boards and the payload editor exist only on the web. It lives in the molecules folder of the Compose shell and takes props as JSON, a Modifier and an onEvent callback.

AvlTransitionDetailRenderer reads the transition object, the orbital and trait names, the step event name, the from and event strings, the effects as JSON objects and the guard expression. The jsonObject helper, defined elsewhere, returns null for a missing field, and the elvis operator supplies an empty object.

## The header, step button and details
Lines: 31-52

A Column holds a header row with the from state as a large badge, the event name in semibold text, an arrow and the to state. If a step event is named, a Step button is drawn. Its payload is a JSON object with the orbital, trait, from, event and an empty payload object, so that the host can play this transition. The comment records the event shape.

If a guard exists and is not a JSON null, its label and the s-expression text produced by almadarSexpr are drawn. If there are effects, a heading shows the count, and each effect is a row with a primary badge of its type and a muted caption holding its arguments as text.

```mermaid
flowchart LR
A[transition] --> B[from event to header]
A --> C[guard text]
A --> D[effect rows]
E[stepEvent] --> F[Step button]
```

The pattern registry, defined elsewhere, maps the pattern name to this function. The explainer renderer in avl_transition_explainer.kt shows the same data in a longer form.
