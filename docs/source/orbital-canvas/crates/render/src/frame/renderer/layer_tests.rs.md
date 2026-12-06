## What this file is for
Lines: 1-115

This is a test only child module of the frame renderer. It checks, on a real GPU, the layered features: backdrop blur, saturate and tint, materials that read what is behind, and render targets. Each test renders a small packet into a texture and reads pixels back.

It imports the renderer and px helpers from the sibling svg_sprite_tests module and the parent's names with use super::star. Colour constants and small builder functions follow: quad makes a Quad command, sdf makes an Sdf rectangle with every field spelled out, glass wraps an sdf shape in an SdfBackdrop command, frame builds a 64 by 64 packet with Default filling the rest, and halves paints a white left half and a black right half. The function draw creates a target texture, calls render_packet_to_texture and reads the texture back, returning Option so a machine with no GPU quietly skips. at reads one pixel, and material builds an SdfMaterial with WGSL and target ids.

```mermaid
flowchart LR
A[frame] --> B[draw]
B --> C[render_packet_to_texture]
C --> D[copy_texture_to_rgba]
D --> E[at pixel]
```

## Backdrop tests
Lines: 117-289

Every test starts with a let else on renderer(), returning early when no GPU adapter exists, which is how the suite stays green on headless machines. The first test checks the glass blurs the hard white and black edge inside the shape only, and keeps a control with a plain shape that leaves the edge sharp. The second checks that only what was painted before the glass is blurred. The third varies saturate and tint: zero saturate gives grey, an opaque tint covers the backdrop, a half tint mixes. A closure with takes parameters and builds a command list, which shows closures used as test builders. The fourth test shows a material reading the pixel behind through the Pixel behind field, and being zero without a backdrop.

## Render target tests
Lines: 291-560

target and reader build a Target command and a Sprite that names target colon an id. The tests check that a target paints nothing alone and a sprite paints it, that a reader before its writer sees the previous frame while one after sees the new one, and that unchanged children keep the texture while changed children repaint. Another test checks that a material samples its target as target_a, with controls for no target and an unknown id. A density test reads the TargetStore directly and expects a sixteen point target on a two times pass to hold 32 pixels. The last test uses split_target and right_half_reader to show a sprite src rect is read in the target's own units at any density. Controls appear in nearly every test, a pattern that proves a test could fail.

This file is compiled only under cfg test from the parent module and is not used by the rest of the crate.
