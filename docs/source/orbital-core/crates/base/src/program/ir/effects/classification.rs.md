## What this file is for
Lines: 1-62
This file classifies an effect for client and server execution, and defines the small types that the classification names. It is a submodule of the effects file in the ir module, and starts with use super glob, so it can use OirEffect and the serde derives imported by the parent.

OirPersistOp is an enum of seven operations, create, upsert, read, update, delete, list and query, which serde writes in lowercase. OirLogLevel is an enum with five levels. It has the Default derive added on a separate attribute, with the default attribute on Info, so Info is the default. OirExecutionEnv has Client and Server. All of these derive Copy, so they are passed by value cheaply.

EffectClassification is a struct holding a copy of the effect and the two actions. ClientAction has Execute and Ignore. ServerAction has Execute and ReturnToClient. Each variant has a doc comment saying what the client or server should do. Having two small enums, one for each side, makes the decision explicit.

```mermaid
classDiagram
EffectClassification --> OirEffect : effect
EffectClassification --> ClientAction : client_action
EffectClassification --> ServerAction : server_action
```

## The classify method
Lines: 64-85
The impl block adds classify to OirEffect. It asks effect_runs_on, from the runs_on module in the contract group, for the site where the effect runs. If the site is Server, the client ignores the effect and otherwise executes it. If the site is Client, the server returns it to the client and otherwise executes it. An effect that can run on both sides, such as a plain set, is executed by both. The method clones the effect into the result, so the classification owns its data.

The parent effects file re-exports the types from here. The server runtime asks classify to decide whether to run or forward an effect, and the client runtime asks the same; those runtimes are defined elsewhere.
