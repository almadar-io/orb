## What this file is for
Lines: 1-13
This file creates devices, resources, shaders, pipelines and bind groups for the gpu operator host. Every function is a method on GpuHost, whose type and the argument helpers arg, as_id, field, record and the rest are defined in the parent gpu module. Creation calls are wrapped in the scoped function from the io module, and names come from the names module.

## Reporting limits
Lines: 14-93
The function limits_record turns wgpu Limits into a record Value keyed by contract names such as maxTextureDimension2d. Most fields are u32 and convert with into, which is lossless widening into i64. maxBufferSize is a u64, so a closure named big uses try_from and returns an error if it does not fit, which is checked conversion instead of a silent cast.

## Opening a device
Lines: 94-129
The async method device_open reads a description record. A powerPreference is validated against two names but not applied, because the process holds one device. It opens the shared device, then checks each requested feature name against the FEATURES table. An unknown name is invalid and a feature the adapter lacks is unsupported. It then lists the features the device does have, inserts a device handle and replies with the device id, the features and the limits.

Errors flow through the question mark operator, which returns early from a function that returns Reply.

```mermaid
sequenceDiagram
participant P as Program
participant H as GpuHost
participant D as Shared device
P->>H: device open
H->>D: open shared
D->>H: features and limits
H->>P: device id record
```

## Buffers, textures, samplers and queries
Lines: 130-292
The method buffer_create reads size and usage, refuses a zero size, converts the usage names with flags and creates the buffer inside scoped. The closure passed to scoped captures the device by reference. The method texture_create reads width, height and optional depth and mips, using map, transpose and unwrap_or to default an optional field while still propagating a parse error. Transpose turns an Option of a Result into a Result of an Option. Depth above one picks a 3D dimension.

The method sampler_create matches the filter and address names to wgpu enums, with the default arms written as None or a name in one pattern. The method query_create requires the timestamp feature. Each method stores the new object in the table and replies with its id.

## Shaders and pipelines
Lines: 293-401
The method shader_create builds a WGSL module in scoped. Compile errors become invalid answers through the scope. The method pipeline_create reads a kind, a shader, an entry and optional fragment and target formats. Target names are mapped with collect into a Result of a Vec. The kind selects compute or render. A compute pipeline may not name a fragment or targets. A render pipeline must name a fragment together with at least one target, which the code checks by comparing two booleans for equality. The pipelines are created with no explicit layout, so wgpu derives it from the shader.

## Bind groups
Lines: 402-501
The method bind_group_create defines a local enum Resource with Buffer, View and Sampler variants. It fetches the pipeline, then loops over the entries and insists each names exactly one of buffer, texture or sampler. Each id is resolved with owned, which also proves the object is on the same device, and a texture is turned into a default view. Offsets default to zero and a size must be non-zero, using NonZeroU64 so that the type itself rules out zero.

Inside scoped, the pipeline's bind group layout for the group index is fetched and a second pass maps resources to wgpu entries that borrow them. The result is inserted as a bind group object. The submit file uses these handles in its commands, and the tests file exercises each method.
