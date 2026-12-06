## What this file is for
Lines: 1-23

This file defines how a guest session is hosted, for rule EXEC-CONC-7. When the opener's host offers one, program/open runs the guest under a host of its own over a fresh kernel, so the guest's self dispatch, keyed asks and route mounts are answered as for any served program under the grants the opener passed. Without one, the guest runs in the opener's kernel with no host ports.

It defines the enum GuestIntegrations with Live and Mock, deriving Clone, Copy, Debug, PartialEq, Eq and Default, with Live marked as the default variant by the default attribute. Live uses the opener's credentials; Mock has none and keeps every row in the guest's store.

## The GuestHosting trait
Lines: 25-51

GuestHosting is a trait with the supertraits Send and Sync, so implementors can be shared across threads. Its required method open takes integrations, an optional cwd, a slice of environment entries and a program flag, and returns an Arc of dyn GuestHost, a shared trait object. The two other methods, read_program and lazy_program, have default bodies that return an unsupported error, so a host overrides only what it can do. Default methods are how a trait offers optional capabilities.

```mermaid
classDiagram
GuestHosting --> GuestHost : open
GuestHosting --> OrbitalSchema : read_program
GuestIntegrations --> GuestHosting : choice
```

## The GuestHost trait
Lines: 53-173

GuestHost is one guest's host over its own kernel. Required methods are kernel, environment_of, credential_of, deferred_denials, register, mount, dispatch, request and tick_pass. Many others have defaults that refuse: inbound, step, the leg family begin_leg, begin_plain, finish_plain, in_leg, in_leg_run, settle_leg, finish_leg and abandon_leg, drive_by_lolo, and the ones returning empty lists, take_host_dispatches and take_parked_runs.

A leg is a piece of a split guest's server work opened so a .lolo kernel can run its dispatch, then finished or abandoned. in_leg takes a boxed FnOnce closure with a lifetime tied to the borrow, a way to hand a one-shot job to the host. Unused parameters are silenced by binding them to an underscore tuple. The live_source method exists only under a cfg for std and non wasm targets.

```mermaid
stateDiagram-v2
[*] --> Open
Open --> Settled : settle_leg
Settled --> Done : finish_leg
Open --> Abandoned : abandon_leg
```

## Kernel methods
Lines: 175-205

An impl of RuntimeKernel adds guest_live_source, which finds the session by handle in the guests map and asks its host for its stream, set_guest_hosting, which stores an Arc of the hosting behind a write lock, a crate internal guest_hosting getter, and set_memory_settler with settle_memory. The settler is an Arc of a Fn closure run after each guest open and close so an allocator can return freed pages.

## How the crate uses it
Lines: 205-205

The kernel's guest handling, in guests.rs, uses these traits to open guests; native hosts implement them. The implementations are defined elsewhere.
