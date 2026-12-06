## What this file is for
Lines: 1-18
This file keeps a process-wide registry of service providers, the functions that answer call-service for named services. It imports types from the core package. ServiceCallContext is the caller identity forwarded with a dispatch, labelled I-25: the id and role of the same normalized viewer that entity access rules enforce against, absent when no viewer is bound, so role-gated services fail closed. It also carries the running app lent for the call, an abort signal that cancel-call aborts, and an outsideRequest flag for a follow-on step's call, which has the literal type true.

## Errors and providers
Lines: 20-31
ServiceCallErrorCode is a union of four string literals: VALIDATION_ERROR, NOT_CONFIGURED, AUTH_ERROR and UNKNOWN_ACTION. ServiceCallError extends Error with a readonly code parameter property and sets its name. ServiceProvider is a function type taking an action, parameters and a context and returning a promise of a payload or null; it resolves to succeed and throws to fail.

## The registry
Lines: 33-48
A module-level Map named providers is the registry, shared by everything that imports this module. registerServiceProvider sets a provider under a name, and a later registration of the same name replaces it. unregisterServiceProvider deletes one, for tests. registeredServices returns the names with the spread operator over the keys iterator.

## Calling a service
Lines: 50-60
callRegisteredService is async. It looks up the provider and throws an error naming the unknown integration when none is registered, which makes the declared failure event fire. Otherwise it calls the provider, passing an empty object when the parameters are undefined.

```mermaid
sequenceDiagram
Host->>registerServiceProvider: name and provider
Executor->>callRegisteredService: service action
callRegisteredService->>Provider: action params context
Provider->>Executor: payload or throw
```

The default call service file wraps callRegisteredService, the host file builds the context with a signal, and the package index re-exports this file.
