## What this file is for
Lines: 1-20
This Kotlin file belongs to the Android shell's Compose renderers, in the molecules tier. A molecule is a grouped container that is styled only by design tokens. The file declares one composable function, FlipCardRenderer, in the package generated.patterns.core, which is where every generated pattern renderer lives.

The signature is the shared contract of all renderers. props is a JsonElement carrying the pattern's data from the kernel, modifier is a Compose Modifier handed in by the parent, and onEvent is a function type taking an event name and an optional JsonElement payload. Passing behavior as a function value is how Kotlin expresses a callback, and it is how the renderer talks back to the runtime without knowing anything about it. The first line casts props to JsonObject with the safe cast as?, which yields null instead of throwing when the shape is wrong.

```mermaid
flowchart LR
A[props] --> B[FlipCardRenderer]
B --> C[FlipContainerRenderer]
C --> D[onEvent]
```

## Height lookup and face builder
Lines: 21-46
A when expression maps the Tailwind style height string, such as h-64, onto an AlmadarSizes token. Kotlin's when is an expression, so it returns the matching value and the else branch supplies w64 as the default. Reading props.string with a default is a helper defined elsewhere in the shell.

The local val face is a lambda that takes optional content and returns a JSON description of a box node: padded, rounded, shadowed, filling the available space, and wrapping a center node that holds the content. listOfNotNull drops a null child, so a missing face renders an empty centered box. The renderer builds UI as JSON that other renderers interpret, rather than calling Compose widgets directly.

## Delegating to the flip container
Lines: 47-58
A Compose Box with the incoming modifier fills the width and takes the computed height. Inside it FlipCardRenderer calls FlipContainerRenderer, another renderer defined elsewhere, passing a JSON object with the flipped flag, the onClick event name taken from onFlip, the aria label, the source trait from almadarTrait, and two children built by face from the front and back keys. The nested call passes a plain Modifier and forwards onEvent unchanged. The idea shown is composition by delegation: this molecule only arranges data, and the flip animation lives in the container.

```mermaid
flowchart LR
A[front] --> C[face]
B[back] --> C
C --> D[FlipContainerRenderer]
```

The rest of the shell reaches this file through the renderer registry, which maps the flip-card pattern name to FlipCardRenderer.
