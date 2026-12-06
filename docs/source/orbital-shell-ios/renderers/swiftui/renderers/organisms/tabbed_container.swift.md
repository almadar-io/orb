## What this file is for
Lines: 1-9
This file draws the tabbed container organism for the iOS shell's SwiftUI renderers. It does not draw tabs itself; it translates the props of the tabbed container pattern into the props of the tabs molecule and delegates to it. The tier comment says organisms are List, Form or ScrollView fragments.

TabbedContainerOrganismView is a View struct that conforms to the View protocol, so it supplies a body property. It holds two immutable stored properties: props, an AnyCodable value defined elsewhere, and onEvent, a closure that reports an event name and optional payload to the runtime.

## Mapping the props
Lines: 10-19
body starts with a var dictionary of string keys to AnyCodable values. The tabs prop becomes the items key, defaulting to an empty array with the nil-coalescing operator. The position prop becomes an orientation: a position of left means vertical and everything else means horizontal, chosen with a conditional expression.

Two more keys are added only when set. The defaultTab prop becomes defaultActiveTab, and the activeTab prop is copied as it is, so a caller that controls the active tab keeps that control in the molecule. The statement then returns a TabsRenderer with props from AtomKit.child, which merges the new values with the parent props, and with the same onEvent closure so events pass through untouched. An explicit return is needed because body contains statements before the final expression.

```mermaid
flowchart LR
A[tabs and position] --> B[AtomKit.child]
B --> C[TabsRenderer]
```

## How the rest of the crate uses it
Lines: 21-28
TabbedContainerRenderer is a ViewBuilder function returning AnyView, the type-erased wrapper. All renderers share the signature of props, an optional modifier and an escaping onEvent, so a registry defined elsewhere can call this one by pattern name. The tabs molecule it calls is defined in the molecules folder.
