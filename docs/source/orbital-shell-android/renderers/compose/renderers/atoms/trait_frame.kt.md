## What this file is for
Lines: 1-13
trait_frame.kt defines TraitFrameRenderer, the Compose function for the trait-frame pattern, a wrapper that identifies which trait is rendering its children. It is in generated.patterns.core under atoms, uses the standard imports and the shared renderer signature. In the Orbital model a trait is a state machine that draws UI into slots, and this frame is the node that holds a trait's output.

## The keyed frame
Lines: 14-29
The function reads the children and then wraps everything in key(props.string("traitName")). key is a Compose function that gives its content an identity. When the trait name changes, Compose throws away the old subtree and its remembered state and builds a new one, instead of reusing state from another trait. That prevents one trait's state, such as a text field's contents, from leaking into the next trait that takes the same slot.

Inside, an if checks for children. With children, a Column draws each at full width through RenderChild. Without them, the code reads the fallback key from the props, using the safe cast to JsonObject, and draws it through RenderChild when it exists and is not a JsonNull.

```mermaid
flowchart LR
A[traitName] --> B[key]
B --> C[Children column]
B --> D[Fallback node]
```

The registry maps trait-frame here, and the slot renderers elsewhere in the crate rely on it to isolate each trait's UI. It uses only RenderChild from RenderersCommon.kt.
