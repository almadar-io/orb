## What this file is for
Lines: 1-22
This file defines Canvas, the thing a host embeds. It owns the wgpu instance, an optional surface, the lazily created device resources, two painters and a SceneHost. The struct fields are pub(crate), so other modules of the crate reach them but outside users do not.

The surface has type wgpu::Surface with a static lifetime, meaning it owns what it needs and does not borrow from a local value.

```mermaid
classDiagram
Canvas --> SceneHost : host
Canvas --> DeviceResources : device_resources
Canvas --> SharedDeviceRenderer : shared
Canvas --> Surface : surface
```

## Constructors and the frame loop
Lines: 24-96
new_headless builds a wgpu Instance for all backends and a Canvas with no surface and no device yet. new_with_surface takes an instance and a surface together, because the surface must not outlive its instance. A cfg_attr line allows dead code when the target is not Android or iOS, where the platform modules call it.

render refreshes assets, clears the input queue, and asks for a frame packet. When a surface exists it draws to it. Without a surface it does nothing, so headless callers use render_packet_to_rgba. resize sets the viewport and reconfigures the surface when present, using the question mark operator to pass errors up.

## Deref to the scene host
Lines: 98-109
Canvas implements Deref and DerefMut with Target equal to SceneHost. This is how method calls like set_viewport or frame_packet on a Canvas reach the host without being written again. Deref coercion is the language idea: a method not found on the type is looked up on the target.

## Device resources and the surface
Lines: 111-207
ensure_device_resources creates the adapter, device and queue once, on first use, through crate::device::acquire. It picks the surface format: the first format that is not sRGB, since packet colors are already sRGB-encoded and an sRGB target would encode them twice. With no surface it uses Rgba8Unorm. It returns a reference tied to self, and a match on a pair of Options covers the three cases, with an error when a surface has no adapter.

configure_surface builds a SurfaceConfiguration with Fifo presentation. render_to_surface acquires the current texture, creates the shared renderer on first use with get_or_insert_with, draws the packet and presents the frame.

```mermaid
sequenceDiagram
participant C as Canvas
participant D as device acquire
participant S as Surface
C->>D: acquire
D-->>C: device and queue
C->>S: configure
C->>S: get_current_texture
C->>S: present
```

## Readback and use in the crate
Lines: 209-229
render_packet_to_rgba clones the device and queue, takes the viewport size (the packet size when no viewport is known), and builds a second painter fixed to Rgba8Unorm. It runs the async render to completion with pollster::block_on and returns the pixels as a Vec of bytes in top-to-bottom order.

The audit module uses this for contrast checks, the platform modules for Android and iOS create Canvas with a surface, and the C API holds a Canvas behind its handles.
