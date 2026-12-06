## What this file is for
Lines: 1-22
This file renders the spinner pattern, a loading indicator that can also cover its parent as an overlay. SpinnerRenderer is a unit struct with an associated NAME constant, and the trait implementation returns it as the pattern name. The view and registry arguments are not used.

## Size and root class
Lines: 23-43
render reads the size, with a default of md, and maps it with a match to a pair of Tailwind size classes for xs, sm, lg and a default. The overlay flag chooses the root class: a full cover layer with a translucent background and blur, or plain foreground text. The class is merged with the className prop.

## The element
Lines: 44-60
The root attributes come from shared_root_attrs, which returns a mutable Vec of Attribute, and the code pushes one more attribute, data-loading-state, with an empty value, so styles can find it. Attribute::new takes a name, a value, an optional namespace and a flag for whether the value is a style. The rsx macro writes a div with role status and the label Loading, which tells assistive technology that this is a live status.

Inside it are two spans. The first is a loader mark, hidden from assistive technology, that shows a background image from a CSS variable, and is displayed only when the variable switches it on. The second is a loader icon whose display is also controlled by a CSS variable, and holds a span with the almadar-spinner class. So the theme decides which of the two the person sees, and the renderer only provides both. This is a design choice that moves the decision into CSS variables instead of Rust code.

```mermaid
flowchart LR
A[theme variables] --> B[loader mark]
A --> C[loader icon]
B --> D[status div]
C --> D
```

The registry, defined elsewhere, registers this renderer under the name spinner, and the card renderer uses the same spinner class for its loading state.
