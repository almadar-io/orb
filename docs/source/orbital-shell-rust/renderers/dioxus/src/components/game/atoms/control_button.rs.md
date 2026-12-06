## What this file is for
Lines: 1-25
This file is the Dioxus renderer for the control-button pattern, a round or square touch button that a game uses for on-screen controls such as a d-pad or an action button. It lives in the game atoms folder of the Dioxus renderer in the Rust shell. It has a component that tracks whether the button is held, and a renderer that prepares its props.

The imports bring in merge_class_name, shared_root_attrs_with_defaults, the registry, the renderer trait, view and EventSink, the Dioxus prelude, helpers and Value. ControlButtonRenderer is a unit struct. ControlButtonProps derives Props, Clone and PartialEq. It carries the root props, the class, the label, the content as an Element, the style, pressed and disabled flags, four optional event names and an optional sink. Passing an Element as a prop lets the parent decide what the button shows inside.

```mermaid
flowchart LR
A[ControlButtonRenderer] --> B[ControlButton]
B --> C[sink]
```

## The ControlButton component
Lines: 27-121
The component keeps two signals: held, true while a pointer is down, and pointer_cycle, which remembers that a mouse press happened. The class gains a pressed modifier when the prop or the signal says so. Many clones of the event names are made up front because each closure below takes its own copy with move.

onmousedown marks the button held and sends the press event and the onPress event, once. onmouseup and onmouseleave clear the held flag and send the release events, so letting go or sliding off both end a press. onclick handles the case with no mouse cycle, such as a keyboard activation: it sends press and then release events in order. When a mouse cycle came first, the click only clears the pointer_cycle flag, so one physical press does not fire twice.

The aria attributes come from shared_root_attrs_with_defaults, with the label and the pressed state as defaults. The button renders its content element last. Option tuples such as sink with event are matched together in if let.

```mermaid
stateDiagram-v2
[*] --> Idle
Idle --> Held : mousedown sends press events
Held --> Idle : mouseup sends release events
Held --> Idle : mouseleave sends release events
```

## The renderer
Lines: 123-187
The renderer picks a pixel size from the size prop with a match, a radius from the shape prop and a variant class from the variant prop. It builds an inline style with width, height, border radius and touch-action none, which stops the browser from scrolling during a touch press. An assetUrl becomes an atlas-image spec rendered through the registry. Otherwise an icon glyph or the label text is the content.

The renderer mounts ControlButton with the merged class, the label, content, style, pressed and disabled flags, the four event names read from props and the view's sink. The crate's game registry registers it under control-button, and the control_grid molecule in the same game folder composes it.
