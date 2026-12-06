## What this file is for
Lines: 1-34
This module states where an effect executes: on a client host, on a server, or on either. It is the Rust form of the registry's runsOn field. It lives in the contract part of the base crate of orbital-core because the executor, the validator and the shells all need it and orbital-core is the crate they share. A test in the compiler crate fails the build when this table and the canonical operator JSON disagree.

The type is RunsOn, a small enum with three variants: Client, Server and Any. It derives Debug, Clone, Copy, PartialEq and Eq. Deriving a trait asks the compiler to write the implementation from the fields. Copy matters here because a value that is Copy can be passed around without moving ownership. The impl block adds as_str, which uses a match on self to give the registry spelling as a static string.

```mermaid
classDiagram
RunsOn <|-- Client
RunsOn <|-- Server
RunsOn <|-- Any
```

## The site tables and Residence
Lines: 35-175
EFFECT_SITES is a const slice of pairs of an operator name and a RunsOn. It lists every effect operator whose site is not Any, kept sorted: browser tab operations are client, credential and fetch operations are server, and render-ui and navigate are client. FORWARDED_TO_CLIENT lists the three effects a server kernel ships to the client, and forwarded_to_client checks membership with contains. ENTITY_ARGS says which argument of fetch and persist names the target entity.

Residence is a struct holding two HashSets of strings: the entities stored in the browser and the services that run only in the browser. Its methods show a builder style. none builds the default value, of_entities is generic over an iterator of items that implement Borrow of EntityDefinition, with a lifetime parameter tying the borrowed items to the iterator, and of_module reads an intermediate module. with_browser_services takes self by value and returns it, so calls chain. is_client and is_browser_service answer membership questions.

declares_runtime and is_browser_only decide whether a service declares the browser and no node runtime. SERVICE_RUNTIME_UNSUPPORTED is a constant error code string. entity_arg looks up the entity argument position with an iterator find and map.

```mermaid
flowchart LR
A[EFFECT_SITES] --> B[runs_on]
C[Residence] --> D[effect_site]
E[ENTITY_ARGS] --> D
B --> D
```

## Placing one call
Lines: 187-266
effect_site is the single owner of placement. It starts from the registry site. When that site is not Server it returns at once. Otherwise it checks the special cases: a trace subscription, mounted, loaded and owners reflections, a local guest, and cancel-call all return Any. A call-service to a service that is browser-only returns Client, but only for a literal name, because a name that starts with an at sign is a binding. A persist batch is placed by a helper in another module. Otherwise the entity argument is looked up, and an entity that lives in the browser makes the call Client. The function chains Option methods such as and_then to avoid nested matches, and uses match guards to combine a pattern with a condition.

effect_placements walks a whole program Value with an explicit stack instead of recursion. It pops nodes, treats arrays whose first item is a string as calls, converts the arguments to SExpression with try_from, and collects errors with collect into a Result. The question mark operator returns early on failure. It records only calls placed away from their registry site, keyed by a structural key.

```mermaid
sequenceDiagram
participant Caller
participant effect_site
participant Residence
Caller->>effect_site: operator and args
effect_site->>Residence: is_client or is_browser_service
Residence->>effect_site: bool
effect_site->>Caller: RunsOn
```

## Reflection and guest predicates
Lines: 268-364
A family of small predicates recognises operators the kernel places when it runs them. is_trace_subscription_sexpr matches program/live with kind trace. is_mounted_reflection_sexpr, is_loaded_reflection_sexpr and is_owners_reflection_sexpr match program/self and program/inputs options. is_local_guest_sexpr uses guest_options_index to find which argument holds the options record for each guest operator.

Each predicate comes in two versions: one reading SExpression, which is source form, and one reading evaluated Value. The matches! macro with an if guard tests a pattern and a condition in one expression. The comments cite execution semantics rules by name, such as EXEC-DIST and EXEC-CONC.

## IR effects and the operator table
Lines: 366-478
ir_effect_site applies the same rule to typed OirEffect values from the IR, matching on enum variants such as CallService, PersistBatch, Fetch and Persist, with an or-pattern binding the same field in two variants.

