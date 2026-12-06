## What this file is for
Lines: 1-66
This file is a test module for the mount lifecycle rule: a trait never receives a routed event before its own lifecycle event has run on the current mount. The doc comment records the bug that motivated it, where one trait's INIT seeded a value before another trait's own INIT reset it, and names the JavaScript twin it mirrors. It uses super::* and a JSON loader, so it sees the whole kernel module.

The helper kernel builds an OrbitalSchema from serde_json::json!, with two traits in one orbital. Seeder emits SEED on INIT. Body listens to SEED from Seeder, triggers SET, and moves idle to ready on INIT and ready to seeded on SET, so SET only works after INIT. register_schema loads it into a RuntimeKernel of the Server environment over an in-memory entity cache, passed as Arc<dyn EntitySource>, a trait object that hides the concrete cache type. body_state reads the state with map_or_else, defaulting to idle when no row exists. seeds builds MountSeed values from pairs, parsing each event name with LifecycleEvent::parse.

## Mount batches and held deliveries
Lines: 67-135
The first test runs dispatch_mount with both seeds and checks the order of executed transitions: Seeder INIT, Body INIT, Body SET. The held SEED reaches Body only once Body's own INIT ran. The second test passes a leg value carrying _awaitingInit and checks the batch syncs against every seed. A control test shows an unknown seed is skipped and the others still run. The fourth shows that dispatching Seeder INIT alone leaves Body idle, held, until Body's INIT runs.

```mermaid
sequenceDiagram
participant S as Seeder
participant K as Kernel
participant B as Body
S->>K: emit SEED
K->>K: hold until Body INIT
B->>K: INIT
K->>B: SET
```

## Server legs and the sidecar
Lines: 136-216
The leg helper builds a payload object whose _awaitingInit array names traits the client has not initialised yet; a server host follows the client's mount from it. The tests use dispatch_continuing with such a leg: a trait the client still awaits keeps its seed held, a later leg naming nothing releases it, and the sidecar must never leak into payload bindings, checked by formatting effect results with the Debug format and searching the text. Controls show that with no declared mount nothing is held, and that an unmounted trait keeps nothing held.

## Traits with no lifecycle arm, and remounting
Lines: 217-337
A second schema builder gives a Body with no INIT arm. A trait that handles no lifecycle event has nothing to await, so it must still hear its listens. A control shows a trait with an INIT arm still waits.

mount_page runs a mount batch and lists what executed. The EXEC-SEED-8 tests say a page entered again runs from the top: remount_traits resets a trait to its initial state, because INIT has an arm only in the initial state. Tests check that a newly mounted trait restarts, a trait the new mount does not name keeps its state, every row instance of an entering trait restarts, and one session entering a page leaves another session's traits alone, using enter_session, which returns a guard whose scope selects the session.

## Entity memory and host requests
Lines: 338-490
rail_kernel has a persistent-runtime entity with an opened flag that a Rail trait sets once with a when effect. The tests show that what a trait wrote to its own entity in one visit is gone on the next, within one visit the flag holds, and another session's memory survives.

client_request and page_mount_request build EventRequest values using struct update syntax with Default::default(). Tests for seed_carried_request show that a client's mount request restarts the host's copy of its traits, an ordinary request does not, and a mount naming a route restarts every trait of that page, not just its seeds, using paged_kernel. The kernel methods under test are defined in other files of the module.
