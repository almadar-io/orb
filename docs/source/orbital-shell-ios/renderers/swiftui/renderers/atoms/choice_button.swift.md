## What this file is for
Lines: 1-10
This file renders the choice-button pattern, a selectable answer row used in quizzes and forms. It is in the atoms tier of the iOS SwiftUI renderers. ChoiceButtonAtomView holds props and onEvent and reads the theme from the environment.

## The body
Lines: 11-46
The body reads selected, action, icon, an asset URL from AtomKit.assetURL, and an optional index from AtomKit.scalar. It builds a container shape from the interactive radius.

A Button wraps an HStack. Its action sends the named event with eventEnvelope, passing the payload prop as the envelope payload, which is how a chosen answer reports which one it was. Inside, an if let binding shows the index in a bold monospaced font, colored with the accent when selected. If there is an asset URL it shows an AsyncImage with a placeholder; otherwise an icon from IconMap.resolve if one is named. Then comes the text and a Spacer to push content left.

Modifiers set padding, a background that is a light accent tint when selected and a muted tint otherwise, the clip shape, a border in the accent or border color, and a content shape for hit testing. The button is plain styled, disabled and dimmed by the disabled prop, given the selected accessibility trait when chosen, and tagged with atomAction.

```mermaid
flowchart LR
A[ChoiceButtonAtomView] --> B[index]
A --> C[image or icon]
A --> D[text]
A --> E[Button action]
```

## The renderer
Lines: 49-56
ChoiceButtonRenderer wraps the atom in AnyView for the registry under choice-button.

```mermaid
stateDiagram-v2
[*] --> Idle
Idle --> Selected : selected prop true
Selected --> Idle : selected prop false
```
