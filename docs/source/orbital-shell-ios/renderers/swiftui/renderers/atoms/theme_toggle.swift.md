## What this file is for
Lines: 1-11
This file renders the theme-toggle pattern, a button that switches between light and dark themes. It is in the atoms tier of the iOS SwiftUI renderers. ThemeToggleAtomView holds props and onEvent and reads two values from the environment: the theme and almadarThemeMode, an object that is defined elsewhere and holds the current mode and a toggle function.

## The body
Lines: 12-31
The body reads whether the mode is dark, the size prop, and chooses the icon name sun when dark and moon when light, along with a description of the target theme. A Button is created with mode.toggle as its action. Passing a method as a value works because a function in Swift is a first class value and the closure type is the same as the action type.

The label is an HStack with the icon, sized from the size prop, and an optional text, Light or Dark, shown when showLabel is true. Padding depends on the size and the content shape is a rectangle so the whole area is tappable. The button is plain styled and its accessibility label is the aria-label prop or the target text, such as Switch to dark theme.

Unlike other atoms, this one does not send an event through onEvent. It changes the mode directly in the environment object, so the toggle works on the device and is not routed through the program's state machine.

```mermaid
stateDiagram-v2
[*] --> Light
Light --> Dark : toggle
Dark --> Light : toggle
```

## The renderer
Lines: 34-41
ThemeToggleRenderer wraps the view in AnyView and CorePatternRegistry stores it under theme-toggle.

```mermaid
flowchart LR
A[ThemeToggleAtomView] --> B[almadarThemeMode]
B --> C[toggle]
A --> D[IconMap resolve]
```
