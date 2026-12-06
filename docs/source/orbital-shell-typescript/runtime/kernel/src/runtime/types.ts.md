## What this file is for
Lines: 1-52
This file holds the unified runtime types, platform-agnostic interfaces for trait execution on the client or the server. It has no runtime code. It imports the CallServiceHandler and ServiceCallContext types from the service folder, a long list of types from the core package, HopObservation from kernel-wire and the program effect types.

It re-exports four core types with export type and braces, and defines PatternProps as an alias for ResolvedPatternProps, kept so internal consumers do not break. A type alias gives an existing type another name without creating a new one.

## Pattern values and the event bus
Lines: 54-125
RuntimePatternValue is a recursive union type: a string, number, boolean, null, undefined, an entity row, an array of rows, a readonly array of itself, or a RuntimeRenderPattern. RuntimeRenderPattern is an interface with a readonly index signature mapping any property name to a RuntimePatternValue. The two types refer to each other, which TypeScript allows for type aliases that go through an object or array. They describe a render-ui pattern after interpolation, carrying resolved rows, so observability helpers can narrow without casts.

ConfigContext is an alias for TraitConfig. RuntimeEvent, EventListener and Unsubscribe are aliases for core types, kept for old import names. IEventBus is the pub-sub interface: emit with an optional routing key, on, onAny, hasListeners, getRegisteredEvents and clear. The EventBus class in the events folder implements it.

```mermaid
classDiagram
IEventBus --> RuntimeEvent : emits
IEventBus --> EventListener : on
RuntimePatternValue --> RuntimeRenderPattern : nests
```

## EffectHandlers
Lines: 127-369
EffectHandlers is the large interface of platform-specific implementations: the client supplies React hooks, DOM and router, the server supplies persistence and integrators. emit takes an event, a payload, a source and a flag that marks a persist success for live broadcast. persist takes an action union and returns a promise of a row or undefined, where undefined means the write was denied or failed, so the executor skips the success emit. persistRun runs consecutive plain persists as one request. persistDelegated and callServiceDelegated are optional literal true flags for a bridge mode in which the server does the work.

set may return void or a promise, and the comment records a race found when a real asynchronous store was wired in. callService uses the CallServiceHandler type. fetch, fetchRowSet and fetchStream are server-only, with options for filter, limit, offset, order, total and include. spawn, despawn and sendServer are optional.

The client-only handlers are renderUI, navigate, navigateBack and log. The browser device handlers cover the file picker, clipboard, geolocation, page facts, prompt, embed and push subscribe. programEffect backs the language trio's effects and agentPorts lends the running app to agent effects; an absent handler makes the effect fail explicitly. Optional members, marked with a question mark, mean a host supplies only what it can.

## Device types and binding context
Lines: 371-474
Four small interfaces, BrowserFilePickerOptions, BrowserFileMeta, BrowserGeolocationOptions and BrowserGeolocationPosition, describe device shapes that have no equivalent in core. They use primitives only, no unknown, so they flow into the uniform result payload without casts.

BindingContext is the context for resolving bindings such as entity field and payload value. Its optional fields are the entity row, payload, state, config, user, the dispatch's now stamp, locale, messages, event, previous events and states, the transition ends, pages, current theme, locals from a let form and the callsite payload of an embedded trait. A final index signature allows additional custom bindings of RuntimeValue or undefined; every named field must fit that signature.

## Effects and extensions
Lines: 476-538
Effect is a tuple type: a string followed by a rest of RuntimeValue. The comment says it is runtime-local on purpose, because core's Effect is a closed union of authoring-time tuples and the runtime's operator set is extensible with custom handlers, os operations and substrate operations. EffectResult records one executed effect with its type, arguments, a status of executed, failed or skipped, an optional error, duration and a flag for refusal before the handler ran.

EvaluationContextExtensions lists optional contexts for agent, llm, workspace, session, memory and trace that get spread onto every evaluation context. The file ends with an empty banner for transition observer types, which now live in the client trait-types file.

```mermaid
classDiagram
EffectHandlers --> EffectResult : produces
EffectHandlers --> BindingContext : evaluates with
BindingContext --> EvaluationContextExtensions : extended by
```

The EventBus, the transports and the client files import these types, and the package index re-exports the file.
