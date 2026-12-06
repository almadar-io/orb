## What this file is for
Lines: 1-12
This file renders the animated-graphic pattern on iOS. It lives in the atoms tier of the SwiftUI renderers, where each file draws one control. The header comment says so. The file defines a SwiftUI View struct, AnimatedGraphicAtomView, and a renderer function that CorePatternRegistry calls.

The struct stores two plain properties: props, the AnyCodable value holding the pattern's fields, and onEvent, a closure for sending events back. It also reads the theme and the reduce motion accessibility setting from the SwiftUI environment with the Environment property wrapper, and keeps a private State flag called shown. A property wrapper is a type that adds storage behavior to a property, and State makes SwiftUI redraw the view when the value changes.

## The body
Lines: 13-43
The body computes values first. src comes from AtomKit.assetURL, alt from props.string, and width and height from optional doubles, mapped to CGFloat, or twice the theme's space12 spacing as a default. The optional map method transforms the inner value when present, and the double question mark supplies the default. The animation prop defaults to draw. The flag active is true when the graphic has appeared, when reduce motion is on, or when the animate prop is true.

The view is a Group holding either an AsyncImage or a placeholder. AsyncImage loads a URL and calls a closure with a phase. A loaded image is made resizable and scaled to fit, an error shows the placeholder, and anything else shows a ProgressView tinted with the theme's muted foreground color.

Modifiers follow. The frame sets the size. Opacity is 1 when active or when the animation is pulse. A scale effect of 1.05 applies while pulsing. Two animation modifiers turn off for reduce motion. The first eases the reveal using the duration and delay props in milliseconds divided by 1000. The second makes a pulse repeat forever with autoreverse. The onAppear block sets shown to true, and the accessibility label comes from alt, hidden when alt is empty.

```mermaid
stateDiagram-v2
[*] --> Hidden
Hidden --> Shown : onAppear
Shown --> Pulsing : animation is pulse
```

## The placeholder and the renderer
Lines: 45-59
The private placeholder function returns some View. The some keyword is an opaque return type: the caller sees only that it is a View while the compiler knows the concrete type. It draws an AtomKit.shape filled with the muted color and overlays the alt text in the extra small font.

The renderer function AnimatedGraphicRenderer takes props, an optional modifier view and an escaping onEvent closure, and returns the atom wrapped in AnyView. CorePatternRegistry maps the name animated-graphic to this function. The modifier argument is unused here. AtomKit, defined elsewhere, supplies the asset URL, shape, font and text helpers.

```mermaid
flowchart LR
A[AnimatedGraphicRenderer] --> B[AnimatedGraphicAtomView]
B --> C[AsyncImage]
B --> D[placeholder]
```
