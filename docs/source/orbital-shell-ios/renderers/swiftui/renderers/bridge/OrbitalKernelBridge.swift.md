## What this file is for
Lines: 1-141
This file is the Swift side of the bridge to the Rust kernel that runs inside the iOS app. It sits in the bridge folder of the SwiftUI renderers. The header comment says the kernel is the orbital-core runtime kernel, reached through C functions exported by the orbital-ffi crate and linked as the same static library the game bridge uses.

Each binding is a Swift function declaration with the attribute silgen_name, which maps the Swift name to the symbol of an extern C function with no mangling. There is no body, because the Rust library supplies it. The parameters are optional unsafe pointers to C characters, which is how Swift sees a C string, and the return type is often an unsafe mutable pointer that the caller must free with orbital_kernel_free_string. The kernel instance itself is an opaque pointer, named by the typealias OrbitalKernelHandleRef. The functions cover init, dispatch, applying a server response, restore, tick, frame, pause and resume, state, snapshot, resolving rows, theme mode, on-screen reporting, seed, mount, remount, last error and free.

```mermaid
flowchart LR
A[Swift code] --> B[OrbitalKernel]
B --> C[silgen bindings]
C --> D[orbital-ffi]
D --> E[RuntimeKernel]
```

## Wire models and the frame view
Lines: 142-208
The wire types come from a generated file, KernelWire.swift, produced from orbital-core. This file only gives short names to the ones the host uses with typealias, and adds two extensions: KernelTupleStringString gets trait and event accessors over its first and second values, and KernelFrameDelta gets isSnapshot, true when the delta starts at version 0 with a leading clear operation.

KernelFrameView is a struct holding the session, the version and a dictionary of frames. Its apply method is mutating, which is how a value type changes its own stored properties. It first checks the delta's session and version and returns an Outcome enum value: applied, stale or gap. Then it loops over the operations. A switch on the operation name handles clear, del, put and set, and the set case merges the new fields into the existing row with a merge closure that prefers the new value. The comment says the kernel owns reconciliation; this only applies operations at the version they start from.

```mermaid
stateDiagram-v2
[*] --> Painted
Painted --> Painted : applied
Painted --> Painted : stale ignored
Painted --> NeedsSnapshot : gap
NeedsSnapshot --> Painted : snapshot
```

## Errors and decoding
Lines: 210-259
KernelResolvedTheme is a Decodable struct that mirrors the kernel's resolved theme, with tokens decoded through a generated type defined elsewhere. KernelWireError is an enum with two cases, native for a message from the kernel and decode for a type name plus a DecodingError. It adopts CustomStringConvertible and a switch builds the description.

The private generic function decodeWire takes a type that must conform to Decodable. It tries to decode the data as that type. If decoding fails, it tries a second decode as KernelErrorWire, a private struct with an error string, so a kernel-reported error becomes a native error and anything else becomes a decode error. This is Swift's do and catch with a pattern in the catch clause. KernelFrameOutcome is an enum with idle, fired and failed cases, and KernelRowPage holds rows and a total.

## The OrbitalKernel class
Lines: 261-346
OrbitalKernel is a final class that owns one handle. Its initializer is failable, written init with a question mark, so it returns nil when the native init fails. It uses nested withCString closures to pass two Swift strings as temporary C pointers. The deinit calls orbital_kernel_destroy, so ownership of the Rust allocation follows the lifetime of the Swift object, similar to Drop in Rust.

initError and installLanguage read native strings and use defer to free the pointer however the function exits. lastError does the same. The private consume method turns a returned pointer into Data, throwing the kernel's last error when the pointer is nil, and frees the native string with defer. dispatch passes the trait, event, optional entity id and optional payload through nested closures and decodes a KernelDispatchResult. framesSince, applyServerResponse and restore follow the same shape: encode arguments to JSON, call, consume, decode.

```mermaid
sequenceDiagram
participant S as Swift caller
participant K as OrbitalKernel
participant R as Rust kernel
S->>K: dispatch
K->>R: orbital_kernel_dispatch
R->>K: JSON string
K->>S: KernelDispatchResult
```

## Ticks, state, rows, theme and mounting
Lines: 361-480
tick runs a named tick for a trait. frame runs one host frame of the native tick clock with a millisecond timestamp, and returns idle when the pointer is nil, fired when decoding works and failed otherwise. framePause and frameResume stop and restart the clock, and tickCount is a computed property that converts an Int32 to Int.

state returns the trait's current state or nil for an empty string. snapshot returns a tuple of states, theme, canvas theme and motion, decoded through a struct declared inside the function. resolveRows asks the kernel for the rows a row-set reference names. resolvingRowSets is recursive: it switches on the AnyCodable case, replaces a dictionary marked with the row-set key by an array of rows, and maps over other dictionaries and arrays. A reference that cannot be resolved throws and never becomes an empty list. setThemeMode, setTraitOnScreen, seed, remount and mount are thin wrappers. The private generic helper withOptionalCString fills the gap that Swift has no withCString on an optional string, and passes nil through.

## The frame loop and how the app uses it
Lines: 482-514
OrbitalFrameLoop is a final class that inherits from NSObject, which is required for the objc selector used by CADisplayLink. It holds an optional link and an escaping closure called with a millisecond timestamp. start creates the display link, adds it to the main run loop in the common modes and keeps it. stop and deinit invalidate it. The step method is marked objc and private and converts the link's timestamp to milliseconds, clamped at zero.

The comment says the clock itself lives in Rust, and the host only decides when frames run, in the foreground. The view models and the game bridge that call these types are defined elsewhere in the bridge and the generated code.
