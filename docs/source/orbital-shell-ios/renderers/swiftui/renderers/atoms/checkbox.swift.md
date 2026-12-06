## What this file is for
Lines: 1-5
This file renders the checkbox pattern. It is in the atoms tier of the iOS SwiftUI renderers and defines two types: AtomCheckboxStyle, a custom toggle style, and CheckboxAtomView, the view that binds a toggle to the pattern's props.

## The toggle style
Lines: 6-29
AtomCheckboxStyle conforms to ToggleStyle, a SwiftUI protocol with one required method, makeBody, which receives a configuration and returns a view. The struct stores the theme and an invalid flag.

makeBody returns a plain Button whose action flips configuration.isOn. Inside, a shape sized with the theme's space5 is filled with the primary color when on and the card color when off. A border turns the error color when invalid. A check icon from IconMap.resolve sits on top and is visible only when on. Next to it goes configuration.label, the label view the caller supplied. The accessibility value says Checked or Unchecked.

```mermaid
classDiagram
ToggleStyle <|-- AtomCheckboxStyle
AtomCheckboxStyle --> CheckboxAtomView : used by
```

## The checkbox view
Lines: 31-75
CheckboxAtomView keeps a State boolean called isOn. Because State needs an initial value, the struct has an explicit init that stores props and onEvent and assigns the underlying storage, written with a leading underscore, using State(initialValue:) from the checked or defaultChecked prop.

The body creates a Binding with a getter and a setter. A Binding is a two-way reference to a value owned elsewhere. The getter returns isOn. The setter stores the new value and, when the onChange prop names an event, sends it with an envelope whose payload holds the checked bool.

A VStack holds a Toggle using that binding and the custom style, with an asterisk shown for required fields, and an error text under it. The toggle is disabled when the disabled prop is set, and the whole control fades to half opacity. The atomId modifier gives it a verification id from AtomKit.controlId. Finally onChange on the incoming checked value copies later prop changes back into isOn, so the host stays the source of truth.

```mermaid
sequenceDiagram
participant User
participant Toggle
participant Binding
participant Host as onEvent
User->>Toggle: tap
Toggle->>Binding: set newValue
Binding->>Host: onChange with checked
```

## The renderer
Lines: 77-84
CheckboxRenderer wraps the view in AnyView for CorePatternRegistry, which stores it under checkbox.
