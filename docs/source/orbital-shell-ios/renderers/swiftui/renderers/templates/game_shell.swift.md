## What this file is for
Lines: 1-12
This file draws the game shell template for the iOS shell's SwiftUI renderers: a full screen frame for a game with a background, the main content, a top bar, a heads-up display, control and add-on corners, and an overlay. The tier comment says templates are content only, so the file arranges slots and holds no game logic.

GameShellTemplateView is a View struct with props, an onEvent closure and the theme from the environment. body starts by reading the background asset URL through AtomKit.assetURL, defined elsewhere, and the optional hud slot value.

## Layers of the screen
Lines: 14-39
The body is a ZStack aligned to the top leading corner, so the layers stack from back to front. The first layer is the theme background colour. When a background asset exists, an ImageRenderer draws it at low opacity, hidden from accessibility because it is decorative. Then a VStack draws the children through AtomChildren, filling the whole frame.

The top bar layer appears when showTopBar is true, which is the default, or when a hud exists. It is an HStack with the app name, defaulting to Game, in a bordered label with fixedSize so it does not stretch, and the hud slot drawn by AtomSlot taking the remaining width.

```mermaid
flowchart LR
A[Background] --> B[Children]
B --> C[Top bar and hud]
C --> D[Controls and add-ons]
D --> E[Overlay]
```

## Controls, add-ons and overlay
Lines: 40-63
The next layer is a VStack with a Spacer that pushes an HStack to the bottom. The HStack shows the controls slot on the left in a leading aligned VStack and the addons slot on the right in a trailing aligned VStack, separated by a Spacer. Each slot is drawn with AtomSlot, which takes an optional node.

When an overlay prop exists, it is drawn on top with a custom environment value, almadarGameOverlay, set to true, so descendants can tell they are in an overlay. The environment is SwiftUI's way to pass values down a view tree without parameters. The whole stack fills the frame, is clipped and is marked as an accessibility container.

```mermaid
sequenceDiagram
participant Shell
participant Slot
participant Child
Shell->>Slot: overlay node
Slot->>Child: environment almadarGameOverlay true
```

## How the rest of the crate uses it
Lines: 66-73
GameShellRenderer is a ViewBuilder function returning AnyView. Type erasure lets a registry defined elsewhere store every renderer under one signature of props, optional modifier and onEvent. The game itself, with its canvas and rules, comes from the programs mounted into the slots, not from this file.
