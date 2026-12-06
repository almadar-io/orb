## What this file is for
Lines: 1-6
This small module holds the error scopes and the waiting that every gpu operation touching the device shares. It imports the Receiver from the sibling signal module and the helpers invalid and io_error from the gpu parent, plus the OsError type from orbital_core_base.

## Scoped errors
Lines: 7-29
A static Mutex named SCOPE guards a unit value. Its comment explains why: wgpu 26 error scopes belong to the device, and every program shares the one device, so without a lock one program's scope would pop another's error.

The generic async function scoped takes a device and a closure of type FnOnce returning T, and returns a Result of T or OsError. The impl FnOnce bound means the closure is called at most once and may move values out of its environment. It takes the lock, pushes an out-of-memory scope and then a validation scope, runs the closure, and pops both, awaiting each. A validation error maps to an invalid error and a memory error maps to an io error. Otherwise the closure's value is returned. The error becomes the answer instead of reaching the device's panicking uncaptured-error handler. The guard bound to an underscore name lives until the function ends, so the lock is held across the await points.

```mermaid
sequenceDiagram
participant C as Caller
participant S as scoped
participant D as Device
C->>S: closure
S->>D: push scopes
S->>D: run closure
S->>D: pop scopes
S->>C: Result
```

## Driving the device
Lines: 30-56
The function drive lets the device run its callbacks until a Receiver settles. On native targets, selected by cfg not wasm32, it loops: poll the device without blocking, return when the receiver is settled, otherwise sleep and double the pause from 20 microseconds up to 500, using min. The comment explains that a blocking poll notices finished work about 1.5 ms late on Metal, so polling and short sleeps are faster.

On wasm32 the function does nothing and returns Ok, since the browser event loop runs callbacks by itself. The let underscore binding discards the unused arguments. Two cfg blocks with opposite conditions make one function with two bodies.

```mermaid
stateDiagram-v2
[*] --> Polling
Polling --> Sleeping : not settled
Sleeping --> Polling : pause doubles
Polling --> [*] : settled
```

In the crate, the create file wraps each wgpu creation call in scoped. The submit file, defined elsewhere, uses scoped and drive when it waits for a queue and for buffer reads.
