## What this file is for
Lines: 1-7
This file defines the stat-badge pattern for the Dioxus renderer in the Rust shell. A stat badge is a small pill that shows an optional icon, a label and a value, where the value can be drawn as a plain number, a text, or a bar of hearts.

It sits in the game molecules folder of the Dioxus renderer crate. It does not draw everything itself. It builds small pattern specs for other patterns (game-icon, icon, typography, health-bar, score-display) and hands them back to the registry to render. The unit struct StatBadgeRenderer at line 7 is the type that carries the behavior.

## Class helpers and the integer parser
Lines: 9-39
size_class and variant_class are plain functions that take a string slice and return a static string slice of Tailwind-style class names. Each is a match on the string with a wildcard arm, so an unknown size or variant quietly falls back to the medium size or the default look. Returning a borrowed static string means no allocation happens: the text lives in the binary for the whole program.

js_parse_int mimics how JavaScript's parseInt reads a number off the front of a string. It trims leading space, walks the characters with char_indices, and keeps extending the end offset while it sees ASCII digits, or a sign at index zero. It then slices the string up to that offset and parses it as f64, falling back to 0.0 through unwrap_or. Using the byte index with len_utf8 shows how Rust strings are UTF-8 and must be sliced on character boundaries.

```mermaid
flowchart LR
A[size_class] --> C[render]
B[variant_class] --> C
D[js_parse_int] --> C
```

## The renderer trait impl and its inputs
Lines: 41-81
StatBadgeRenderer implements the DioxusPatternRenderer trait. The trait is defined in the renderer module, not here. It requires pattern_name, which returns "stat-badge", and render, which takes the props Value, an optional entity Value, a DioxusView and the DioxusPatternRegistry, and returns a Dioxus Element.

Inside render, the helpers get_string_or and get_number read typed fields out of the props Value with defaults. The class string is built with cn, which joins class fragments, layered on BOX_ATOM_BASE. The value is read with Option chaining: and_then to reach into the object map and filter to drop nulls. A match on the Value enum turns an Int, a Number, or anything else into an f64, using js_parse_int on the string form for the last case. The max is filtered to drop zero so that a bar never divides by zero.

## Building the lead icon and the label
Lines: 83-119
The lead part is chosen with an if let chain. If an iconUrl or assetUrl is present, it builds a game-icon spec with pattern_spec and a list of key and Value pairs. Otherwise, if a non-empty icon name exists, it builds an icon spec and wraps the result in a span using the rsx macro. Otherwise it returns an empty rsx. All three branches produce an Element, so the types agree.

The label is a typography spec rendered as a span. Every nested piece goes through registry.render_spec, so this file reuses other renderers by name instead of calling them directly. That keeps the registry the single place where a pattern name maps to code.

## Choosing how the value is shown
Lines: 121-161
The display value is a match on a tuple of the format string and the optional max. When the format is hearts or bar and a max exists, it renders a health-bar spec. For number it renders a score-display spec, adding displayValue only when the props carry it. For text it renders typography with the value converted by to_string_value. Anything else renders nothing. Matching on a tuple with or-patterns, as in the hearts or bar arm, shows how Rust patterns can combine alternatives and bind a variable from the tuple in one arm.

```mermaid
flowchart LR
A[format and max] -->|hearts or bar| B[health-bar]
A -->|number| C[score-display]
A -->|text| D[typography]
A -->|other| E[nothing]
```

## Final markup and how the crate uses it
Lines: 163-171
The last rsx block makes one div with the merged class and the shared root attributes spread in through the dot-dot syntax, then places lead, label and display inside. shared_root_attrs comes from the registry module and carries things like ids and aria data common to all patterns.

The rest of the crate finds this renderer by registering it. The generated register file for game patterns creates a StatBadgeRenderer and passes it to registry.register, and the registry then calls render whenever a spec names stat-badge.
