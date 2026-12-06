## What this file is for
Lines: 1-59
This file defines the effect types of the language: the actions a trait's transition or tick performs. The header says effects are S-expressions, arrays whose first element names the operator. It sits in the types folder of the TypeScript shell's core package and is long, so this lesson covers it in two parts. It imports zod and types from the expression, JSON, service and entity modules.

UI_SLOTS is a constant tuple of the places content can be rendered: app slots such as main, sidebar, dock, modal, drawer and toast, game HUD slots such as hud.health, and game overlay slots such as overlay.menu. UISlot is derived from it by indexed access. RENDERED_SLOTS filters the list down to the slots a renderer mounts as an element, dropping dotted sub-slots, the hud group key and the screen alias. UISlotSchema is z.enum of the list.

## Render effects, navigation and patterns
Lines: 61-217
The file imports pattern types from the patterns index and re-exports them with export type, so effect code and consumers share them. CallServiceConfig holds a service, an action and optional endpoint, method, params and event names.

RenderBinding is a template literal type, a string beginning with an at sign. SlotBinding is a string beginning with at-config-dot. Both describe the pre-substitution form that the compiler's inline phase resolves. TemplatePatternConfig is an object with a type that is a PatternType or a binding, intersected with a record of JSON values. RenderUIEffect is a union of four tuples, each starting with the literal render-ui, a slot or a slot binding, and then a pattern config, a template config, a binding or null. A tuple type fixes the length and the type at each position. RenderItemLambda and RenderChildrenMap describe a per-item render function and a dynamic list of children. NavigateOptions, NavigateEffect and NavigateBackEffect describe navigation, with the comments explaining the optional crumb label and the navigation stack.

```mermaid
classDiagram
RenderUIEffect --> UISlot : slot
RenderUIEffect --> RenderBinding : binding target
RenderUIEffect --> TemplatePatternConfig : template
RenderChildrenMap --> RenderItemLambda : lambda
```

## Emit, set and persist
Lines: 219-359
EmitEffect has two tuple forms, with and without a payload. EmitConfig is an interface describing the emit block that async operators accept, with success, failure, cancelled and on_message keys. A table in its comment lists which operator supports which keys, and says the compiler validator enforces the set.

SetEffect has a three-element binding form and a four-element target form, and the comment says to prefer the four-element form when loading directly into the runtime. PersistEmitConfig carries success and failure events. PersistRowInput and PersistData describe what a persist call may take as data: a row, a binding string, or an expression that evaluates to a row. PersistBatchOperation is a union of three tuples, create, update and delete, with an optional trailing row written with a question mark after the tuple element. isRowObject and isPersistBatchOperation are type predicates. The latter switches on the operation name and checks the length and element types, and the comment calls it the one structural check every consumer narrows through. PersistEffect is a union of fourteen tuples covering create, upsert, update, delete, clear and batch, with or without an emit config.

## Call-service, credentials and access checks
Lines: 361-627
CallServiceEmitConfig adds a key expression and an emit block that may include cancelled and onMessage. CancelCallEffect aborts a keyed in-flight call. HostCallEmitConfig is the outcome-events-only config shared by the host-call effects. The OAuth section defines OAuthClient as an index signature type, OAuthAuthorizeRequest, and the oauth-authorize, oauth-connection-status and oauth-connection-forget tuples. RandomBytesEffect and its payload, then the credential effects: status, forget and connect, with CredentialConnectFailureKind as a union of eight failure kinds, a request interface, and payload and failure interfaces.

AccessCheckEffect and its request and payload types ask the kernel for a verdict on an entity's access policy. CredentialAdminOperator is a union of six operator names, CredentialAdminEffect uses that union as the head of the tuple, and a set of payload interfaces describes the masked inventory, set, remove, test, mode and rotate results. CredentialAdminFailure has an error and a code that is a literal union or null. Most of these comments end with Server-only, meaning only a server host runs them. CallServiceEffect is declared at the end of this block.

## Browser effects and on-device models
Lines: 627-770
PageFactField names the page facts the browser/page-facts effect may read, and BrowserPageFacts is its success payload. OnDeviceModelPort and OnDeviceEmbedderPort are interfaces for the host's model and embedder, with Promise-returning methods and an optional AbortSignal. OnDeviceModelPorts has both as optional members. OnDeviceFailureKind, BrowserPromptPayload, BrowserEmbedPayload and OnDeviceFailurePayload describe results. BrowserPromptEffect and BrowserEmbedEffect are keyed, cancellable effects, client-only.

The tab section defines BrowserTabFailureKind, failure and capture payloads, element types and BrowserTabEffect. The head of that tuple is BrowserTabOperator, a union of eleven operator names declared right after it. Two stray one-line comments about OAuth failures sit just before the spawn effect and document nothing.

