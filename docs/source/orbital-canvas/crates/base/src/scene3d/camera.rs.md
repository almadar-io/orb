## What this file is for
Lines: 1-6
This small file holds the camera's matrices for the 3D scene. It imports the Projection enum and the Scene3D struct from the model module next to it, and Mat4 and Vec3 from the glam math crate. The only item in the file is one public function, view_projection.

## The view_projection function
Lines: 6-20
view_projection takes a shared reference to a Scene3D and an aspect ratio, width over height, as an f32, and returns a Mat4. Borrowing the scene means the function reads it without taking ownership. It binds c to the scene's camera, then builds a view matrix with Mat4::look_at_rh from the eye, target and up arrays, each converted into a Vec3 with the From trait.

Then it matches on the Projection enum. A Perspective variant carries fov_y_degrees, which is converted to radians and passed with the aspect, near and far values to perspective_rh. An Orthographic variant carries a height; half the height and half the height times aspect give the box edges for orthographic_rh. The match must cover every variant, so adding a variant forces this function to change. The result is projection multiplied by view, so a point is moved into the camera first and then projected.

```mermaid
flowchart LR
A[Scene3D camera] --> B[look at]
A --> C[Projection]
B --> D[view projection]
C --> D
```

## How the crate uses it
Lines: 1-20
The parent module re-exports this function from the scene3d module root, so callers use scene3d::view_projection. The view module and the tessellation code, defined elsewhere, can use it to turn scene positions into screen space.
