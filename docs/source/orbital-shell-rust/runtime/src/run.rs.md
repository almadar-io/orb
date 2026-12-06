## What this file is for
Lines: 1-18
This file runs a booted program until it ends. Its doc comment says it dispatches the kernel's boot mounts, holds while an open keyed call exists, and stops cleanly on SIGINT or SIGTERM. The orb run command and the generated Rust app share this body. It sits in the runtime crate of the Rust shell.

It imports Host and HostError from the parent module and re-exports ProtocolSide from orbital_core with pub use. RUN_ENTITY is a public constant equal to the kernel's RUNTIME_SINGLETON name. The doc says it is the singleton frame a runtime entity's tick runs on, never a name the host picks.

mount_init takes a Host and a ProtocolSide. It asks the host for the boot mounts for that side and, if the list is not empty, dispatches them against RUN_ENTITY with a null payload. The question mark passes a HostError up. The host chooses nothing: the kernel lists the mounts.

```mermaid
flowchart LR
A[mount_init] --> B[boot_mounts]
B --> C[dispatch_mount]
C --> D[RUN_ENTITY]
```

## Holding the run open
Lines: 20-47
RunEnd is an enum with two variants, Idle and Stopped, deriving Debug, PartialEq and Eq so tests can compare values with assert_eq. Idle means no keyed call was left. Stopped means a stop request arrived and every open call was cancelled.

hold takes a borrowed Host and a Receiver of unit values from the standard mpsc channel. A constant CHECK of 50 milliseconds is declared inside the function. The loop runs a tick pass with the host's monotonic clock and the local calendar. It returns Idle when there are no open calls, no pending background ticks and no owner work in flight. Otherwise it waits on recv_timeout. A timeout means keep looping. A message, or the sender hanging up, cancels the open calls and returns Stopped. Matching on the Err and Ok variants together with the or pattern keeps both stop causes in one arm.

```mermaid
stateDiagram-v2
[*] --> Tick
Tick --> Idle : nothing pending
Tick --> Wait : work pending
Wait --> Tick : timeout
Wait --> Stopped : stop message
Idle --> [*]
Stopped --> [*]
```

## Stopping on a signal
Lines: 49-79
stop_on_signal returns an anyhow Result of a Receiver. On unix it creates a channel and a small single thread tokio runtime with io enabled. It registers interrupt and terminate signal streams inside block_on, then spawns a named thread called orb-run-signals. That thread blocks on a tokio select over both signals, and sends one message when either arrives. The move keyword gives the thread ownership of the runtime, the signals and the sender. The function returns the receiver for hold to wait on.

On other platforms a second version, chosen with a cfg attribute, waits for ctrl_c instead. Conditional compilation keeps one function name with two bodies, only one of which exists in a given build.

```mermaid
sequenceDiagram
participant O as OS
participant T as orb-run-signals
participant H as hold
O->>T: SIGINT or SIGTERM
T->>H: send unit message
H->>H: cancel open calls
```

## The tests
Lines: 81-377
The test module builds small programs as JSON with the json macro, parses them into OrbitalSchema, and registers them on a Host over an in memory DriverAdapter. Its tests check that the server side mounts exactly the kernel's boot mounts and never a route trait, that the process side mounts boot but not http, that a boot mount and a background tick share the runtime entity's frame, and that a mount scoped tick runs on the host clock with no client. They also check that hold runs due ticks until none is pending, and ends at once when there is nothing to wait for.

Other tests cover order. Every boot INIT runs before an event an earlier INIT emitted is delivered, whatever the page's trait order. A viewer's step reaches the boot trait's one program wide instance, while http endpoint traits and route traits keep one instance per viewer. A program with no endpoint pages mounts nothing. Several tests refer to gap codes such as G-CROSS-538, defined elsewhere.

## How the crate uses it
Lines: 377-377
The orb run command and the generated Rust app call mount_init, then hold with a receiver from stop_on_signal. The Host type, its methods and the kernel are defined elsewhere.
