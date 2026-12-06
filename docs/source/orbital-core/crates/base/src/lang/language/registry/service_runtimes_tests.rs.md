## What this file is for
Lines: 1-13
This is a tiny test file of the registry module, declared under cfg(test) in the parent. It tests parse_service_registry_data, a function the parent re-exports from its services module. The one import brings it in from the parent with use super::parse_service_registry_data. The file has no types of its own.

The first test feeds a raw JSON string, written as a raw string literal so the quotes need no escaping, with two services. The page service declares a browser runtime and one action named watch, and the llm service declares two runtimes, node and browser, and no actions. The test unwraps the parsed data and checks that the runtimes map holds the declared lists in order and that the actions for page contain watch. This shows that runtimes and actions are read in the same parse.

```mermaid
flowchart LR
A[Services JSON] --> B[parse_service_registry_data]
B --> C[runtimes map]
B --> D[actions map]
```

## The edge case
Lines: 15-19
The second test, named edge_a_service_without_the_field_declares_no_runtime, parses a service entry with no fields at all and asserts that its runtimes list exists and is empty. So an old service entry that predates the runtimes field is still readable, and a missing runtimes field means no declared runtime and not an error.

The functions under test are defined in the services child of the registry module and used elsewhere in the crate when it checks which runtimes a service supports. This file defines nothing that other code uses.
