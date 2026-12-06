## What this file is for
Lines: 1-41

FxOverlay is a React molecule in the web renderer of the TypeScript shell. It draws short lived screen effects: confetti, a flash, a shake, sparkles, floating text and a streak glow. The header says the items come from the same effect rows that the canvas draw layer reads, filtered to the screen space.

The header also gives the design. Each item's CSS animation starts when its DOM node mounts, keyed by id, and plays forwards to invisible. The effect mechanic's time to live decay then removes the row, which unmounts the node. So the overlay clears itself, and a new burst is a new id, which replays. It is name blind: the look comes from typed fields on each item, and the set of effect names is declared by the consumer.

FxOverlayProps extends A11yProps with the items array, a tick length in milliseconds, optional children and a className. FxOverlayItem, createConfettiParticles, fxHash01 and a keyframes string are imported from the renderer core, so they are defined elsewhere.

## Keyframes and timing
Lines: 42-76

DEFAULT_TICK_MS is 500. FX_OVERLAY_KEYFRAMES is a template string that starts with the confetti keyframes inserted by interpolation and adds keyframes for flash, glow, sparkle, float and shake. It is later rendered inside a style element, so the animations exist wherever the overlay is mounted.

lifeMsOf turns an item's time to live into milliseconds. It takes the largest of the item's max ttl, its ttl and one, using Math.max, and multiplies by the tick length. The nullish coalescing operator supplies ttl when max ttl is missing.

## Confetti and sparkle
Lines: 77-141

ConfettiBurst is a function component. It asks createConfettiParticles for a list of particles, seeded by the item id so the same id gives the same burst. Item positions are fractions of the container, converted to percentages. For each particle it converts the angle from degrees to radians, computes an end offset with cosine and sine, and passes it to the animation through CSS custom properties. The style object is cast to a type that adds keys starting with two dashes, written as a template literal type, so the compiler accepts custom properties.

SparkleBurst uses the hash function fxHash01 with the item id and an index to derive a position, a dot size and a delay for each dot. Array.from with a length and a mapping function builds the list. Because the values come from a hash of the id and not from a random call, the render is deterministic.

```mermaid
flowchart LR
A[FxOverlayItem] --> B[ConfettiBurst]
A --> C[SparkleBurst]
A --> D[Flash glow text]
```

## Choosing the node for an item
Lines: 142-199

OverlayFxNode switches on the item's effect, defaulting to sparkle. A confetti effect renders ConfettiBurst. A flash fills the container with a color that fades out. A streak glow uses an inset box shadow. Float text returns null if there is no message, and otherwise places the text with the float animation. A shake returns null, because the comment says the wrapper in FxOverlay applies it. The default case renders sparkles.

Each animation uses the forwards fill mode and starts at opacity zero, so a finished item stays invisible until the row is removed. The switch has a case block with braces for float-text, which scopes its local code.

## The FxOverlay component
Lines: 200-247

FxOverlay filters the items with a type predicate that checks the item exists, has a string id, and is not in world space. A type predicate, written it is FxOverlayItem, tells the compiler that the filtered array has that type. The shake item is the last shake in the list, found by copying the array, reversing it and using find.

The overlay Box is always mounted, as an invisible layer that ignores the pointer, and the comment says why: returning null would look like a blank slot to a verifier and force the consumer to mount and unmount for each burst. It also renders the style element with the keyframes.

With children, the component returns a relative wrapper holding the children in an inner Box and then the overlay. The inner Box has a key equal to the shake item id, or steady, so a new shake remounts it and replays the animation, with the duration capped at 600 milliseconds. Without children, it returns the overlay alone as a layer over the nearest positioned ancestor, and shake items do nothing.

Patterns in the renderer use this overlay for game feel and feedback. The effect mechanic that produces and expires the rows is defined elsewhere.

```mermaid
stateDiagram-v2
Idle --> Playing : new item id mounts
Playing --> Removed : ttl decay removes row
Removed --> Idle : node unmounts
```
