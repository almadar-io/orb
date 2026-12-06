## What this file is for
Lines: 1-71
This file renders the fx-overlay pattern for the Dioxus renderer: a layer of screen-space effects such as confetti, sparkles, flashes, glows, floating text and shakes, drawn with CSS animations. FxOverlayRenderer is a unit struct with an associated constant NAME.

Constants hold the default tick length, a base class that clears the box look, a six-color array for confetti and FX_OVERLAY_KEYFRAMES, a multi-line string of CSS keyframes. The keyframes string is embedded in a style element when the overlay renders, so the page needs no separate stylesheet. A const array with a fixed length is part of its type, so indexing it is bounds-checked at runtime but sized at compile time.

## The FxItem struct
Lines: 73-123
FxItem holds the fields of one effect: id, effect name, message, color, size, position, remaining life and an optional maximum life and particle count. Most fields are Option, because programs may leave them out.

from_value reads an item from a Value and returns Option of FxItem. Items in world space are skipped by returning None, since a screen overlay cannot draw them. The question mark after get_string returns None when there is no id. A let-else on the ttl logs an error with tracing::error and returns None when no numeric ttl is given. Reporting a bad item and skipping it avoids guessing a value.

life_ms computes a duration with max, left and top compute percentages with unwrap_or defaults.

```mermaid
flowchart LR
A[Value item] --> B[from_value]
B --> C[FxItem]
C --> D[life_ms]
C --> E[left and top]
```

## Deterministic randomness
Lines: 125-185
hash01 has two versions, chosen at compile time with cfg attributes. On native builds with the native feature, it calls fx_hash01 from the orbital_canvas crate and returns a number between zero and one for a seed and a salt. On other builds it returns None. Conditional compilation keeps one name with two bodies.

confetti_burst builds many particles. For each it asks for seven hashes, and a let-else on a tuple of seven Option values stops with an error log when any is missing. The hashes feed color, position, delay, angle, distance, rotation and size. Trigonometry gives the end point, and the particle style sets CSS custom properties for the animation. Using hashes of the item id instead of random numbers makes the same item always look the same, so a re-render does not change the picture.

## Other effects and the overlay node
Lines: 187-264
sparkle_burst works the same way for small dots. overlay_node matches the effect name: confetti and sparkle call their functions, flash and streak-glow draw a full-size div with an animation, float-text draws a message that floats up, shake draws nothing because the shake is applied to the children, and any other name falls back to sparkle.

Each match arm builds a style string with format! and returns an rsx div. A match that returns an Element in every arm makes the choice explicit.

```mermaid
flowchart LR
A[overlay_node] --> B[confetti_burst]
A --> C[sparkle_burst]
A --> D[flash]
A --> E[streak glow]
A --> F[1 more effect]
```

## The render method and use
Lines: 266-340
render reads the tick length, maps the items with filter_map and from_value, and finds the last shake item with rev and find. If the pattern has children, the overlay is drawn on top of them and the children shake. Otherwise only the overlay is returned.

The overlay is a div that ignores pointer events, is hidden from assistive tech with aria-hidden, and contains one Fragment per item with a key, plus the style element with the keyframes. A key made from the shake item id restarts the animation for each new shake.

The registry module registers this renderer under fx-overlay, and programs push effect items with a ttl into it as game or app events happen.
