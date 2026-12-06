## What this file is for
Lines: 1-14
This module keeps the gpu objects a canvas may draw from: every live buffer and texture, process-wide, keyed by handle id. Ids are unique across every GpuHost in the process, so a handle in a drawable, shaped as id and device, names exactly one object. The renderer checks it is live and on the named device before binding it.

A static AtomicU64 named NEXT starts at one, and next_id uses fetch_add with relaxed ordering. An atomic is a number that threads can bump without a lock, and relaxed ordering is enough because only uniqueness matters.

## The live registry
Lines: 15-81
The public enum DrawableGpu has two variants, Buffer and Texture, each holding the wgpu handle and its descriptive fields. It derives Clone and Debug, and cloning a wgpu handle is cheap. The private struct Live pairs the owning device id with the object.

LIVE is a static Mutex of an Option of a HashMap, because a HashMap cannot be built in a const context and so starts as None. The function live locks it and recovers from poisoning. The function register takes an id, a device and a reference to an Object, defined in the parent module, and a match copies buffers and textures into DrawableGpu values. Other kinds hit the arm that returns early. It uses get_or_insert_with to create the map on first use. The function unregister removes an id.

```mermaid
flowchart LR
A[Object] --> B[register]
B --> C[LIVE map]
D[unregister] --> C
E[resolve] --> C
```

## Errors and resolving a handle
Lines: 82-113
DrawableGpuError is an enum with NotLive and WrongDevice variants, each carrying fields. It derives Debug, Clone, PartialEq and Eq, and a Display implementation writes a message per variant with the write macro.

The function resolve takes an id and a device and returns a Result. It locks the registry, finds the entry through an Option chain with and_then and ok_or, and compares the device. If the device matches, a cloned DrawableGpu is returned, otherwise WrongDevice.

```mermaid
classDiagram
DrawableGpuError <|-- NotLive
DrawableGpuError <|-- WrongDevice
```

In the crate, the GpuHost insert method in the parent module calls next_id and register, and release and close_device call unregister. The frame renderer, defined elsewhere, calls resolve to bind a handle a program put in a drawable.
