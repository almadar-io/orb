# orbital-router

orbital-router moves messages between running Orbital programs. When one program emits an event that another program listens to, and the two run as separate instances, the router carries the message, queues it if the receiver is busy, and reports when a receiver has gone down.

## Where it sits

```mermaid
flowchart TD
  base[orbital-core-base]
  runtime[orbital-core-runtime]
  router[orbital-router]
  hosts[hosts that run several instances]
  base --> router
  runtime --> router
  router --> hosts
```

Arrows point from a crate to the crates that use it. The router uses the envelope types from core-base and the kernel from core-runtime. No other Orbital crate depends on it yet; hosts embed it directly.

## What it does, in plain terms

Think of a post office between programs. Each instance registers and gets a mailbox. A message (an envelope) addressed to an instance goes into that mailbox. The router delivers mailboxes in turn when the host pumps it. If an instance crashes, is stopped or becomes unreachable, the router marks it down, tells a supervisor, and keeps a record of messages it could not deliver.

The split of work is strict. The kernel decides what an emit is and whether an incoming envelope is acceptable. The router only stores and moves envelopes. This follows the execution rules on queues (`EXEC-QUEUE-8` and `EXEC-QUEUE-9` in `docs/Almadar_Execution_Semantics.md`).

## Key concepts

- **Envelope.** A message between instances, defined in core-base.
- **Instance.** The seam a transport implements, so the router does not care whether an instance is in the same process or across a socket. `KernelInstance` wraps an in-process `RuntimeKernel`.
- **Mailbox.** A bounded queue per receiver, 1,024 envelopes by default (`DEFAULT_MAILBOX_CAPACITY`).
- **Down.** An instance that `Crashed`, was `Killed`, became `Unreachable` or `Exited`. The router sends `INSTANCE_DOWN` from its own sender name, `"router"`.
- **Lost.** Envelopes that could not be delivered or answered, kept for inspection.

## How the code is organised

Three files, about 760 lines.

```mermaid
flowchart LR
  lib[lib.rs]
  router[router.rs<br/>registry · mailboxes · down detection]
  instance[instance.rs<br/>Instance · KernelInstance]
  lib --> router
  lib --> instance
  router --> instance
```

| File | What it holds |
|---|---|
| [`src/lib.rs`](src/lib.rs.md) | Crate root, the split of work with the kernel, and re-exports. |
| [`src/router.rs`](src/router.rs.md) | `Router` and `RouterConfig`: register, route, pump, mark down and up, the down log and lost envelopes. |
| [`src/instance.rs`](src/instance.rs.md) | The `Instance` trait and `KernelInstance`. |

## Reading order

1. [`src/lib.rs`](src/lib.rs.md)
2. [`src/instance.rs`](src/instance.rs.md)
3. [`src/router.rs`](src/router.rs.md)

## For contributors

**Move, never judge.** The router must not inspect an envelope's payload or decide whether it is valid. That is the kernel's job, and a second copy here would be a defect.

**Delivery order is declared.** The router delivers in the order the rules state. If a scenario needs a different order, the change belongs in the execution semantics and the kernel first.

**Tests** live in `tests/router.rs`.
