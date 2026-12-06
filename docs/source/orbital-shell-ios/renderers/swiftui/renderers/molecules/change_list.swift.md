## What this file is for
Lines: 1-38
This file draws a list of changes in a version, such as added, modified and removed items, on iOS. It sits in the molecules folder of the SwiftUI renderers, and the comment says a molecule is a grouped container styled by tokens only. ChangeListMoleculeView is a struct that conforms to View with the props as an AnyCodable value, an onEvent closure and the theme from the environment.

The computed items property reads the changes array and filters it: an item stays only when it has a title and its type is added, modified or removed. The private style method returns a labelled tuple of icon, tone and label by a switch on the type, with modified as the default case. The body shows a muted No changes message when the list is empty, otherwise a VStack with one entry per change, grouped as an accessibility container.

```mermaid
flowchart LR
A[changes] --> B[filter valid]
B --> C[entry per item]
C --> D[style by type]
```

## An entry
Lines: 40-69
The entry method draws one change. A row has an icon in the tone color, the title, truncated, and a badge with the label. An optional muted description follows. For a modified change with a before or after text, a row of two side boxes appears, one for before in the error tone and one for after in the success tone. When the props set an inspect event, a ghost Inspect button is built through ButtonRenderer with a payload of the title and type. The entry is a surface with padding. AtomKit, atomSurface and the renderers are helpers defined elsewhere in the shell.

## The side box and the entry point
Lines: 71-92
The side method draws a labelled monospaced text in a box tinted by the tone color with low opacity, clipped to the container radius and outlined. AtomMonoText is a helper defined elsewhere. ChangeListRenderer is a ViewBuilder function that wraps the view in AnyView with the signature shared by every renderer in this folder, so a registry elsewhere can look it up by pattern name.

```mermaid
sequenceDiagram
participant U as User
participant B as Inspect button
participant K as onEvent
U->>B: tap
B->>K: inspectEvent with title and type
```