runs_on returns the site or Any when unknown. PROGRAM_SITES is a static behind a LazyLock and an RwLock, a lock that allows many readers or one writer, holding sites that a compiled program carries for a kernel with no operator table. RunsOn::parse maps text to a site. install_operator_sites validates and merges a table, returning a Result with a String error. runs_on_known and the private known_site consult, in order, the kernel's OS operations, EFFECT_SITES, the installed program sites, and the registry. operator_sites builds the table a compiled client program carries, filtering out operators the kernel already places.

## Splitting the program for a client
Lines: 480-640
serves_only_protocol_pages tells whether an orbital's pages are all protocol endpoints, read from a Value, and orbital_serves_only_protocol_pages does the same from the typed Orbital by matching on the PageRef enum. client_program takes the program by value, mutably borrows its root object, removes keys no client reads, and leaves out server-only orbitals. It records their listens under a serverListens metadata key, drops protocol pages from mixed orbitals, and removes unread trait keys. Taking the Value by value and editing in place lets unchanged parts stay shared.

declared_server_origin and declared_server_origin_env collect origins into a BTreeSet and return a result only when exactly one is declared. client_program_metadata gathers operator sites, dispatch facts and the protocol table into a ValueMap, using a recursive helper collect_call_heads whose lifetime ties the collected string slices to the input value. effect_operator and effect_runs_on map IR effects to registry names.

```mermaid
flowchart LR
A[client_program] --> B[serves_only_protocol_pages]
A --> C[declared_server_origin]
A --> D[client_program_metadata]
D --> E[operator_sites]
```

## Server work and leg touches
Lines: 642-793
sexpr_runs_server_effect decides whether an expression calls a server effect at any depth. It is fold-aware: an if or when branch whose condition is statically false is skipped, let binding names and fn parameters are not treated as calls, and a closure named recur captures the residence to recurse.

LegTouch is a Copy struct of two booleans, browser_rows and server_work, with a constant NONE, is_mixed and then, which merges two touches. of_effect classifies one delegated effect with a match over the Effect enum, including the batch placement results Client, Mixed, Server and Undetermined. then_each combines two sets of possibilities with flat_map and a move closure. expr_leg_touches returns every set of touches one run can have, treating if and when branches as alternatives, and uses try_fold to thread a Result through a sequence of expressions. A dispatch that is mixed is refused by a client kernel, and the validator reads the same classification.

## Tests of placement and the client program
Lines: 795-960
The test module starts with use super::star and a helper v that turns JSON into a Value. The first tests check that empty arrays touch nothing, that effect_placements lists a call by its structural key when the kernel places it elsewhere, and a control case where nothing is listed. Controls are tests that show the negative case so a positive test cannot pass by accident.

Further tests check the typed orbital against its value form, serves_only_protocol_pages, client_program_metadata, serverListens, serverOrigin from an http page, and that a client program shares untouched orbitals, which they check with Shared::ptr_eq. The macro assert_eq compares two values and prints both on failure.

```mermaid
flowchart LR
A[effect_placements] --> B[structural_key]
C[client_program] --> D[serverListens]
C --> E[serverOrigin]
```

## Tests of the tables and special sites
Lines: 960-1236
These tests check the shape of the tables: EFFECT_SITES is sorted and unique and contains no Any entry, unlisted effects run anywhere, and an effect missing from the core table takes its site from the installed registry. They check that cancel-call is placed like call-service, that only a service declaring the browser alone is browser-only, and that every tab operation is a client effect.

Later tests cover browser-only services through both effect_site and ir_effect_site, trace subscriptions, local guests, mounted, loaded and owners reflections, the module residence, program sites, kernel-owned memory operations, and an error for a bad site spelling. The last tests tie FORWARDED_TO_CLIENT to the effects that have a client tuple and check IR effect names. The rest of the crate calls these functions from the executor, the validator and the shells, and the compiler crate holds the drift test that compares this table with the registry data.
