## What this file is for
Lines: 1-16
This file renders the hstack pattern, a horizontal stack of children. It does no layout of its own. It is a thin wrapper that forces the direction of the stack pattern to horizontal and hands over to StackRenderer in the sibling module. HStackRenderer is a unit struct with an associated NAME constant set to hstack.

## Delegating to the stack
Lines: 17-39
The trait implementation returns NAME as the pattern name. In render, a let else returns an empty element if the props are not an object. Otherwise the object is cloned into a mutable map, a direction field is inserted with the value horizontal, and the map is wrapped back into a Value::Object.

The last line calls super::stack::StackRenderer.render with that Value, no entity, the same view and the same registry. StackRenderer is a unit struct, so naming it creates a value. super refers to the parent module, so the path reaches a sibling file. This is code reuse by calling another renderer's method directly, without going through the registry.

```mermaid
flowchart LR
A[HStackRenderer] -->|direction horizontal| B[StackRenderer]
```

The registry, defined elsewhere, holds HStackRenderer under the name hstack.
