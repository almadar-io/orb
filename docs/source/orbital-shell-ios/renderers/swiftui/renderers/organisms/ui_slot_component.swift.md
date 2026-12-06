## What this file is for
Lines: 1-17
This file draws the UI slot component organism for the iOS shell's SwiftUI renderers: the wrapper that shows a slot's content, or a loading skeleton, an error or a fallback. The tier comment says organisms are List, Form or ScrollView fragments.

UISlotComponentOrganismView is a View struct with props and an onEvent closure that reports an event name and optional payload to the runtime. The private computed property fallbackVariant uses a switch on the slot prop to name a skeleton shape: main maps to table, sidebar to card, modal and drawer to form, and everything else to text. A case can list several values separated by commas, as the modal and drawer case does.

## Choosing what to show
Lines: 19-32
body reads the error text and the children, then runs an if chain in order of priority. While isLoading is true it draws a SkeletonRenderer whose spec is the awaitingSkeleton prop when present, using the nil-coalescing operator, or the fallback variant string. An error text draws an ErrorStateRenderer titled Error loading data. When children exist, AtomChildren draws them. Last, if a fallback prop exists, RenderChild draws it, and otherwise nothing is drawn because the chain ends without an else. The helpers AtomKit and RenderChild are defined elsewhere.

The skeleton shape comes from the slot name, a declared prop, not from guessing about the content.

```mermaid
stateDiagram-v2
[*] --> Loading
Loading --> Error : error text
Loading --> Content : has children
Loading --> Fallback : fallback prop
```

## How the rest of the crate uses it
Lines: 34-41
UiSlotComponentRenderer is a ViewBuilder function returning AnyView. Type erasure lets a registry defined elsewhere keep every renderer under one signature of props, optional modifier and onEvent. A sibling file, ui_slot_renderer.swift, offers a simpler wrapper without the slot dependent skeleton.
