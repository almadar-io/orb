## What this file is for
Lines: 1-29
This file draws on-screen game controls on iOS: a direction pad and a set of action buttons. It sits in the molecules folder of the SwiftUI renderers, and the comment says a molecule is a grouped container styled by tokens only. ControlGridMoleculeView is a struct that conforms to View with the props as an AnyCodable value, an onEvent closure, the theme and a State set of held button ids.

Two static dictionaries hold the arrow glyphs and names. The comment explains that the variation selector U+FE0E keeps the arrows as text, because iOS would draw them as emoji otherwise. The body wraps a private content property in an accessibility container, and content chooses between the dpad and the action buttons by the kind prop.

```mermaid
flowchart LR
A[kind] -->|dpad| B[dpad grid]
A -->|other| C[actions layout]
```

## The direction pad
Lines: 31-93
dpad computes a gap, a total width and a cell size from them, and returns a 3 by 3 Grid built with GridRow rows. Blank cells fill the corners, the hub sits in the middle, and the four directions sit above, below and beside it. padWidth and padGap map the size prop to constants with switch statements. The hub is a muted rounded shape with a border, hidden from accessibility.

The direction method looks up the directionEvents dictionary. If the dictionary does not exist, or the event for that direction is not empty, the direction is drawn as a pressable button; otherwise it is a blank cell, so a game can leave directions out. padValues builds the button values, with a secondary variant, the glyph as label, an accessibility name and an optional asset from directionAssets.

## Action buttons and pressing
Lines: 95-164
actions picks a layout. A diamond layout with exactly four buttons is a grid with buttons at the top, left, right and bottom; a diamond with another count falls back to a lazy grid of three columns; vertical uses a VStack; anything else uses an HStack. buttons returns the buttons prop or a default list of Jump, Attack and Dodge. actionValues copies label, icon and asset keys from each button.

pressable builds a ControlButtonRenderer, defined elsewhere, with merged values. The merging call takes a closure that keeps the current value on conflicts, so values from the caller win over the defaults. It then adds a simultaneousGesture with a DragGesture of minimum distance zero: the changed closure calls begin and the ended closure calls end. A drag of zero distance is how SwiftUI detects a press and a release together with the button's own gestures.

```mermaid
stateDiagram-v2
[*] --> Idle
Idle --> Held : finger down
Held --> Idle : finger up
```

## Announcing presses
Lines: 166-198
begin guards against disabled controls and repeated presses by checking the held set, inserts the id and announces a press. end removes the id and returns early when it was not held, because Set remove returns the removed value or nil. announce sends the action event with the id and the pressed flag, and for a dpad also sends the direction event with the direction and the pressed flag. Sending both the press and the release lets the kernel track held keys. ControlGridRenderer is a ViewBuilder function that wraps the view in AnyView with the signature shared by every renderer in this folder, so a registry elsewhere can look it up by pattern name.

```mermaid
sequenceDiagram
participant U as User
participant G as ControlGrid
participant K as onEvent
U->>G: touch down
G->>K: actionEvent pressed true
U->>G: touch up
G->>K: actionEvent pressed false
```
