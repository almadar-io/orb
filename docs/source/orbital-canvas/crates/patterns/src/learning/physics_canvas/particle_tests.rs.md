## What this file is for
Lines: 1-37

This is a small test file for the physics canvas, pulled in as a child test module of physics_canvas through use super::*, so it sees the parent's map function. Its subject is the packed particles prop: points are stored as bytes and drawn right after the ground.

The helper word packs a particle into four little endian bytes: x in the low bits, y shifted by twelve, and a palette index shifted by twenty four. to_le_bytes turns the u32 into a byte array, which shows how bit shifting and byte order work in Rust integers.

The first test encodes two particles with base64, builds props with a 600 by 400 scene and a 300 by 200 viewport, and maps it. It matches a slice pattern on the first two draw commands: a Clear followed by Particles with the Bytes source. The pattern binds data, radius, palette and scale by reference, and a mismatch panics with the debug output. It asserts the bytes round trip, the radius is two, and the scale is one half.

```mermaid
flowchart LR
A[word] --> B[base64 bytes]
B --> C[map]
C --> D[Clear]
C --> E[Particles]
```

## The GPU buffer test
Lines: 38-53

The second test gives a buffer handle with id 7 and device 3 and checks that the result contains a Particles command whose source is the Gpu variant with those values. The matches! macro inside an iterator any call tests the commands against a pattern. Then two control cases give both data and buffer, or neither, and expect map to return an error, which proves exactly one source is required.

## How the crate uses it
Lines: 53-53
This file is only compiled for tests. The parsing it exercises lives in the learning canvas module, and the mapping in the physics canvas mod.rs, neither of which is part of this file.
