## What this file is for
Lines: 1-9
This is the root of the orbital-core-base crate. Its doc comment says the crate holds types, IR, wire formats and shared contracts, and that the directories under src are organizational only: every module stays at the crate root, so public paths are flat. The attribute no_std when the std feature is off makes the crate build without the standard library, for bare-metal hosts. In that case an extern crate line brings in a crate named orbital_core_std under the name std, so the rest of the code can keep writing std paths.

## How modules are mapped to files
Lines: 10-44
Each module is declared with a path attribute that names a file, followed by pub mod. For example, value is read from program/value.rs. The path attribute lets the folder layout differ from the module tree, which is why the header says directories are organizational. The modules are grouped by comment into program, which is what a program is: values, IR, schema, signatures. Some modules are feature gated with cfg feature std, such as held. Others, like read_set, have no path attribute and are read from the default file name.

```mermaid
flowchart LR
A[lib.rs] --> B[program]
A --> C[wire]
A --> D[lang]
A --> E[contract]
A --> F[host]
A --> G[3 more groups]
```

## Wire and lang groups
Lines: 46-101
The wire group is the serde JSON boundary every argument and result crosses: codec, envelope, bus_event, client_effect, host_ask, effect_types, http_wire, blobs, row_set and others. A module wire_ts_export is only built with the ts-export feature.

The lang group is the installed language data: language, i18n, language_data, behavior_index, protocols, behavior_packages, renderer_packs, native_bundle, theme and route. The ones that read files, behavior_index, behavior_packages, renderer_packs and native_bundle, are gated by the std feature, which makes sense because a bare-metal host has no filesystem. This is the group the lessons for language_data, protocols, renderer_packs, native_bundle, theme and route belong to.

## Contract and host groups
Lines: 103-162
The contract group holds shared contracts the kernel enforces and hosts honor: effect_row, emit_contract, persist_batch, runs_on, expects, external_inputs, payload_check, service_params, listen_match, event_wires, policy, identity, viewer, sealed, validation_report, dispatch_mode, inbound, credential_admin, sandbox_manifest and events. The host group is the ask surface a host must answer: os, os_grants, gpu, a gpu_wgsl module behind the wgsl feature, agent_ports, drawable and cost. These modules are declared here, and their contents are defined in their own files.

## Backend, security and util
Lines: 164-212
The backend group, the shell and generator contract, is gated by the std feature: shell, shell_protocol, generate and project. The security group holds token and secret shapes, and a comment says the kernel signs while the base crate only holds the wire types: credential_grant, jwt_alg, secret and secrets. The util group is shared plumbing with no domain vocabulary: color, error, sync, collections, logging, messages, str_utils, time_util, cron, and the std-only alloc_meter and fixtures.

The file has no functions. Other crates in the workspace depend on base and use its flat module paths, for example the theme module uses crate sync and crate collections, which are declared here. Because everything is public at the root, the user of the crate writes orbital_core_base followed by one module name.
