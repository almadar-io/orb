## What this file is for
Lines: 1-5
This file is a set of read-only questions about the registered program: its orbitals, pages, mounts, inputs, dispatch modes and trait config. Everything here is a method in an impl block on RuntimeKernel, so the file adds query methods to a type defined in the kernel module without owning any state. It starts with use super::* to share the module's names.

## Orbitals, pages and inputs
Lines: 5-95
list_orbitals takes a read lock on the schema registry and builds an OrbitalInfo for each orbital. The entity can be written three ways, so a match on the EntityRef enum covers Inline, Reference and Extends and picks a name for each. get_orbital does the same to build an OrbitalDetail, returning Option because the name may not exist; the inline case keeps the fields, the other two use Default::default(). external_inputs collects declared external inputs from every schema with flat_map.

each_inline_page is pub(super) and takes a closure of type impl FnMut(&PageDefinition). It sorts the schema names first, so iteration order is the same on every run, then walks the pages and calls the visitor through for_each(&mut visit). Passing a mutable reference to the closure lets it be used inside a nested loop without moving it.

```mermaid
flowchart LR
A[each_inline_page] --> B[route_page_traits]
A --> C[boot_only_traits]
A --> D[mounts_of]
```

## Page trait sets
Lines: 96-148
route_page_traits gathers every trait a route page places, adds those of lazy orbitals, and then adds every trait they embed through @trait references (EXEC-EVAL-9). boot_only_traits builds two HashSets while visiting pages, the traits on boot pages and the traits on any other page. A choice between two mutable references is made with an if expression, and boot.retain removes names in the other set. server_endpoint_only_traits does the same for server-side protocol pages, using protocol_after_preflight to read the protocol spec.

## Mount seeds and lifecycle events
Lines: 149-271
mounts_of takes a keep predicate, impl Fn(&PageDefinition) -> bool, and returns a Vec of MountSeed. For each kept page it lists the traits and their embeds, skips duplicates, skips a trait that awaits its composer, and adds a seed only when the trait handles a lifecycle event. awaits_composer checks that the trait is an embedded child that reads its composer's callsite payload and has not been composed yet, in which case the composer paints it. lifecycle_event_of tries Init, Load and Mount in that order with find over an array's into_iter and returns the first one the trait handles from its current state, an Option. boot_mounts returns nothing for the client side and otherwise mounts the endpoints served by the side plus boot endpoints.

## Route mounts
Lines: 272-368
route_mount_deliveries finds the page a route resolves to, records it for the session, and returns the $MOUNT deliveries. route_mount_targets asks route_mount_announcement for the page and payload, then collect_listener_targets, defined elsewhere, gathers a delivery for each trait that listens for $MOUNT. route_mount_announcement builds the payload with page, route, traits, entities, ancestors, an optional label and an optional crumb, using a ValueMap and Option checks. route_server_mount_listener finds the first listener a browser does not run. route_mounts picks the most specific matching route pattern with best_path_match and compare_path_specificity and mounts the pages that tie for it.

## Trait lookups
Lines: 369-405
linked_entity_of reads a trait definition through a read lock and clones its linked entity. dispatch_mode_of asks the trait definition for its mode; trait_dispatch_mode clones the definition out of the lock first, so the lock is not held while computing. trait_config returns Result<Option<Value>, KernelError>: it asks for the session viewer, which may fail, then binds user forwards into the trait's config defaults. Other kernel code and hosts call these queries; the types they return are defined in other files.
