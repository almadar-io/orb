## What this file is for
Lines: 1-22
This file renders the overlay pattern, a full screen dimming layer placed behind modal content. It follows the common shape of the atom renderers: a unit struct OverlayRenderer, an associated NAME constant set to overlay, and an implementation of the DioxusPatternRenderer trait whose pattern_name returns the constant.

## The render method
Lines: 23-53
render first checks the isVisible prop, which defaults to true. If it is false the function returns an empty rsx, so a hidden overlay adds nothing to the page. The blur flag chooses between two base class strings, both fixed to the whole screen with an inset of zero, a layer above content and a scrim colour, and one adds a backdrop blur.

The class is merged with the className prop. The action name is read with get_string, and the event sink is copied from the view. The rsx macro writes a div with aria-hidden true, so assistive technology ignores the dimming layer. Its onclick closure is a move closure that calls the sink with the action name and an empty object payload when an action exists, which is how a click on the background can close a dialog. The attribute spread shared_root_attrs adds common attributes, and children are rendered through view.render_child.

```mermaid
flowchart LR
A[props] --> B{isVisible}
B -->|false| C[nothing]
B -->|true| D[scrim div]
D --> E[click action]
```

The registry, defined elsewhere, registers this renderer under the name overlay.
