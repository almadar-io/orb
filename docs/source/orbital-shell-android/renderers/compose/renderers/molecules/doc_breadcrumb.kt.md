## What this file is for
Lines: 1-20

This file renders the breadcrumb of a documentation page on Android. It is a molecule renderer in the Compose shell with props as JSON, a Modifier and an onEvent callback. OptIn marks the experimental FlowRow layout. It differs from the general breadcrumb renderer in breadcrumb.kt by using a navigation helper instead of per-item events.

DocBreadcrumbRenderer reads the items as JSON objects.

## The trail
Lines: 21-38

A FlowRow fills the width and carries a landmark role with the label Breadcrumb by default, which marks it for screen readers as a navigation region. For each item, the code finds whether it is the last, and calls almadarNavigate, defined elsewhere, which turns an item into a route with an event name and a payload. A chevron glyph is drawn before every item except the first.

The last item, or any item whose route has no event, is drawn as plain text, in the primary color and medium weight when last and muted otherwise. Other items are link-style buttons that send the route's event and payload. So the author's data decides where a click goes, and the renderer only forwards it.

```mermaid
flowchart LR
A[items] --> B[almadarNavigate]
B --> C[text if last]
B --> D[link button]
D --> E[onEvent]
```

The pattern registry, defined elsewhere, maps the pattern name to this function. Other doc renderers in the folder, such as the sidebar and the table of contents, use the same navigation event.

```mermaid
sequenceDiagram
User->>Link button: tap crumb
Link button->>onEvent: route event and payload
```
