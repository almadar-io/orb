## What this file is for
Lines: 1-34
This file defines GameMenuRenderer, the Compose renderer for a game's main menu screen. It belongs to the molecules tier of the Android shell and has the usual signature of props, modifier and onEvent. A duplicate import of background appears, which Kotlin tolerates.

The function reads a title and subtitle, and whether it is shown inside a game overlay through LocalAlmadarGameOverlay.current, a CompositionLocal that passes implicit context down the UI tree. The options list comes from options, or menuItems if that is empty, using takeIf to turn an empty array into null so the Elvis operator can fall back. Without either, three default options are built: New Game, Continue and Settings. The logo URL is read from the logo object with a src fallback. The surface modifier is the passed one inside an overlay, and otherwise fills the screen with the theme background and padding.

```mermaid
flowchart LR
A[options] --> C[option list]
B[menuItems] --> C
D[defaults] --> C
```

## Layout and buttons
Lines: 35-73
A Box centers an AlmadarPanel limited to a maximum width. Inside, a Column shows an optional logo through ImageRenderer, a heading with the title, and an uppercase subtitle. A second Column holds one ChoiceButtonRenderer per option, created with forEachIndexed so each gets a one-based index.

Routing is decided per option. If it has an event, that is the action. Otherwise, if it has a navigatesTo target, the action is the constant NAVIGATE_EVENT, with the target URL in the payload. The callback lambda forwards the name through onEvent with an envelope from eventEnvelope, and when both an event and a target exist it also fires a navigate event, so one button can do both.

```mermaid
sequenceDiagram
participant Button
participant Menu
participant Runtime
Button->>Menu: pressed
Menu->>Runtime: onEvent option event
Menu->>Runtime: onEvent NAVIGATE_EVENT
```

The shell's renderer registry maps the game menu pattern to this function.
