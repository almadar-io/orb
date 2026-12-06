## What this file is for
Lines: 1-24
filter_pill.kt defines FilterPillRenderer, the Compose function for the filter-pill pattern: a small rounded tag used for active filters, with a label, an optional icon, a click action and an optional remove button. It is in generated.patterns.core under atoms, with imports for border, clickable, FontWeight and Role. The signature is the shared one.

## Colors and events
Lines: 25-44
The function reads the variant, size, label, icon, clickEvent and removeEvent. removable is true only when the prop says so, with a default of true, and a remove event name exists. almadarTone turns the variant into a tone. neutral covers default and neutral. The container is muted when neutral and a ten percent tint of the tone otherwise, and the content color is the muted foreground only for the neutral variant.

payload is a JsonObject holding the label, built with mapOf and JsonPrimitive, and reused by both events. The icon size is the default size, or seven eighths of it for non large pills.

body is a var Modifier. If a click event exists, it gets clickable with the Button role and an onClickLabel from the label, whose lambda sends the click event with eventEnvelope and the payload, plus a verification tag.

```mermaid
flowchart LR
A[variant] --> B[tone]
B --> C[container]
B --> D[border]
E[clickEvent] --> F[body modifier]
```

## The pill
Lines: 45-70
A Surface in a pill shape gets the aria label and a border via almadarBorder, in the normal border color when neutral and the tone color otherwise. A Row inside adds the body modifier, then horizontal padding that grows for large pills, and draws an optional icon, the label in medium weight with a size chosen by a when expression, and, when removable, a close icon.

The close icon has the description Remove plus the label for accessibility and its own clickable with the Button role, which sends the remove event with the same envelope and payload and has its own verification tag. Because the pill and the close icon are separate clickable regions, tapping the icon removes the filter without also triggering the click event.

```mermaid
sequenceDiagram
participant User
participant Pill
participant Icon as Close icon
participant App as onEvent
User->>Pill: tap
Pill->>App: clickEvent
User->>Icon: tap
Icon->>App: removeEvent
```

The registry maps filter-pill here, and filter-group style patterns draw their pills through it.
