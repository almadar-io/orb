## What this file is for
Lines: 1-19
This file renders the flip-card pattern for the Dioxus renderer: a card with a front face and a back face that turns around when flipped. The doc comment says it mirrors the web FlipCard over a FlipContainer. FlipCardRenderer is a unit struct with an associated constant NAME, and FACE is a class string shared by both faces.

The imports include cn for class joining, emit_empty_event for sending an event with an empty payload, and BOX_ATOM_BASE, a base class from the renderer module.

## Classes, rotation and interactivity
Lines: 21-56
render reads a height class, an extra class and the flipped flag. The rotation is a string such as 180deg or 0deg, and the style turns on preserve-3d and a rotateY transform. A flip event name comes from onFlip, filtered to non-empty. The card is interactive only when that event exists, and then it gets the button role and a tab index through the defaults passed to shared_root_attrs_with_defaults.

The front and back are read from the props object. view.render_node renders each, and a missing face gives an empty rsx. match on an Option makes the two cases visible.

```mermaid
stateDiagram-v2
[*] --> Front
Front --> Back : onFlip event
Back --> Front : onFlip event
```

## Output and use
Lines: 57-76
The output is a div with a perspective style, a click handler and a keydown handler. Both are move closures that capture the sink and the event name. The click calls emit_empty_event. The key handler returns early when the card is not interactive, and on Enter or space prevents the default and emits the same event. Comparing key to Key::Enter works because Key implements PartialEq.

Inside, a div holds two absolutely positioned faces with backface-visibility hidden, one rotated by 180 degrees, so only one shows at a time. The rotation of the wrapper is driven by the flipped prop, which a program updates.

The registry module registers this renderer under flip-card. The renderer keeps no state, so the program decides when the card is flipped.

```mermaid
flowchart LR
A[flipped prop] --> B[rotateY style]
B --> C[front face]
B --> D[back face]
```
