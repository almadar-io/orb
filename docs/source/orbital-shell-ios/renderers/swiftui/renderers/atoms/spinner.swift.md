## What this file is for
Lines: 1-10
This file renders the spinner pattern, a loading indicator. It is in the atoms tier of the iOS SwiftUI renderers. SpinnerAtomView holds props and onEvent and reads the theme. CardAtomView and other renderers use it for loading overlays.

## The body
Lines: 11-33
The body builds a ProgressView, the system spinner, with a control size from the size prop, a tint of the foreground color and the accessibility label Loading. If the overlay prop is true, the spinner is stretched to fill its container and given a background of the theme's background color at 0.6 opacity, which dims the content under it. Otherwise the plain spinner is returned. The spinner is held in a let constant so both branches reuse it.

The private function control maps xs to mini, sm to small, lg to large and anything else to regular. These are values of the SwiftUI ControlSize enum, so the spinner follows the platform's sizes.

```mermaid
flowchart LR
A[size] --> B[ControlSize]
B --> C[ProgressView]
C -->|overlay| D[dimmed fill]
```

## The renderer
Lines: 35-42
SpinnerRenderer wraps the view in AnyView and CorePatternRegistry stores it under spinner. CardAtomView in card.swift calls SpinnerRenderer directly with an overlay prop for its loading state.

```mermaid
sequenceDiagram
participant Card as CardAtomView
participant Renderer as SpinnerRenderer
participant View as SpinnerAtomView
Card->>Renderer: overlay true
Renderer->>View: props
```
