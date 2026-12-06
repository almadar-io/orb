## What this file is for
Lines: 1-5
This file renders the switch pattern, an on and off toggle. It is in the atoms tier of the iOS SwiftUI renderers and defines two types: AtomSwitchStyle, a custom look, and SwitchAtomView, the view bound to the props.

## The toggle style
Lines: 6-31
AtomSwitchStyle conforms to ToggleStyle and stores the theme. makeBody gets a configuration and returns a plain Button that flips configuration.isOn. Inside, a ZStack aligned to the trailing edge when on and the leading edge when off holds a pill track, filled with the primary color when on and muted when off, and a round thumb with elevation and a small padding. The ZStack frame is fixed, animated with the theme's transition motion following isOn, and the configuration's label sits next to it. The accessibility value reads On or Off.

Moving the thumb by changing the alignment is a small trick: SwiftUI animates the change of alignment as a move.

```mermaid
classDiagram
ToggleStyle <|-- AtomSwitchStyle
AtomSwitchStyle --> SwitchAtomView : used by
```

## The switch view
Lines: 33-74
SwitchAtomView keeps a State boolean, isOn, set in an explicit init from the checked prop or defaultChecked. The body builds a Binding with a getter and a setter. The setter stores the value and sends two kinds of event. The onChange event, if named, carries an envelope whose payload is the checked bool. The action event, if named, copies the declared actionPayload, adds checked, and sends an envelope built from props.merging so the merged payload is used. That lets a program react by either a change event or an action.

A Toggle with the binding and the label text uses AtomSwitchStyle. It is disabled and dimmed by the disabled prop, labeled for accessibility, tagged through atomId with AtomKit.controlId, and copies changes of the incoming checked prop into isOn with onChange.

```mermaid
sequenceDiagram
participant User
participant Toggle
participant Binding
participant Host as onEvent
User->>Toggle: tap
Toggle->>Binding: set newValue
Binding->>Host: onChange with checked
Binding->>Host: action with checked
```

## The renderer
Lines: 76-83
SwitchRenderer wraps the view in AnyView and CorePatternRegistry stores it under switch.
