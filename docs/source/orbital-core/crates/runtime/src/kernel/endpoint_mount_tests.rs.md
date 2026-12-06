## What this file is for
Lines: 1-79

This is a test module of the kernel that checks how pages and protocols turn into mounts: which traits start at boot, which start with a route, and what the kernel's page_circuit answer reports about a page. It uses super::star, an in-memory entity cache and ProtocolSide from the protocols module.

The fixtures are JSON built with serde_json::json!. trait_json makes a minimal trait with an INIT transition. kernel takes a pages value and a list of trait names, builds an OrbitalSchema, creates a Server RuntimeKernel with an Arc of InMemoryEntityCache cast to a trait object, and registers it. names turns a list of MountSeed values into trait names after asserting every seed is an Init lifecycle event. app declares two route pages, an http page, a stdio page and a boot page, plus an orphan trait on no page. lifecycle_kernel has four traits handling INIT, LOAD, MOUNT and an unrelated event.

```mermaid
flowchart LR
A[Page] --> B[boot_mounts]
A --> C[route_mounts]
A --> D[page_circuit]
```

## Mount seeds by protocol and route
Lines: 81-144

Each seed carries the first lifecycle event its trait handles, and a trait that handles none is not seeded. The server host boots the http and boot traits, the process host boots stdio and boot traits, a route trait never boots, and the Client side has no start mounts. route_mounts returns only that route's traits and is empty for a route that does not exist. A trait on no page is in none of the lists, and a trait listed on two boot pages mounts once. The loop over an array of ProtocolSide values shows an enum used with Debug formatting in the assertion message.

## Composed children
Lines: 146-205

composer_kernel builds a Host that renders its Child through a tree reference, and a Child whose effect may read the callsite payload. A child that reads its composer's payload is left out of the route mounts because the composer provides its payload, while one that reads none mounts with the page, and one already composed is mounted again. The test about embedded refs reads registry.embedded_trait_refs under a read lock, which is read once at registration, and drops the guard before calling trait_refs_from. An unregistered root refers to nothing.

## The page circuit
Lines: 207-337

The paged fixture has an initial page, a parameterized route, a not found page and a protocol page. The tests say page_circuit with no page and no route is the initial page, a named page wins over the route, a route is matched with the kernel's own matcher, an unmatched route is the not found page, or no page at all, and an unknown or protocol page name or an unknown trait owner is an error. Results compare with Err of a String, so page_circuit returns a Result with a String error. The embed fixtures check that the circuit reports transitively embedded traits and the owning orbital of each trait. Declaration order, not name order, picks the first page.

```mermaid
stateDiagram-v2
[*] --> Named
[*] --> Route
[*] --> Initial
Route --> NotFound : no match
Named --> Circuit
Route --> Circuit
Initial --> Circuit
NotFound --> Circuit
```

## Embedded by and entities
Lines: 339-514

embedded_by lists page traits that another page trait embeds or references, as in the sibling test. Helper functions relation_to, entity_json, linked_trait and entity_kernel build orbitals with entities that relate to others. The circuit's entities are the linked entities and their declared relations followed transitively, in sorted order, with cycles ending where they close and a self relation listed once. A fetch effect naming a declared entity adds that entity, even nested in a compound effect such as when, but a fetch of an unknown or computed name adds nothing. A route that matches nothing has no traits or entities.

## Mount delivery
Lines: 516-660

mount_listener_kernel has a Boot trait that listens to the mount event and persists a Note when the payload names the page and route, plus a bystander and a reader. The tests say a route mount delivers the mount event with the page payload to the listening trait before the seeds run, a trait without the listen gets nothing, a batch naming no route delivers no mount, and a route no page matches delivers no mount. ran builds a list of text from outcomes with filter and map.

The navigation tests under EXEC-SEED-7 check that the mount payload carries ancestors with their declared labels, the page's own label, and a crumb from the navigate that opened the route. A page with no label has no label key and an empty crumb is no crumb.

## Circuit as the one answer for routing and access
Lines: 662-761

These tests are marked with gap codes for the TypeScript shell. circuit_json serializes a PageCircuit with serde. One test is marked ignore with a reason, a red test by design for route params not yet carried by the circuit. Ancestors are declared pages whose pattern matches a strict non root prefix of the path, shallowest first. The gated kernel has a site sign in path and pages with public and authenticated access. An anonymous session is denied the authenticated page, mounts nothing, and the circuit carries a denied verdict with signIn and returnTo; a signed in viewer bound through bind_test_identity is admitted, and a public page admits anyone.

## Client legs and route params
Lines: 763-844

client_trait_asking_a_boot_orbital builds a Client kernel with a ServerLegCollector delegate and a client dispatch trait whose emit is heard only by an orbital left out of the client program, per rule EXEC-DIST-10. Dispatching with dispatch_with_server_leg posts one server leg; a control where nobody off the client hears the emit posts none. doc_init_id checks that a route mount gives its seeds the route params that a leg payload lacks, while a param carried by the payload itself wins.

## How the crate uses it
Lines: 844-844

The file is compiled only for tests. It guards the mount, page circuit and server leg behavior implemented in other kernel modules.
