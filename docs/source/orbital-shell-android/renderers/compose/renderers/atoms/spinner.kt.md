## What this file is for
Lines: 1-14
spinner.kt defines SpinnerRenderer, the Compose function for the spinner pattern, a circular loading indicator that can optionally cover its parent with a dimmed overlay. It is in generated.patterns.core under atoms. Besides the standard imports it brings in the background modifier. The signature is the shared one with props, modifier and onEvent.

## Size and the indicator
Lines: 15-36
The function reads the palette and the default icon size from LocalAlmadarIconography. A when on the size prop gives the extent as a multiple of that base: xs at three quarters, sm at the base, lg at twice, and one and a half for anything else. The accessible description defaults to Loading when no aria-label is given.

indicator is a local value holding a composable lambda. It draws Material's CircularProgressIndicator at the chosen extent in the foreground color, with the theme's heavy border width as the stroke. Holding the drawing in a value lets two branches share it without repeating the call.

```mermaid
flowchart LR
A[size] --> B[extent]
B --> C[indicator lambda]
```

## Overlay or inline
Lines: 37-45
An if and else chooses the wrapper. With the overlay flag, a Box fills the whole size, paints the page background at sixty percent opacity, and centers the indicator on top. Otherwise a Box only centers the indicator inside the space it is given.

Both wrappers apply almadarStatus from AtomKit.kt with the description. That modifier merges descendants into one accessibility node, sets the description and makes it a polite live region, so a screen reader announces a loading state without interrupting speech.

```mermaid
stateDiagram-v2
[*] --> Inline
Inline --> Overlay : overlay true
Overlay --> Inline : overlay false
```

AtomKit.kt's AlmadarSpinner wraps this renderer, and the registry maps spinner here.
