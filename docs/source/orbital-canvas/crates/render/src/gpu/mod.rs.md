## What this file is for
Lines: 1-28
This is the root of the gpu module, the answerer for the gpu operators: a handle table over the one shared wgpu device, which the device module defines. The doc comment explains the contract. The kernel hands handles as plain ids and has already checked grants and budget, but this module checks every id and shape again and answers a typed OsError. The core is async so a browser host can await it, and the native GpuAnswerer drives the same code with pollster. It also lists the vocabularies and the copy rules.

Seven child modules are declared: create, drawable as pub, io, names, signal, submit, and tests under cfg test. The use lines import the shared device, the GpuAnswerer trait only on non-wasm targets, and the core value and error types.

## Error and value helpers
Lines: 29-110
The type alias Reply is a Result of Value or OsError. Four constructors invalid, closed, io_error and unsupported build an OsError of a given kind, each taking impl Into of String, so callers may pass a str or a String. The function record builds an object Value from an array of key and value pairs, using a const generic N so the array length is part of the type.

The functions id_value, arg, as_id, as_u64, as_u32, object, field, required, text and list read an argument and convert it with a precise error. Many return references tied to the input through the lifetime a, which lets them hand back a view without copying. The field helper treats null as missing.

```mermaid
flowchart LR
A[args slice] --> B[arg]
B --> C[as_id]
B --> D[object]
D --> E[field]
D --> F[required]
```

## The handle table types
Lines: 111-165
The enum Pipe holds a compute or render pipeline. The enum Object has a variant per thing a handle can name: Device, Buffer, Texture, Sampler, QuerySet, Shader, Pipeline and BindGroup. Entry pairs an object with the id of its owning device. Table keeps a HashMap of entries and a HashSet of retired ids, so a used but released id answers closed rather than invalid.

GpuHost holds the Table, the shared device and a staging buffer, each behind its own Mutex. Default delegates to new.

## Locking, lookup and ownership
Lines: 166-288
The method new builds empty state. The methods take_staging and keep_staging manage the reusable map-read buffer. Taking removes it from the slot, so concurrent reads never share one, and keeping puts back the larger of two, using is_none_or. A private table method locks and recovers from poisoning.

The method insert gets an id from drawable next_id, registers drawable objects and stores the entry. The generic method fetch takes a closure of type FnOnce that picks what it needs from an Entry, and returns the picked value with the owner device, or an error that distinguishes closed from invalid. The method owned adds a check that the object belongs to a given device. The method context finds the shared device behind a device handle, and open_shared opens it once, awaiting shared_device_async and storing it with get_or_insert so racing callers agree.

## Closing and releasing
Lines: 289-357
The method close_device collects every entry on the device, removes them, adds their ids to the retired set, unregisters drawables and drops the staging buffer. The method release removes one handle. A device cannot be released that way. For a buffer or texture it also calls destroy to free the GPU memory. The method close_all does the same for everything, at host teardown.

## Dispatch and the native answerer
Lines: 358-398
The async method answer_async matches on the OsOp and sends each gpu operation to its method, such as device_open, buffer_create or submit. Close and release are handled in place and answer an empty record, and any other op is an unsupported error that names it. The impl of GpuAnswerer for GpuHost is compiled only off wasm. Its answer method uses pollster block_on on answer_async, and close_all forwards to the inherent method. The create and submit files add the per operation methods, and the tests file drives the whole thing.
