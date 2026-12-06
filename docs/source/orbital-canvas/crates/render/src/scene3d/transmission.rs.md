## What this file is for
Lines: 1-32
This module supports glass-like materials, the transmission and ior properties of the physical material, as three r160 draws them. Before the frame's own pass, the opaque meshes are drawn into a four-times multisampled half-float target, which is resolved and given a full mip chain. Transmissive meshes later sample that image, blurred by roughness through the mips, to fake refraction. Double-sided transmissive meshes first draw their back faces into the same target and the result is resolved and mipmapped again.

The header lists the integration steps: how lists are ordered, which shader snippet to append, which layout entries to add, and the sequence of calls on a frame: begin_opaque, end_opaque, optionally begin_back_faces and end_back_faces, then bind the view.

The imports bring in the mip tools from the sibling mipmap module through the super path, plus Arc. The constants FORMAT, SAMPLES and DEPTH name the half-float color format, the sample count of four, and the depth format.

## Targets and the Transmission struct
Lines: 33-93
Targets holds everything sized to one frame: a size tuple, a multisampled color view, a multisampled depth view, and two resolved textures, one for the opaque image and one for the back faces. Transmission holds an Arc of the device, a MipmapGenerator, a sampler, a placeholder view, an Option of Targets, and a flag that records whether back faces were drawn this frame. Option lets the targets be created lazily on first use.

The helper level0 creates a view of only mip level zero, which a pass can resolve into. Transmission::new builds a trilinear sampler, a one-texel placeholder texture for frames with no transmission, and a MipmapGenerator by cloning the Arc of the device before moving the original into the struct.

```mermaid
classDiagram
Transmission --> Targets : owns lazily
Transmission --> MipmapGenerator : builds mips
Targets --> Resolved : opaque and back
Transmission --> Sampler : trilinear
```

## Clear color and target creation
Lines: 94-155
The associated function clear_color takes a linear RGBA array and returns a wgpu Color. If the alpha is below one it substitutes white at half alpha, then it premultiplies the channels by alpha. The array destructuring in the let statement unpacks four values at once.

The private method ensure takes a mutable borrow and rebuilds the targets only when the size changes. It defines two closures, attachment and resolved. The first builds a multisampled attachment view with the given format. The second builds a single-sample texture with a full mip chain, from mip_level_count, with usages that allow rendering into it, sampling it, and copying from it. The struct literal at the end builds both closures' results into one Targets value.

## The opaque and back-face passes
Lines: 156-239
begin_opaque takes a lifetime parameter named e, tying the returned render pass to the encoder borrow. It ensures the targets exist, clears the flag for back faces, resolves into level zero of the opaque texture, clears color to the clear color and depth to one, and returns the pass for the caller to draw into. Handing back an open render pass lets the renderer draw meshes into it before it is dropped.

end_opaque generates the mip chain of the opaque texture with the generator and returns the MipmapError result. The expect calls state the order of calls and would panic if the sequence were broken.

begin_back_faces reopens the same multisampled color and depth with a load operation so the opaque content stays, sets the flag, and resolves into the second texture so the first stays readable. end_back_faces mips that second texture.

```mermaid
sequenceDiagram
participant R as Renderer
participant T as Transmission
participant M as MipmapGenerator
R->>T: begin_opaque
R->>T: end_opaque
T->>M: generate opaque mips
R->>T: begin_back_faces
R->>T: end_back_faces
```

## Views and layout entries
Lines: 240-289
opaque_view returns a view of the opaque texture with all mips. view picks the back-face texture when the flag says back faces were drawn and the opaque one otherwise, so the lit pass always samples the right image. placeholder_view and sampler return references, avoiding clones.

layout_entries is an associated function that returns two bind group layout entries, a filterable texture at the given binding and a filtering sampler at the next, exactly like the environment module's helper.

## Tests and how the crate uses it
Lines: 290-371
The tests module checks clear_color for an opaque background and for alphas of zero, half and nearly one. A GPU test clears a sixty-four by forty-eight frame, ends the opaque pass, checks seven mip levels and the format, and reads the one-texel top level back to see that it equals the clear color. It repeats the check for the back-face texture and asserts the flag changes. It uses let-else to skip when no device exists, and drop to end a pass early.

A final test compiles a probe shader appended after the lit shader to prove the transmission snippet fits beside the IBL one, using a validation error scope and block_on. The render module owns a Transmission and calls these methods each frame. The shader constants and the shared device live in other files.
