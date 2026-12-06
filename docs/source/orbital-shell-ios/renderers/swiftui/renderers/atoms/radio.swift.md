## What this file is for
Lines: 1-17
This file renders the radio pattern, a group of options where one can be selected. It is in the atoms tier of the iOS SwiftUI renderers. RadioAtomView holds props and onEvent, reads the theme and keeps a State string called selected. Because State needs an initial value, an explicit init assigns the underlying storage from the value prop.

## The body
Lines: 18-63
The body reads the incoming value, the options as strings from AtomKit.strings, the action event, the error, helper text and label. When there are no options the single row is the label itself, so the same atom can draw one standalone radio.

A VStack shows the group label when there are options, then one Button per row from ForEach. A row is selected when its text equals selected, or, for the single radio, when the checked prop is true. Each row draws a circle with a border and an inner dot that is visible only when selected. The border and dot use the error color when an error exists, otherwise primary or border colors. The button is plain styled and carries the selected trait.

Under the rows, the error or else the helper text is shown. The whole group is disabled and dimmed by the disabled prop, contains its children for accessibility, is tagged through atomId with AtomKit.controlId, and copies later changes of the incoming value into selected with onChange. That keeps the kernel's value as the source of truth.

```mermaid
stateDiagram-v2
[*] --> Unselected
Unselected --> Selected : choose option
Selected --> Selected : prop value changes
```

## Size and choose
Lines: 65-79
The computed property side maps the size prop to a spacing value. The function choose stores the option as selected and, if an action event is named, sends it with an envelope whose payload holds the chosen value. RadioRenderer, at the end of the file, wraps the view in AnyView for CorePatternRegistry, which stores it under radio.

```mermaid
sequenceDiagram
participant User
participant Radio as RadioAtomView
participant Host as onEvent
User->>Radio: tap option
Radio->>Radio: selected set
Radio->>Host: action with value
```

## The renderer
Lines: 81-88
RadioRenderer takes the usual props, modifier and event closure and returns the atom in AnyView.
