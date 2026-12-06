## What this file is for
Lines: 1-35

This file renders the alert pattern on Android: a bordered box with an icon, optional title, message or child content, optional actions and an optional close button. It is a molecule renderer in the Compose shell, taking props as JSON, a Modifier and an onEvent callback.

AlertRenderer reads the variant (default info), title, message and dismiss event name. It asks almadarTone, defined elsewhere, for the color set of the variant. The icon name comes from the props or, when absent, from a when expression over the variant that maps success, warning and error to icons and everything else to an info icon. The when has an else branch, so it always yields a value. The children and actions are read as lists, and a dismissed flag lives in remembered state through the by delegate.

## The alert body
Lines: 36-58

The whole body is drawn only when not dismissed. A Material Surface supplies the colors, medium shape and a border stroke whose width comes from the geometry token and whose color is the tone. The status role is attached through almadarStatus for accessibility. Inside, a Row holds the glyph and a Column with the title, the child nodes (drawn by RenderChild) or the plain message when there are none, and a Row of action nodes. The else-if form means authored children win over the message text.

```mermaid
flowchart LR
A[variant] --> B[tone and icon]
B --> C[Surface]
C --> D[title and content]
C --> E[close button]
```

## Dismissing
Lines: 59-72

A close button appears when the props say dismissible or name a dismiss event. It is a ghost button with an x icon. If no event is named, its action is the local action constant, which keeps the click inside the renderer. Its handler always sets dismissed to true, and sends the dismiss event only when one is named. So the alert hides itself on screen and the kernel is told only if the author declared an event. The local flag is true exactly when no event is named.

The pattern registry, defined elsewhere, maps the alert pattern name to this function.
