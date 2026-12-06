## What this file is for
Lines: 1-20

This file implements contractQuery, the way a host reads declared-contract facts off the registered program. A host sends one tagged request and gets one JSON answer. It can ask which external inputs the program declares, which entities a provider may read, which handler an inbound hook names, what an inbound payload and answer are, which orbital owns an entity, and which rows a viewer may read. The host carries none of these rules itself (EXEC-BOUND), which is why they live in the kernel.

The imports pull helper functions from orbital_core_base: external inputs, inbound routes, payload checks and schema types. The std feature guard imports the prelude when std is off, and serde provides Deserialize and Serialize.

## The query enum
Lines: 22-116

EmittedEventQuery and InputCaller are small request structs deriving Debug and Deserialize. serde attributes rename the field trait_name to trait, since trait is a Rust keyword, and default makes a field optional.

ContractQuery is an enum with one variant per question. The attribute tag equals kind with rename_all camelCase makes it an internally tagged enum, so a JSON object like kind traitSurface selects the variant. Variants carry named fields of differing shape: unit variants such as ExternalInputs, struct variants such as FindExternalInput, and ones holding typed lists of PayloadField. An enum lets one function accept every question and the compiler checks that each is handled.

```mermaid
classDiagram
ContractQuery <|-- ExternalInputs
ContractQuery <|-- FindInbound
ContractQuery <|-- TraitSurface
ContractQuery <|-- ReadRows
ContractQuery <|-- 13 more variants
```

## Surface types
Lines: 118-224

SurfaceListenSource, SurfaceListen, SurfaceTransition, SurfaceTick, SurfaceEmit, TraitSurface and ProgramSurface are the answer shapes. They derive Serialize, and under the test and ts-export features also ts_rs::TS through cfg_attr, so TypeScript types can be generated from the same definitions. skip_serializing_if with Option::is_none omits absent fields, so an absent field is missing rather than null. TraitSurface lists the name, orbital, ids, entity, shared and browser flags, frame key, ticks, states, events, emits, listens, transitions and whether it paints guest views.

holds_guest_view is a recursive function over serde_json::Value that checks objects and arrays for a node of type guest-view, using any with a function name as the closure. json is a small generic helper bounded by serde::Serialize that turns a value into a JSON Value and an error string.

## Answering a query
Lines: 226-346

contract_query is one match over the enum. Most arms call a function from orbital_core_base and serialize the result with json. ReadableEntities unions names across registered programs. FindExternalInput and FindInputByAddress use find_map across programs, which returns the first Some. FindInbound answers a route or an answer, using a Result as a two-way choice. InboundAnswer borrows the payloads into a Vec of reference tuples, using an empty object as a stand-in when a payload is absent.

ReadRows builds bindings with the viewer as at-user, looks up the entity's read policy under a read lock, serializes the policy and rows, and calls scope_rows_json from the embed module, so the narrowing is done by the kernel's one evaluator, not by the host. Errors are strings, mapped with map_err.

## Building a trait surface
Lines: 348-523

trait_surface calls trait_surface_with with guards on, and program_surface calls it with guards off. trait_surface_with finds the owning orbital through TraitOwners, clones the definition out of the registry with ok_or_else for a good error, and resolves the entity from the trait's linked entity or the orbital's EntityRef, a three-variant enum of inline, reference and extends. It works out whether the entity is shared by chaining std::iter::once with the auxiliary entities, and whether it is browser-stored.

It then walks the transitions. A guard is serialized only when guards is true; map then transpose turns an Option of Result into a Result of Option. Lifecycle events such as INIT are left out of events through LifecycleEvent::parse. A transition from several states becomes one SurfaceTransition per source state. Listens are mapped from the ListenSource enum with a match, resolving the orbital by the declared one or the listening trait's own. program_surface collects every trait's surface into a Result of Vec using collect, which stops at the first error.

entity_owner_orbital finds the orbital that declares an entity inline. contract_query_without_program builds an empty kernel to give the kernel's own answers to a host with no program, such as unknown_hook for an unregistered hook.

## Tests, first group
Lines: 536-901

The test module builds a kernel with a Cal orbital and a Push trait with an inbound hook, and a surface kernel with a Gate trait. ask turns a json query into a ContractQuery and returns the answer. The first tests compare a full trait surface with an exact JSON value, that a trait painting a guest-view says so and that the words in a text node do not count, and that a trait surface carries ids and emits with event ids.

Other tests show an unshared browser trait is keyed by its own name, that a program surface holds every trait and the browser entities without guards while a single trait surface keeps them, that a transition without await render round trips unchanged, that an unknown trait is an error, and that external inputs, readable entities and the empty-program answers are what the program declares.

## Tests, second group
Lines: 902-1058

The remaining tests check payload and address asks: a JSON Schema for declared fields and the issues for a missing title. They check that an inbound hook resolves to its route, that an unserved name gets a 404 answer, and that inbound payload and answer queries lowercase header names, parse the body, and answer 201, 500, 401 and 500 for the matching cases. Entity ownership covers a primary and an auxiliary entity. The identity entity is null unless declared. The ReadRows test shows rows are narrowed by the read policy for the viewer, while an entity with no read policy keeps every row.

## How the crate uses it
Lines: 1058-1058

Hosts, such as the CLI and shells, call contract_query and the surface functions instead of implementing these rules. Helper functions such as find_external_input, inbound_payload and scope_rows_json are defined in orbital_core_base and the embed module, not here.
