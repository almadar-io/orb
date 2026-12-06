## What this file is for
Lines: 1-10
This is the facade of the orbital-core crate. The first comment says the crate was split, and the second says every path of the former single crate still resolves here through three layers. Those layers are the base crate orbital_core_base, the eval crate orbital_core_eval and the runtime crate orbital_core_runtime, all defined elsewhere. The file holds no logic. It is only pub use lines, which re-export an item or a whole module under this crate's path so downstream code keeps writing orbital_core followed by the old path.

Simple lines re-export a module by name, such as behavior_index, behavior_packages, collections and read_set from base, and sidecar_store and vector_store from runtime.

```mermaid
flowchart LR
A[orbital_core] --> B[orbital_core_base]
A --> C[orbital_core_eval]
A --> D[orbital_core_runtime]
```

## Merged modules
Lines: 11-61
Some modules are rebuilt as inline mod blocks that merge items from different layers into one path. The codec module re-exports everything from the base codec with a glob, adds a jwt submodule with one type, and adds the runtime's lenient module. The effects module joins four base modules with a glob of the runtime effects. language_data globs the base data and then lists eight named functions from the eval crate's language_loader, such as install_language_bundle and preflight. Other lines re-export base modules such as cron, drawable, error, events, i18n, ir, project, route and schema, and the eval modules evaluator, proof and lower.

This is a way to preserve one public path while the implementation lives in different crates. Downstream crates do not have to know where a module physically sits.

## The runtime module
Lines: 62-191
The runtime module is the largest merge. It re-exports many runtime modules, such as agent_ports, config, kernel, listener, motion and resumable, plus base modules such as dispatch_mode, http_wire, inbound and os. Several lines carry a cfg attribute with not target_arch wasm32, which hides credential_transport, credentials, kv_host, memory_release, native_host and os_host on the WebAssembly target, where they cannot work. A cfg attribute compiles the next item only when its condition holds.

Nested inline modules, entity_access, listener and row_query, merge base and runtime pieces under one name. row_query takes RowQuery, RowPredicate and the other row set types from base and globs the runtime's row_query on top, which includes the files that run queries and apply writes. Further down the module lists single items by name, such as RuntimeKernel, KernelError, ClientDispatch, TickClock, ProcessEventResult, KernelConfig and the lazy program types. Naming single items instead of globbing keeps the public surface explicit.

```mermaid
flowchart LR
A[runtime module] --> B[kernel]
A --> C[row_query]
A --> D[entity_access]
A --> E[listener]
A --> F[40 more items]
```

## The rest of the surface
Lines: 192-345
After the runtime module come the credential_admin merge, which pairs a glob from base with five named runtime types, and more base modules such as json_value, shell, signature, slots and value_serialize. type_compat merges base type_compat with literal_value_type from the eval crate.

Then a long list of single-item re-exports follows. These cover event bus types, effect types, the Value and ValueMap types, the Shell and ShellConfig types, slot helpers, theme types and the schema glob. The async event bus items are behind cfg feature async. The evaluator names, such as Evaluator, BindingContext and the state machine types, come from eval, and runtime items such as EffectExecutor, EventRequest, EventResponse and the render_report module come from runtime. Some names appear twice, for example KernelConfig and RuntimeKernel, because the same item is exported from more than one path, and Rust allows this when both paths name the same item.

Every other crate in the workspace that writes orbital_core paths depends on this file. The shells, the compiler and the orb binary reach the kernel through here. This file is also why the render_report module of the runtime crate is reachable as orbital_core render_report.
