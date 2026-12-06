## What this file is for
Lines: 1-13
This file handles writes, command submission and readback for the gpu operator host. It adds methods to GpuHost, whose type and helper functions are defined in the parent gpu module, and it reuses scoped and drive from the io module and signal from the signal module.

A constant ROW_ALIGN takes wgpu COPY_BYTES_PER_ROW_ALIGNMENT, the 256 byte row rule for texture and buffer copies.

## Endpoints and commands
Lines: 14-96
Two private enums describe parsed input. Endpoint is a buffer or a texture with their sizes. Cmd has one variant per kind of work: Compute, Render, BufferToBuffer, BufferToTexture, TextureToBuffer, TextureToTexture, Clear, Stamp, WriteBuffer, WriteTexture and Read. Each variant is a struct-like enum variant that owns its wgpu handles, so a parsed command carries everything it needs. The Read variant has a direct flag, documented as true for a map-read buffer that is mapped after the whole list instead of copied out in place.

Parsing into an enum first and executing later separates validation from encoding. Any bad input fails before the device is touched.

```mermaid
classDiagram
Cmd <|-- Compute
Cmd <|-- Render
Cmd <|-- WriteBuffer
Cmd <|-- Read
Cmd <|-- Copies
```

## Small helpers
Lines: 97-161
The method writes on Cmd returns true when a command can change a given buffer. Its match arm joins four patterns with the or pipe and binds the same name to in each, a feature of or patterns that requires every alternative to bind the same names with the same types.

Helper functions follow. bytes_of returns the raw bytes of a Value, defaulting to an empty slice. align rounds up using div_ceil. extent builds an Extent3d. row_bytes asks the format for its texel size and multiplies with checked_mul, so overflow becomes an error rather than a wrap. aligned_row also demands a multiple of ROW_ALIGN. zero_offset and optional_size_equals reject offsets and sizes that do not apply to a texture side. All return Result with OsError.

## Parsing a command
Lines: 162-360
The method endpoint looks up a handle with owned and a closure that picks buffer or texture. The method bind_groups maps a list of ids to pairs of slot and group, and collect into a Result turns a list of results into one result.

The method parse_command takes one record that must hold exactly one key and matches on that key. Compute reads the pipeline, bind groups and a three element dispatch, using a slice pattern with let else to take x, y and z. Render adds the target texture, vertex and instance counts and an optional clear colour of four numbers. Read validates the range with checked_add and the alignment rules for direct and copied reads. Clear and timestamp check their own limits, and timestamp refuses a device without the feature. Unknown keys give an invalid error.

## Copies and writes
Lines: 361-537
The method parse_copy matches on a pair of endpoints. Buffer to buffer defaults the size to the rest of the source and checks both ends fit with a closure named fits. The three texture cases require a zero offset on the texture side, a row that meets the alignment, and a size equal to the whole texture. Texture to texture refuses a size field. The match is exhaustive over the four combinations, so the compiler proves every case is handled.

The method parse_write requires data and views it as bytes, cloning only when the value is not already bytes. It then matches on whether a buffer or a texture was named, accepting exactly one. A buffer write checks the range and 4 byte alignment, and a texture write must carry the whole texture.

## Submitting a list of commands
Lines: 538-665
The async method submit parses every command with collect into a Result, rejects an empty list, and rejects a list where a later command writes a buffer that an earlier direct read will map afterward. It then plans two staging areas. A map over the commands with a closure that mutates two counters assigns each write an offset in one upload buffer and each copied read an offset in one readback buffer, giving a vector of slots.

Inside scoped, the closure creates the upload buffer mapped at creation, copies each write's bytes in, row by row with padding for textures, and unmaps it. It then makes a command encoder, and a match over the commands starts to encode them.

```mermaid
flowchart LR
A[Value list] --> B[parse_command]
B --> C[Cmd list]
C --> D[Plan slots]
D --> E[Encode]
E --> F[Queue submit]
```

## Encoding each command
Lines: 666-813
The rest of the match turns each Cmd into encoder calls. Writes become buffer to buffer or buffer to texture copies from the upload buffer. Copied reads copy into the staging buffer at their slot. Compute opens a compute pass, sets the pipeline and groups and dispatches workgroups. Render opens a render pass whose load operation is Clear when a colour was given and Load otherwise, using map_or, then draws. The remaining arms call the matching copy, clear or write_timestamp method. After the loop the encoder is finished and submitted with a one item iterator.

## Reading results back
Lines: 814-897
After submission, direct buffers are merged so each is mapped once over the smallest range covering all its reads. If nothing needs mapping, a signal pair is made and on_submitted_work_done sends on it, then drive and an await wait for the queue. Otherwise every mapping starts with map_async and a callback that sends on its own Sender, and each receiver is driven and awaited. An accumulator named mapped keeps the first error with and, but every success is remembered in held so it can be unmapped.

The results are built by filter_map over the commands, copying each mapped range into a bytes Value, then the held buffers are unmapped and the staging buffer is returned to the host with keep_staging. The reply is a record holding the reads array. The answer_async method in the parent module calls submit for the gpu submit operation.

```mermaid
sequenceDiagram
participant H as GpuHost
participant Q as Queue
participant S as Staging buffer
H->>Q: submit encoder
H->>S: map_async
S->>H: signal sent
H->>H: copy ranges to bytes
```
