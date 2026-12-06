## What this file is for
Lines: 1-10
This file renders the filter-pill pattern, a small pill showing an active filter, with a click area and an optional remove button. It is in the atoms tier of the iOS SwiftUI renderers. FilterPillAtomView holds props and onEvent and reads the theme.

## The body
Lines: 11-45
The body builds the label from the label prop or, if empty, from the children joined into one string. It reads the icon, and two event names, each with an alias fallback: clickEvent or onClick, and removeEvent or onRemove. Passing a prop lookup as the default of another lookup is how the file accepts both spellings. The palette function returns a tuple that is destructured into fill and edge. A payload dictionary literal is typed as AnyCodable and holds the label.

An HStack holds two buttons. The first shows the optional icon and the label and, when pressed, sends the click event with an envelope carrying the label payload. It is plain styled and disabled when no click event is named. The second appears only if removable is true, which is the default, and a remove event exists. It shows an x icon from IconMap.resolve and sends the remove event with the same payload.

Modifiers pick a font size from the size prop, pad the pill, set the fill, clip it to a pill shape and add a hairline border. atomAction tags each button for the verifier.

```mermaid
flowchart LR
A[FilterPillAtomView] --> B[click button]
A --> C[remove button]
A --> D[palette]
```

## The palette
Lines: 47-57
The private palette function switches on the variant and returns a fill and an edge. Primary, secondary, success, warning, danger and info use the theme color at 0.1 opacity as fill and the full color as edge. The default uses the muted and border colors. Danger maps to the theme's error color. A tuple return avoids declaring a small struct.

```mermaid
sequenceDiagram
participant User
participant Pill as FilterPillAtomView
participant Host as onEvent
User->>Pill: tap label
Pill->>Host: clickEvent with label
User->>Pill: tap x
Pill->>Host: removeEvent with label
```

## The renderer
Lines: 60-67
FilterPillRenderer wraps the view in AnyView. CorePatternRegistry registers it under filter-pill.
