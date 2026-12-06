## What this file is for
Lines: 1-34
This file expands a draw-emitter node, a particle source, into plain drawable nodes. The comment says it follows rasm floor contract section 14.8: particles instantiate a template subtree, and each one is a pure function of the paint clock, the emitter's seed and the particle's index. No state is kept between frames, so the same clock and seed always give the same frame.

EmitterError is a crate-private struct with a static field name and a detail String. MAX_LIVE caps live particles at 10,000, and BURST_BASE is 1 shifted left by 40, which keeps burst particle indexes apart from stream indexes. Spec is a private struct holding the parsed settings. It has a lifetime parameter a, because position, template and over are borrowed references into the original JSON, so the Spec cannot outlive the node. err builds an EmitterError.

```mermaid
flowchart LR
A[JSON node] --> B[spec]
B --> C[Spec]
C --> D[expand]
D --> E[draw group nodes]
```

## Reading the spec
Lines: 36-117
number reads an optional finite f64 from a key. It filters out null values, turns a wrong type into an error with ok_or_else and returns Ok of None when the key is missing. pair reads a two-number array, matching a slice pattern, Some of a bracketed a and b, against the vector as a slice. A closure bad makes the error and is called as needed.

spec reads and checks everything: position with numeric x and y, a template array, a lifetime above zero, a rate of zero or more, a whole non-negative burst, a cap on live particles, a speed pair, an optional spread that defaults to a full turn, a required seed, an over object whose opacity, scale and rotate tracks are non-empty number lists, and optional gravity and startMs. Each failure names the field. The function returns a Result of Spec with the lifetime tied to the node, written as Spec with an anonymous lifetime. The seed is converted from a float through i64 into u64, so negative seeds map to a stable value.

## Pure random numbers and sampling
Lines: 119-146
local_seconds turns the epoch clock in milliseconds into seconds since the emitter's start, never below zero for the clock. mix is a splitmix-style integer hash. wrapping_add and wrapping_mul do arithmetic that wraps around instead of panicking on overflow, which is what a hash needs. unit mixes the seed, the particle index and a channel number, and divides the top 53 bits by 2 to the 53 to give a number from zero up to but not including one. Different channels give independent values for angle and speed.

sample reads a track of values for a particle's age from zero to one. With no track it returns the rest value; with one value it returns it; with more it picks the pair of neighbours and interpolates linearly. The closure at reads the value at an index, falling back to the rest value when the entry is not a number.

## Building particles and expanding
Lines: 148-189
particle computes the angle and speed from the spread and speed ranges with unit values. The position follows the usual formula, start plus direction times speed times age, plus half gravity times age squared on y. It returns a draw-group Value built with the json macro, with scale, rotate and opacity sampled from the over tracks at age over lifetime, and the template as its items.

expand is the entry point. It parses the spec with the question mark, gets the local time, and returns nothing before the start. For a rate above zero it computes the first and last index of particles that can be alive, creates each particle's age as the time minus its birth time, and keeps those with age in the half-open range from zero to the lifetime. For a burst, while the time is below the lifetime, it adds each burst particle with the time as its age. The result is a vector of Values, or the error.

```mermaid
sequenceDiagram
Mapper->>expand: node and clock
expand->>spec: read node
spec-->>expand: Spec
expand->>particle: index and age
particle-->>expand: draw group
expand-->>Mapper: list of nodes
```

## Finding emitters and when they are live
Lines: 191-252
emitters walks a node recursively through the keys props, drawables, children and items, and calls a callback on each node whose type is draw-emitter. The callback is a mutable dyn FnMut. The pattern child at Value::Object binds the whole value as well as matching its shape. has_emitter uses it with a closure that sets a flag. live_until finds the instant by which every emitter has painted its last particle: infinite while one streams, else the latest burst's start plus its lifetime; it uses then_some on the burst count and folds with Option map_or and max. any_live compares the clock to that instant, and tells a host whether it must keep redrawing.

The fixtures module, built for tests and for the test-support feature, builds an emitter node with default settings and lets a caller override keys.

## Tests and how the crate uses it
Lines: 254-378
The tests map whole scenes through from_props_mapped, defined elsewhere in the crate, and collect the rectangles drawn. They check that the same seed and clock give the same frame and a different seed another, that particles past their lifetime are gone, that over tracks interpolate opacity and scale, that gravity bends only the y path, that startMs moves the start, and that a malformed emitter is a scene error that names the field. The mapper in the canvas2d module calls expand while mapping a scene, and a host calls has_emitter, any_live and live_until to decide whether to keep painting frames.
