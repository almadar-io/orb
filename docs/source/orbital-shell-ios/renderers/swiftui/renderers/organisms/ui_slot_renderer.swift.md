## What this file is for
Lines: 1-9
This file draws the UI slot renderer organism for the iOS shell's SwiftUI renderers: a thin wrapper that shows a slot's children, or a loading skeleton or an error state in their place. The tier comment says organisms are List, Form or ScrollView fragments.

UISlotRendererOrganismView is a View struct that conforms to the View protocol, so it supplies a body. It holds props, an AnyCodable value defined elsewhere, and onEvent, a closure reporting an event name and optional payload to the runtime.

## Choosing what to show
Lines: 10-20
body reads the error text with AtomKit.errorText and then runs an if chain. While the isLoading prop is true, a SkeletonRenderer is drawn with props from AtomKit.skeletonProps and a fallback shape of text. A non-empty error draws an ErrorStateRenderer with the title Error loading data and the message. Otherwise AtomKit's AtomChildren draws the children found under the key children. In Swift, an if chain inside body is turned into a conditional view by the ViewBuilder behaviour that body has.

Compared with the UI slot component, this wrapper has no slot dependent skeleton and no fallback prop.

```mermaid
flowchart LR
A[props] -->|isLoading| B[Skeleton]
A -->|error| C[Error state]
A -->|otherwise| D[Children]
```

## How the rest of the crate uses it
Lines: 22-29
UiSlotRendererRenderer is a ViewBuilder function returning AnyView. The doubled name comes from the pattern being called ui slot renderer, so its function is the pattern name plus Renderer. Type erasure lets a registry defined elsewhere store every renderer under one signature of props, optional modifier and onEvent.