## Game and data effects
Lines: 772-900
SpawnEffect and DespawnEffect create and remove entity instances for games. DoEffect runs several effects in sequence, using a rest element of SExpr in its tuple. FetchOptions lists what a fetch reads: id, filter, limit, offset, orderBy, include, deliver, total, key and emit. The comments say limit, offset and include may carry a binding or an S-expression at the template layer, which the inline phase resolves to a concrete value. FetchEffect, FetchStreamOptions and FetchStreamEffect follow, with the stream firing on_message per chunk. FetchResult holds rows and a total, where the total counts matches before pagination. IfEffect, WhenEffect, LetEffect, LogEffect and WaitEffect are the control and logging forms.

## Namespaced effect families
Lines: 901-1010
AgentEffect, OsEffect, BrowserEffect and LlmEffect are tuples whose head is a template literal type such as agent slash any string, followed by rest arguments. A template literal type here means any operator name in that namespace is accepted at the type level, while the concrete operators and their arities live in the std package. BehaviorReflectionEffect, MemEffect, KernelEffect, FfiEffect, GpuEffect, ProgramEffect and AgentPortEffect instead list their operator names as string literal unions, citing rules such as EXEC-METAL and EXEC-GPU. SessionEffect, TraceEffect, MemoryEffect, KvEffect, ApplicationEffect, AudioEffect, AuthEffect, IdentityEffect and ThemeEffect are namespaced families again.

Then come effects the std registry declares that had no typed tuple: notify, send-server, prob/seed, prob/condition and five workspace write operators, each with an arity taken from the registry.

## The TypedEffect union and operator lists
Lines: 1012-1137
TypedEffect is one union of every effect type above, about sixty members. Effect is an alias of it. The long comment lists the most common forms. EFFECT_OPERATORS is a constant tuple of every literal operator name the union declares, and EFFECT_OPERATOR_FAMILIES lists the thirteen namespaces. EffectOperator and EffectOperatorFamily are derived from them.

The next lines are type-level programming. EffectHead is the type of the first tuple element. FamilyOfHead and LiteralOfHead are conditional types that use infer to split a template literal type at its slash and tell a family head from a literal head, using a null character trick. AssertTrue takes a parameter that must extend true. EffectOperatorsInSync checks that four Exclude types are all never, so it fails to compile when the runtime lists and the union drift apart in either direction. A conditional type picks one of two types based on whether a type extends another, and the compiler evaluates it at compile time.

```mermaid
flowchart LR
A[Effect union] --> B[EffectHead]
B --> C[LiteralOfHead]
B --> D[FamilyOfHead]
E[EFFECT_OPERATORS] --> F[EffectOperatorsInSync]
C --> F
```

## Server-reported effects and the schema
Lines: 1139-1204
SERVER_REPORTED_EFFECTS lists the effects whose outcomes a server reports on the event response: set, persist, call-service, fetch, fetch-stream and emit. It is declared as const satisfies readonly Effect[0][], so a name that is not an effect cannot be listed. The comment says the wire type, its zod twin and a test fixture all derive from it. NamespacedEffectName uses Extract to pick the namespaced heads out of the union.

EffectShapeSchema is z.array of SExprDataSchema with at least one element and a refine that requires a string head. EffectSchema wraps that with z.custom, which lets the schema claim the typed Effect output without validating every variant. isEffect is a type predicate with a structural check, and isSExprEffect is a constant alias of it.

## Builder helpers
Lines: 1206-1364
The builders create effects in a typed way. set and emit build the common forms. navigate has three overload signatures and one implementation, so the number of arguments decides the return shape. navigateBack, renderUI, despawn, doEffects and callService are one-liners. persist has two overloads, one that requires data for create, upsert and update and another where data is optional for delete and clear, and its implementation uses a non-null assertion and casts to PersistEffect because the implementation signature is wider. spawn and fetch also use overloads. Overloads let one function name present several call shapes to the type checker while sharing one body.

## Runtime pattern types
Lines: 1366-1420
ResolvedPatternProps is a recursive type for resolved props of a render-ui effect, allowing scalars, nested props, a children map or an array of those. PatternConfigSchema, PatternObjectSchema and ResolvedPatternPropsSchema are z.custom schemas that validate only the wire shape, a plain object or null. The comment explains the choice: the per-pattern prop shapes come from the patterns registry and are checked at validate time, so a second copy here would be a drifting duplicate. RenderUINode is an interface for a node of a render-ui tree, with type, props, children that may be nodes or map entries, content, entity and a renderItem node.

The effect-result module imports SERVER_REPORTED_EFFECTS and NamespacedEffectName from here, and the render and runtime code import the effect types, builders and slot lists. The pattern registry types are defined in the patterns folder.
