## The scene-to-viewport transform
Lines: 1-24
This tiny file defines Xf, the transform that mappers use when they draw a scene into a host viewport. The doc comment explains it: scene units are scaled by a factor s and then shifted by an offset of ox and oy, so the scene is fitted to the viewport and centered.

Xf is a struct with three public f32 fields. It derives Debug, Copy, Clone and PartialEq. Deriving Copy means a value is duplicated on assignment instead of moved, which suits a small bag of three numbers that is passed around constantly.

The impl block has two methods. The associated function identity takes no self and returns a transform with scale one and zero offsets, a common constructor pattern in Rust. The method p borrows self and maps a scene point to the packet point with offset plus coordinate times scale, returning a tuple of two f32.

```mermaid
flowchart LR
A[Scene point] --> B[Xf p]
C[s ox oy] --> B
B --> D[Viewport point]
```

The rest of the crate reaches this through the transform module declared in the crate root. The file does not say which mappers use it, so those callers are defined elsewhere.
