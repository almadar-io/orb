## What this file is for
Lines: 1-16
This module answers two questions about render patterns: is a pattern a canvas draw-host, and is it a drawable. The answers come from the installed pattern registry, read through the language_data module, using flags on each pattern entry rather than a list of names. A draw-host declares a slot for drawable nodes, and a drawable is a neutral scene descriptor grounded in the core scene position type.

It lives in orbital-core because two sibling crates need it: the compiler's render-ui validator, which accepts children on a draw-host and checks that each child is drawable, and the client render probe, which exempts a draw-host's painted children from renderer coverage. Their only shared upstream is this crate. The file imports from_json_str, HashSet and the crate's own LazyLock.

## Building the sets once
Lines: 17-49
flagged takes a flag name and returns a HashSet of the pattern names whose entry has that flag set to true. It parses the patterns JSON that language_data_after_preflight returns, and panics with a message if it is not JSON. It walks the patterns object using as_object, then into_iter and flatten, which treats the Option as zero or one items, then filter and map and collect.

PATTERN_DRAW_HOST and PATTERN_DRAWABLE are statics of type LazyLock of a HashSet of Strings. A LazyLock runs its closure the first time it is read, and keeps the result for the life of the program, so the registry is parsed at most once per flag. is_draw_host and is_drawable check membership with contains and take a str, which works because String can be looked up by a borrowed str.

```mermaid
flowchart LR
A[flagged] --> B[PATTERN_DRAW_HOST]
A --> C[PATTERN_DRAWABLE]
B --> D[is_draw_host]
C --> E[is_drawable]
```

## Tests and how the crate uses it
Lines: 51-67
The tests check real pattern names from the installed registry: canvas-2d is both a draw-host and a drawable, learning-canvas is a draw-host only, and draw-sprite is a drawable only. A control shows that an ordinary button and an unknown name are neither.

The compiler validator and the client render probe, both defined outside this file, call is_draw_host and is_drawable.

```mermaid
flowchart LR
A[Registry flags] --> B[drawable.rs]
B --> C[Compiler validator]
B --> D[Render probe]
```
