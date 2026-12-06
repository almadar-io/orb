## What this file is for
Lines: 1-22
This file renders the module card molecule, a summary card of one orbital: its entity, fields, traits with transitions, event links and page routes. It sits in the iOS shell's SwiftUI renderers in the molecules tier.

ModuleCardMoleculeView is a struct conforming to View with props, onEvent and the theme. The data property reads the data dictionary, defaulting to an empty one. A helper named list reads an array under a key from an optional node, using chained optionals and an empty default. The persistenceIcon function is a switch mapping persistent to a database icon, runtime to refresh-cw, singleton to circle-dot, and anything else to a square.

## The card header and entity
Lines: 24-57
The body extracts fields, traits, pages, external links and the persistence kind. The column count is the field count divided by three, rounded up and clamped between two and three, using min and max.

A VStack with no spacing holds the card. The orbital name is a bold line with a divider below. Then an entity section shows a persistence icon, the entity name and a persistence badge. If fields exist, an AtomGridLayout, a custom layout defined elsewhere, shows each field as a type badge and a truncated name, combined into one accessibility element labeled name and type.

```mermaid
flowchart LR
A[Orbital name] --> B[Entity row]
B --> C[Fields grid]
C --> D[Traits]
D --> E[Pages]
```

## Traits and pages
Lines: 58-85
For each trait the card looks up its details by name in traitDetails and draws a divider, the trait name, and one line per transition in the form from, arrow, to and event in parentheses. The arrow uses a Unicode escape. Links whose traitName matches the trait are then listed with a left or right triangle depending on whether the direction is in or out, followed by the event name.

If any pages exist, a divider and an AtomFlowLayout of route captions follow. The whole card stretches to full width, with a card background, a rounded clip, a border overlay and an accessibility container marker.

```mermaid
sequenceDiagram
participant C as ModuleCard
participant D as traitDetails
C->>D: look up trait name
D->>C: transitions
C->>C: draw from to event lines
```

## The public renderer
Lines: 94-101
ModuleCardRenderer is the ViewBuilder entry returning AnyView with props, an unused modifier and an escaping onEvent. The registry defined elsewhere in the shell calls it for the module card pattern.
