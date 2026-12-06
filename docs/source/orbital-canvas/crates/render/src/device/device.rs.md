## What this file is for
Lines: 1-24
This file owns the one process-wide wgpu device. Canvas painting and the gpu answerer share it, so there is a single device and queue per process. It sits in the render crate and brings in the crate's RendererError and Result, and Arc, Mutex and MutexGuard from the standard library.

SharedDevice is a Clone struct holding an optional wgpu Instance, an optional Adapter, an Arc of Device, an Arc of Queue, and the Features the device was opened with. The instance and adapter are None when a host registered a device it already owned, such as the desktop window. Arc is a reference-counted pointer, so cloning a SharedDevice clones handles and not the GPU resource.

The slot is a static: SLOT is a Mutex holding an Option of SharedDevice, initialized with a const Mutex::new. A static Mutex is the usual way to hold global mutable state safely. The private function slot locks it and handles poisoning: unwrap_or_else with into_inner takes the data even if a thread panicked while holding the lock.

```mermaid
flowchart LR
A[SLOT] --> B[slot guard]
B --> C[SharedDevice]
C --> D[Device]
C --> E[Queue]
```

## Opening a device
Lines: 25-85
The function wanted_features intersects what the adapter supports with the three features canvas asks for, using the bitwise and and or operators on wgpu Features bit flags. The function new_instance picks backends by target: on wasm32 only the browser WebGPU, elsewhere all, using cfg attributes on let statements so only one compiles.

The async function open_async requests an adapter with high performance, the optional compatible surface, and no fallback adapter. It maps a failure to RendererError::NoAdapter with map_err. It then requests a device with the wanted features, downlevel default limits raised to the adapter's resolution, and performance memory hints, and maps a failure to DeviceRequestFailed. It returns a SharedDevice. The synchronous open wraps it with pollster::block_on, which runs a future to completion on the calling thread.

## Registering and sharing
Lines: 86-144
The function register_device lets a host hand the slot a device it owns. It locks, returns an error if the slot is taken, and otherwise stores a SharedDevice with no instance or adapter. The function shared_device, compiled only off wasm, blocks on shared_device_async, and the async version returns the existing clone if there is one or opens a new device on a fresh instance. Using get_or_insert on the guard means two racing callers end with one device.

The function instance_for_surface takes a closure bound FnOnce, and returns the slot's instance if it is open, or calls the closure for a fresh one. This matters because a surface must be created on the same instance as the adapter. The function acquire reuses the slot, or opens on the given instance and surface and stores the result. The slot outlives the Canvas so mobile surface recreation keeps it.

```mermaid
stateDiagram-v2
[*] --> Empty
Empty --> Open : acquire
Empty --> Registered : register_device
Open --> Open : acquire
Registered --> Registered : acquire
```

## Tests and how the crate uses it
Lines: 145-168
The one test is compiled when testing and not on wasm. It tries shared_device and, with a let-else, prints a note and returns when no GPU adapter exists, so the test skips instead of failing on a machine with no GPU. Otherwise it calls instance_for_surface with a closure that sets a flag and asserts the closure ran only when the slot has no instance.

Elsewhere in the render crate, the canvas and the gpu code, defined in other files, call acquire, shared_device and register_device to get the device, and error.rs supplies the RendererError values returned here.
