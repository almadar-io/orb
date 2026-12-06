## What this file is for
Lines: 1-6
This file is where a program gets loaded into the kernel. The doc comment lists what registration covers: the schema, traits, listeners, stores, credentials, mounts and the per-request fork. Everything is a method in an impl block on RuntimeKernel, so the file adds behavior to a type declared in the kernel module, and it starts with use super::* to borrow that module's names.

## Mount methods
Lines: 7-83
mount_traits, remount_traits and unmount_traits are generic over I and S with the bounds I: IntoIterator<Item = S> and S: Into<String>. Such a bound lets a caller pass an array of string slices, a Vec of Strings or any iterator, and the method converts with Into::into. A where clause keeps the signature readable.

mount_traits resets the entering traits with start_from_initial and records which of them await a lifecycle event in the mount state. start_from_initial implements EXEC-SEED-8: it drops every instance the current session holds of an entering trait with retain_instances, drops their frames with retain on a map keyed by a pair, and forgets their last paint, so a page entered again runs from the top. Closures passed to retain decide what stays. awaiting_lifecycle filters traits to those that handle a lifecycle event. remount_traits also clears everything held from the old mount, and unmount_traits removes the named traits from the awaiting and held sets. seeded_past_lifecycle releases a trait seeded by a played step.

```mermaid
stateDiagram-v2
[*] --> Awaiting : mount_traits
Awaiting --> Ready : lifecycle event ran
Ready --> [*] : unmount_traits
Ready --> Awaiting : remount_traits
```

## Credentials and grants
Lines: 85-234
with_trigger_callback takes self by value and returns the kernel with a new listener manager, the builder style. program_credentials sorts schema names, serialises each schema to JSON and collects the declared credentials without duplicates; a local closure add mutates the found list and is passed to for_each by mutable reference, then reused by value. It also adds managed credentials. with_declared answers the credential list operation: a let else pattern destructures a tuple of the op and the reply object, and anything else returns the reply unchanged. It adds host environment tails, the declared credentials and the service catalog to the reply object.

set_managed_program, registered_schema, registered_programs, egress, os_grants, os_grants_of and os_grant_table are small read and write helpers on locked fields. Arc<OrbitalSchema> lets many readers share one registered program without copying it.

## register_schema_from
Lines: 236-470
register_schema calls register_schema_from with an empty file name. The latter takes a mutable schema and returns Result<(), KernelError>. It first refuses a program that is neither resolved nor typed, with KernelError::UnresolvedProgram, then clears row shapes, binds unlinked traits, merges egress origins, registers OS grants, installs messages, grants and placement, merges theme presets, installs operator sites and server listens, and installs the protocols and dispatch facts the program carries, or checks that a table is already installed. Errors from other layers are converted with map_err(KernelError::Internal).

It then fills the entity policy table from each declared entity's four directives. Arc::make_mut on a locked Arc clones the table only if it is shared, so a fork sharing it does not see the change. The comment says the loops use separate lock scopes so two leaf locks never nest. After that it records entity definitions and defaults, registers lazy stubs, then for each orbital resolves and registers each trait and its listeners, binds program rows, resolves lazy stubs, stores the schema, rebuilds the trait homes and endpoint sets, merges navigation items and rebuilds the embed index. Finally it loads lazy orbitals that must boot, using try_for_each.

```mermaid
flowchart LR
A[register_schema] --> B[register_schema_from]
B --> C[policies and definitions]
B --> D[register_trait]
B --> E[bind_program_rows]
B --> F[lazy stubs]
```

## Traits and store capabilities
Lines: 472-552
resolve_trait_definition matches on TraitReference: an inline definition is shared with Arc::clone, and a reference is looked up by name among the orbital's inline traits. The question mark on an Option returns None early when the reference has no name. declare_store_capabilities finds the driver orbital, gathers config blocks from the orbital and its traits, logs with tracing::debug and structured fields, and reads queryCapabilities and writeCapabilities defaults through a closure that returns an Option of a Result. Each is parsed with from_json_value, and a malformed one is logged as an error and not fatal.

## Binding rows, program context and forks
Lines: 554-767
bind_program_rows walks inline entities: it binds collections and indexes to the entity source, claims runtime entities, and, unless the kernel is a client, binds a store driver and queues an ensure when the store wants index paths. Then it seeds each orbital's declared instances through the store or creates them directly.

program_context makes a new kernel for a control program that shares the app's entity metadata. It first checks that the schema, orbital, trait, entity and collection names do not collide with existing ones, using a closure that builds a KernelError. fork_session builds a kernel that holds the registered program and none of the session's state (EXEC-DIST-5): it copies Arcs of the registry tables, grants and presentation state, shares listeners when it has no trigger callback, and otherwise registers listeners in the parent's order. The cfg_attr and cfg lines handle a wire-drivers feature that shares the TLS socket table. It ends by binding rows and inheriting lazy stubs.

## Registering one trait
Lines: 769-797
register_trait shares one TraitDefinition Arc between the state manager and the registry, registers sealed emit fields, scans the trait for embeds, stores the embedded references and the definition through Arc::make_mut, and clears caches. register_trait_listeners registers each listen of a trait with the listener manager. The rest of the kernel and every host call these methods when they load a program; the types they fill are defined in other files.
