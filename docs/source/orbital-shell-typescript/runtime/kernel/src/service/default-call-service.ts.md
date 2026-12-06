## What this file is for
Lines: 1-8
This file provides the runtime's own answerer for call-service when the host injects none. The header says it serves the services a host plugged in with registerServiceProvider, and a call to a service nobody plugged in fails by name, so the trait's declared failure event fires. It imports core types and the callRegisteredService function and the ServiceCallContext type from the sibling service-provider file.

## Types
Lines: 9-26
ServiceMessageRoute is an interface naming where a running call's live messages go: the call site's onMessage event, with an optional source stamped as the calling trait. CallServiceHandler is a function type taking a service, an action, optional parameters, an optional context for the caller's identity and an optional message route, and returning a promise of a payload or null. The context carries the same viewer the entity access rules enforce against, so role-gated services can enforce on the server.

## defaultCallService
Lines: 28-35
defaultCallService has the same arguments without the message route and simply returns callRegisteredService with them. The function is a thin default: all state lives in the provider map in the sibling file.

```mermaid
flowchart LR
A[defaultCallService] --> B[callRegisteredService]
B --> C[Provider map]
```

## How the crate uses it
Lines: 35-35
The runtime types file imports CallServiceHandler for the callService member of EffectHandlers, and the local store transport uses defaultCallService when the options name no call service. The package index re-exports the file.
