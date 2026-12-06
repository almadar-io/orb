## What this file is for
Lines: 1-22
icon.kt defines IconRenderer, the Compose function for the icon pattern: a themed icon with a color, a size and an optional spin or pulse animation. It is in generated.patterns.core under atoms. The imports add animation core and the rotate modifier. The signature is the shared one with props, modifier and onEvent.

## Name, color and size
Lines: 23-43
The function reads the palette and the icon name from the icon key, falling back to name. A when on the color prop picks the tint: primary, secondary, muted, error, success, warning, info, and inherit, which reads LocalContentColor so the icon matches the surrounding text, with the foreground as the default branch. A second when on size gives an extent as a multiple of the default icon size from LocalAlmadarIconography, with sm equal to the base and md at one and a quarter.

## Animation
Lines: 44-58
animation defaults to none. The duration comes from the theme's slow motion value, or zero. rememberInfiniteTransition creates one transition that survives recomposition, and two animateFloat calls hang off it. rotation goes from zero to 360 only for spin, with a linear repeat of twice the slow duration. pulse starts at 0.4 only for pulse and runs back and forth to one with RepeatMode.Reverse, and otherwise stays at one. Both are created for every icon, but they only change for the matching animation.

The by keyword reads each State as a plain Float, so reading the value in the modifier chain triggers recomposition only where it is used.

```mermaid
stateDiagram-v2
[*] --> Still
Still --> Spin : animation spin
Still --> Pulse : animation pulse
```

## Drawing
Lines: 59-68
The function ends by calling AlmadarIcon from AtomKit.kt with the name, the tint and a description that is the aria-label or null. Using ifEmpty with a null result makes an unlabeled icon decorative, which hides it from accessibility services. The modifier sets the size, applies rotate when spinning and almadarAlpha when pulsing.

```mermaid
flowchart LR
A[IconRenderer] --> B[AlmadarIcon]
B --> C[IconMap resolveVector]
```

AlmadarGlyph in AtomKit.kt builds props for this function, and the registry maps icon here, so every glyph in the app flows through it and then through IconMap.
