## What this file is for
Lines: 1-26
This is the entry point of the root task for an Orbital OS image. The doc comment says seL4 hands the task every capability at boot, the task runs the orbital-core kernel on the embedded program, and it answers the kernel's asks. Device operators go to the program's dev grants and everything else goes through the kernel's blocking host. It decides nothing, which fits the project rule that a host only carries the kernel and answers raw I/O.

The attributes no_std and no_main say the program does not link the standard library and has no ordinary main entry; the root_task macro supplies the entry. extern crate alloc brings in heap types. The imports name the kernel pieces from orbital_core_base and orbital_core_runtime. PROGRAM and LANGUAGE are const strings made with include_str!, which embeds the files program.orb and language.json that the shell wrote beside the template. RUN_ENTITY is the frame name default used when a host starts the traits.

## Booting the kernel
Lines: 28-51
The function main is marked with root_task, which sets a stack of 4 MiB and a heap of 128 MiB. It takes a reference to the boot information and returns sel4::Result<Never>, where Never means the function does not return. It installs the clock and the process seed from the devices module, installs the language bundle, and parses the program with serde_json into an OrbitalSchema.

An InMemoryEntityCache is wrapped in Arc, a reference counted pointer, so the cache can be shared by the kernel and the host. A KernelConfig is built with a struct update expression, where dots dots Default::default fills the remaining fields. The RuntimeKernel is created for the Server environment, and the schema is registered. Devices::claim then uses the grants the kernel reports.

A BlockingHost answers row requests from the cache. The closure answer matches the request: an Os request goes to Devices, and any other request goes to the blocking host. The closure borrows devices, kernel and rows, so it must not outlive them.

```mermaid
flowchart LR
A[main] --> B[RuntimeKernel]
A --> C[Devices claim]
A --> D[BlockingHost]
B --> E[answer closure]
```

## Running and the interrupt loop
Lines: 53-69
boot_mounts returns the seeds for the start side of the protocol. start_dispatch_mount starts them, and drive_blocking runs the kernel until the started work completes, calling the answer closure for each ask. The expect calls panic on failure, which is the root task's only way to report an error.

Then the program enters a loop that never ends. Each time wait_for_interrupts returns, it converts each fired call into a completion event with completion_event, and let else skips any that yields none. It starts a dispatch on the trait named by the call site with the event and payload, and drives it with the same answer closure. The loop keeps the type Never because it never exits.

```mermaid
sequenceDiagram
participant T as root task
participant D as Devices
participant K as Kernel
T->>D: wait_for_interrupts
D-->>T: fired calls
T->>K: start_dispatch
K-->>T: asks
```

## How the rest of the crate uses it
Lines: 69-69
This is the only file with an entry point. It uses devices.rs for the capability work. The program and language files come from the orb-shell-os program, which writes them next to this template.
