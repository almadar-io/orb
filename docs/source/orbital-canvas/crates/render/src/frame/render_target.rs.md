## What this file is for
Lines: 1-19

This file holds the offscreen render target store of the render crate, rasm floor contract 14.7. A Target draw command paints its children into an offscreen texture, a Sprite whose texture is target colon an id paints it, and an SDF material samples it. A target is painted where it stands in the command list. A reader that resolves before its writer sees the previous frame's texture, and one after sees this frame's, which is why each target keeps two textures.

density_within is a public function. It lowers a pixel density until the longest side fits the device limit, never below one pixel per point, and treats a non finite or non positive density as one.

## Content hashing
Lines: 21-43

content_hash returns an Option of u64. It feeds a DefaultHasher with the size, the font and asset generations, the clock when the target is live or holds a live material, the version of every target its children read, and the commands. The parameter version_of is a trait object reference, dyn Fn from a string to u64, so the caller supplies how to look up versions without this function knowing the store. The question mark on an Result converted with ok makes the whole result None if hashing fails.

```mermaid
flowchart LR
A[size] --> E[content_hash]
B[commands] --> E
C[clock] --> E
D[read versions] --> E
```

## Entry and TargetStore
Lines: 45-125

TargetTexture holds a texture, its view, a serial that tells generations apart, pixel size and the size in points. It derives Clone, and wgpu handles are cheap to clone. Entry holds an array of two Option slots, the current index, the frame last painted, a hash and a version. Its textures method returns an impl Iterator, flattening the Options.

TargetStore derives Default and holds the entries by id, a frame counter, a serial, retired textures and a created counter. begin_frame destroys retired textures and uses retain to drop entries not painted in the last frame, destroying their textures. read returns the current slot. keep compares the stored hash and size, and marks the entry painted when it is unchanged so no repaint is needed.

## Writer slot flip and drop
Lines: 127-215

writer flips current with xor, so the slot written is the one earlier readers did not see. If the slot's size differs, it retires the old texture, creates a new one with RENDER_ATTACHMENT and TEXTURE_BINDING usage and stores it with a fresh serial. Otherwise it only bumps the serial and updates points. The expect on the final clone is justified by the code just above it filling the slot. painted records the hash and increments the version.

Drop is implemented explicitly because the web backend frees nothing on drop, so every texture is destroyed by hand. That shows how Drop gives deterministic cleanup.

```mermaid
stateDiagram-v2
[*] --> Writing
Writing --> Painted : painted
Painted --> Kept : same hash
Painted --> Writing : repaint flips slot
Painted --> [*] : not painted for a frame
```

## Tests and use
Lines: 217-273

The tests check density_within for fitting, shrinking and the one pixel floor, and that content_hash changes with children size, clock for live targets, and the version of a read target. They use fixtures from the base crate's targets module. The renderer, defined elsewhere, owns a TargetStore and calls begin_frame, keep, writer, painted and read.
