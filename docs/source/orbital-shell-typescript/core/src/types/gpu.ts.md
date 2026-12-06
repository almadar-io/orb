## What this file is for
Lines: 1-10
This file has one interface, GpuBuffer, the wire shape of a sealed GPU buffer handle. The header points to orbital-core's contract/sealed.rs and rule EXEC-GPU-7. A drawable prop receives one when a program hands the canvas GPU data to draw where it lies. Only the kernel mints one, and a prop typed GpuBuffer takes a sealed handle, never a hand-built record.

```mermaid
classDiagram
GpuBuffer : id number
GpuBuffer : device number
GpuBuffer : size number
```

## The interface
Lines: 6-10
GpuBuffer has three readonly numeric members: an id, a device and a size. The readonly modifier means TypeScript will reject assignment to those members after the handle exists, which fits a value that only the kernel creates. The interface carries no buffer data. It is a handle that names data held elsewhere.

## How the crate uses it
Lines: 10-10
Pattern props typed GpuBuffer are drawn by the canvas host. The Rust sealed type that mints the handle is defined in the kernel and is not part of this file.
