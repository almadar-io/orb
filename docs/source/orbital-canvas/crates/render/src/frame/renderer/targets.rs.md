## What this file is for
Lines: 1-4

This tiny child module of the frame renderer paints render targets where they stand in the command list. It imports the parent's names with use super::star and adds one method to SharedDeviceRenderer, which is defined in the parent.

## Painting a target
Lines: 5-57

paint_target takes the target id, its size in points, the pass density, a live flag, its child commands and the parent packet. It reads the device's maximum texture size and lowers the density with density_within from the render_target module, then computes the pixel size by rounding. If the size still exceeds the limit it logs a warning and returns, rather than failing.

It builds a closure named versions that borrows the target store, and passes it to content_hash as a trait object reference. A let else returns early when the commands cannot be hashed. Then keep decides whether the target already holds this hash and size, and if so nothing is repainted. Otherwise writer returns the texture slot to paint into, a child GameRenderPacket is built with struct update syntax from Default, and render_packet_to_texture is called recursively on it, which works because the parent counts render_depth. Finally painted records the hash and bumps the version.

```mermaid
sequenceDiagram
participant R as renderer
participant S as TargetStore
R->>S: keep id and hash
S->>R: false
R->>S: writer
R->>R: render child packet
R->>S: painted
```

The parent module, defined elsewhere, calls paint_target when it meets a Target command, and reads the result when a Sprite names target colon an id.
