## What this file is for
Lines: 1-13
This module is the Rust twin of OrbitalVisualization.tsx. It draws the complexity of a schema as an atomic orbital: a sphere, a dumbbell, three dumbbells or a cloverleaf, with the orbital name and a complexity score below. The web version uses CSS gradients and glows; here those are stacked translucent discs drawn with radial fades. The pulse and rotate animations are declared on the packet and played by the host clock, so this file never runs a timer.

It sits in the diagram module of the patterns crate and imports the Pen, frame, tint and Motion helpers from draw, the props helper, a theme function, the Emit and MappedScene types and the packet types Easing, Keyframe and TextAlign.

## The orbital table
Lines: 15-107
Orbital is a struct with a static string name, a series number for the colour, a lobe count, a flag for a radial node and a scale. ORBITALS is a const array of seven pairs of key and Orbital, from 1s to 4f. Because every field is a constant expression, the array is built at compile time, and its length is part of the type.

orbital_for chooses a row by complexity. A match with guard arms such as c if c at most 3.0 is how Rust matches on ranges of floats, which cannot be written as patterns. The final underscore arm covers everything above 60. It returns a reference with the static lifetime into the const array.

```mermaid
flowchart LR
A[complexity] --> B[orbital_for]
B --> C[ORBITALS]
B --> D[map]
```

## Scoring and sizes
Lines: 109-137
complexity returns an explicit complexity prop if present. Otherwise it needs a schema object, and without one the score is 1. A closure named num reads an optional JSON number as f32. Pages come from a chain of get and and_then calls ending in map_or with an empty slice, so a missing list costs nothing. The score is entities times three, plus pages times two, plus traits times two, plus the section counts summed with the iterator sum. size_px maps the size names to pixel values by match.

## The map function
Lines: 139-240
map reads the theme and size and decides on the label, which adds 60 units of height. It gets a frame transform and a Pen, clears the ground and computes the score and orbital. The colour comes from a tone named for the series, built with format!. It draws a faint background glow, then matches on the lobe count: two lobes call dumbbell, up to three times if the orbital has a node; four or six lobes call cloverleaf; the default is a sphere.

Each draw is a closure that takes the pen as a parameter instead of capturing it, which avoids borrowing the pen mutably twice. When animated, pen.animated wraps the closure with a Motion, otherwise the closure runs directly. The label draws two texts. If an onClick prop is non-empty, the whole scene becomes one hit region carrying an Emit with that event. pen.finish returns the scene.

```mermaid
sequenceDiagram
participant Map
participant Pen
participant Motion
Map->>Pen: radial_fade glow
Map->>Motion: spin or pulse
Motion->>Pen: animated draw
Map->>Pen: text label
Pen->>Map: finish scene
```

## Motions and shapes
Lines: 242-384
spin builds a Motion of linear easing with two keyframes, zero to 360 degrees, and sets the resting rotation. The Keyframe uses struct update syntax with Default so only named fields are set. pulse is a 3 second ease-in-out with scale 1.05 and opacity 0.9 at the midpoint, built through a local closure named frame. format_units prints whole numbers without a decimal using fract.

sphere draws an outer glow and a shaded disc through two radial fades. dumbbell computes sine and cosine of the rotation once with sin_cos, loops over two directions and places a glow and a lobe at the rotated position, plus a small dot for the node. cloverleaf loops over the lobes, spaces them by an even angle and adds a centre dot. The colour argument is an array of four floats, which is Copy and passes by value.

## Tests and crate use
Lines: 386-589
The tests feed a KFlow schema summary that scores 20 and so draws a 3s orbital. They cover the boundaries of every complexity band, the size and label height, the difference between orbital families, the pulse period and the reduced-motion frame, rotation per period, a theme with motion disabled, and the click region. The diagram module dispatch calls map for the name orbital-visualization. Pen, Motion and the scene types are defined elsewhere.
