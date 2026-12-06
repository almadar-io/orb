## What this file is for
Lines: 1-20
This Kotlin file defines StarRatingRenderer, a Jetpack Compose function that draws a row of stars for the Android shell. It sits in the generated patterns package and belongs to the molecules tier, which the comment on line 14 describes as a grouped container styled by tokens only. The imports pull in Compose layout, material3, runtime and kotlinx serialization JSON types, plus the tap gesture detector and pointer input modifier used for touch handling.

Kotlin packages work like Rust modules: the package line sets the namespace, and the wildcard imports bring many names into scope at once. Helpers such as props.float, props.int, props.bool and props.string are not defined here; they come from elsewhere in the package.

## Reading props and building the description
Lines: 21-36
The function is annotated Composable, which tells the Compose compiler that it describes UI and can be re-run when its inputs change. It takes props as a JsonElement, a modifier, and an onEvent callback that receives an event name and an optional JSON payload. The renderer is therefore a pure function from JSON properties to UI plus events, which is how the runtime hands patterns to this host.

Inside, value, max, readOnly, precision, action and size are read with defaults. The size is mapped with a when expression, Kotlin's match, to a glyph size name. The accessibility description defaults to a string such as Rating out of max, built from a formatted value that drops the decimal part when the value is whole. The declared payload is the optional actionPayload object, and bare is the same props object with actionPayload removed, built with a map subtraction on a JsonObject. The as? operator is a safe cast that yields null on failure, and the elvis operator supplies the fallback.

```mermaid
flowchart LR
A[props JSON] --> B[value and max]
A --> C[action]
A --> D[actionPayload]
B --> E[description]
D --> F[bare props]
```

## Drawing stars and handling taps
Lines: 37-62
A Row lays the stars out horizontally with spacing taken from almadarSpaceFor, and the semantics block sets the content description and a role: Image when read only, Button otherwise. A for loop over zero until max creates one Box per star. The fill for each star is the value minus its index, clamped between zero and one with coerceIn.

When the rating is not read only, the Box gets a pointerInput modifier keyed on index, half and action, so Compose restarts the gesture handler when those change. detectTapGestures receives the tap offset; in half precision mode a tap on the left half of the star yields index plus one half, otherwise index plus one. If an action is set, onEvent is called with the action name and an envelope built by eventEnvelope that merges the new value into the declared payload. The glyph is star-half when the fill is between one half and just under one, star when it is a full fill or more, and the colour is warning or muted depending on the fill.

```mermaid
sequenceDiagram
User->>Box: tap star
Box->>Box: compute next value
Box->>onEvent: action and envelope
```

## How the crate uses it
Lines: 62-62
This renderer is one of many generated pattern renderers in the Android Compose package. Its signature matches the shared renderer shape of props, modifier and onEvent, so the shell can look it up by pattern name and call it with the JSON the kernel produced. The helpers it uses, such as eventEnvelope, almadarActionTag and AlmadarGlyph, are defined elsewhere in the package.
