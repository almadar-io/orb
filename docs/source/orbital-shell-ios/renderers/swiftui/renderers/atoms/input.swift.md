## What this file is for
Lines: 1-9
This file renders the input pattern. In the web vocabulary an input covers several kinds of field through an inputType prop, so on iOS this atom is mostly a switch that hands the work to the right control. It is in the atoms tier of the SwiftUI renderers. InputAtomView holds props and onEvent.

## Choosing the control
Lines: 10-25
The body reads inputType, default text, and switches on it. Select goes to SelectRenderer, checkbox to CheckboxRenderer and textarea to TextareaRenderer, each called with the same props. Date, datetime-local and time go to DateEntry, defined in this file. Every other type uses AtomTextEntry from AtomKit.swift, with multiline false, the onChange prop as the change event and the action prop as the submit event. A case in a Swift switch can list several values separated by commas.

```mermaid
flowchart LR
A[InputAtomView] -->|select| B[SelectRenderer]
A -->|checkbox| C[CheckboxRenderer]
A -->|textarea| D[TextareaRenderer]
A -->|date types| E[DateEntry]
A -->|other| F[AtomTextEntry]
```

## The date entry
Lines: 27-85
DateEntry stores props, onEvent and the inputType, reads the theme, and keeps a State Date. Its init sets the State from the value prop, parsed with the same format, or the current date when parsing fails.

The body builds a Binding of Date. Its setter stores the date and, if the onChange event is named, sends it with a payload holding the formatted string. The view is an AtomFieldFrame, from AtomKit.swift, around a SwiftUI DatePicker with its own label hidden, the primary tint and the shared field box style. The components property chooses the hour and minute for time, date and hour and minute for datetime-local and date otherwise.

The static function formatter makes a DateFormatter with the fixed en_US_POSIX locale, so the text sent to the host does not depend on the user's region, and a format per type: HH:mm, a T separated date and time, or a plain date. The function parse uses the same formatter to read the incoming value. The formats match the HTML input values, which keeps the kernel's data the same on every host.

```mermaid
sequenceDiagram
participant User
participant Picker as DatePicker
participant Entry as DateEntry
participant Host as onEvent
User->>Picker: pick date
Picker->>Entry: set binding
Entry->>Host: onChange with formatted value
```

## The renderer
Lines: 87-94
InputRenderer wraps InputAtomView in AnyView and CorePatternRegistry stores it under input.
