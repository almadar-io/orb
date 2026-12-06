## What this file is for
Lines: 1-261
This is the barrel file of the types module in the TypeScript shell's core package. It declares almost nothing of its own. Its job is to gather the type definitions that live in sibling files such as orbital.ts, schema.ts, identity.ts, entity.ts, page.ts and field.ts, and to re-export them from one place. The header comment says the module is self-contained and does not import from a schema folder elsewhere.

The language idea is the re-export. A statement of the form export { ... } from a path names the items to forward, so consumers import from one module and never learn which file defines what. Each item is marked either type or not. An item marked type is erased when TypeScript compiles to JavaScript, which keeps the runtime output small. An item without the marker, such as a Zod schema like OrbitalSchemaSchema or a helper like parseEntityRef, exists at run time.

The first blocks cover the core shapes of the language: Orbital and its input forms, use and expect declarations, entity and page references, the top-level OrbitalSchema, the branded identity model with mintId and the identity ledger, Entity, Page, and Field. Several names are backward-compatibility aliases. For example Orbital is re-exported again as FullOrbitalUnit, and OrbitalSchema is re-exported as AppSchema. The pattern of a type paired with a schema of the same stem, such as Field and FieldSchema, repeats throughout: the schema validates data at a boundary and the type describes it statically.

```mermaid
flowchart LR
A[index.ts] --> B[orbital.ts]
A --> C[schema.ts]
A --> D[identity.ts]
A --> E[page.ts]
A --> F[field.ts]
```

## Expressions, bindings and the user
Lines: 262-428
The next blocks forward the S-expression types from expression.js: SExpr, Expression, the parse and walk helpers, the quote and quasiquote helpers, and the runtime EvalContext and EventPayload types. An S-expression is the nested list form the language uses for guards and effects. The file also forwards observability types such as CallRecord and StructuredLogEntry, the binding schemas and context rules from bindings.js, the row-set marker helpers, the BindingRoot union with toBindingRoot, and the user context pieces such as ANONYMOUS_USER, Viewer and RawUserClaims.

A comment above the binding block explains a design point. parseBinding returns a root as a plain string, and toBindingRoot narrows that string to an exhaustive union. A union type lists every allowed value, so the compiler can check that code handles all of them.

## State machine and effect types
Lines: 429-570
The state machine block forwards State, Event, Guard, Transition and StateMachine with their schemas and input types, plus isCircuitEvent. This is the closed circuit the project describes: an event meets a guard, takes a transition, and runs effects.

The effect block is the longest single export list. It forwards the Effect type, the typed tuple shape of each effect operator (render-ui, navigate, emit, set, persist, fetch, call-service, credential effects, browser tab and prompt effects, spawn, and many others), the lists EFFECT_OPERATORS and EFFECT_OPERATOR_FAMILIES, the UI slot constants, the isEffect guards and the builder functions set, emit, navigate, renderUI, persist, callService, spawn, despawn and doEffects. The builders are plain functions that return S-expression tuples. This file does not define any of them; effect.js does.

```mermaid
flowchart LR
A[State machine] --> B[Transition]
B --> C[Effect types]
C --> D[Effect builders]
C --> E[Operator lists]
```

## Agent, plan and trait types
Lines: 571-711
Agent types come from agent.js: the context objects for the llm, workspace, session, memory and trace operators, the message and tool call shapes for model calls, and result types such as ValidateResult and PlannerResult. Plan types come from plan.js and were lifted from another package, as the comment says: clarifications, analysis results and plan snapshots with the isPlanSnapshot guard.

The trait block comes from trait.js. It forwards Trait and TraitRef, the config machinery (declared knobs, call-site config, secret config types and masking, config-ref event names), event listener and address helpers such as splitEventAddress, tick and entity-binding contracts, dispatch mode types, and helpers such as getTraitName and normalizeTraitRef. A comment on the dispatch mode says it mirrors a runtime enum in orbital-core, which is a reminder that this TypeScript shell must agree with the Rust kernel.

## Domain, theme and skin types
Lines: 712-900
The domain block forwards domain.js. It holds the domain context types, UX hints, theme definitions, and a large family of skin axis types: spacing, density, type scale, motion, iconography, elevation, geometry, color tokens, illustration, surface, diagram and scene tokens, and the composed SkinSpec with its slice aliases. Each type has a matching Zod schema forwarded alongside, and several constant arrays such as COLOR_TOKEN_KEYS and ENTER_ANIMATIONS list the allowed keys.

The service block starts at line 893 with ServiceType and ServiceDefinition and continues into the next part of the file.

## Services, grants, patterns and assets
Lines: 901-1100
The service export list finishes with REST, socket and MCP service definitions, service reference parsing and credential helpers such as credentialStorageKey. The os-grants block forwards the grant types for file system, network and device access and the unionOsGrants helper, and gpu.js contributes a type-only GpuBuffer export.

Pattern types come from pattern.js. The asset block forwards the constants, types and Zod schemas for entity roles, visual styles, sprite sheets, atlases, manifests and audio, plus helpers such as createAssetKey and manifestToAssetCatalog. The changeset and app blocks forward the schema change, snapshot and validation document types.

## Store contract and the event bus
Lines: 1101-1286
Here the file reaches outside the types folder. The service contract block imports from ../service-types.js: the call-service contract, the store contract with row queries, predicates, pages and write operations, the PersistenceAdapter type, createTypedEventBus and the createLazyService singleton helper. The row-query.js block forwards the Zod schemas and runtime helpers rowMatchesPredicate and runRowWrite, and the two error classes QueryDeclinedError and WriteDeclinedError.

The bus block forwards the event envelope: BusEvent, EmittedEvent, the client effect wire tuples for render-ui and navigate, host ask completion, transition rejection and hop records, the EventStreamItem schema, lifecycle events and the register wire. EventRequest and EventResponse come from a generated kernel-wire file, which means the Rust kernel's wire types are generated and only re-exported here. dispatchVisitKey and DispatchVisits come from visit-key.ts and guardHolds from guard-holds.js. The verification block forwards the contract that the browser verification registry and the verify package share, including test id constants and helper functions such as actionTestId.

```mermaid
flowchart LR
A[Store contract] --> B[Row queries]
A --> C[Bus events]
C --> D[Wire tuples]
C --> E[Kernel wire]
```

## JSON, SSE, validation and the rest
Lines: 1287-1454
The last blocks forward JSON primitives (JsonValue, JsonObject, toPayloadValue and the type guards), the server-sent event types of the agent wire, validation error types and the KNOWN_VALIDATION_ERROR_CODES list, and the living orbital schema types such as LivingVertex and EvolutionDelta. A type-only export from render-ui-edit.js carries a comment explaining why: a runtime re-export there would create an import cycle, and a type re-export is erased and cannot.

The file ends with export star lines for a11y, canvas-theme, behavior-value and eval-spec, the skeleton and surface mode exports, the browser tab port (TabHostFailure and BrowserTabPort), the client manifest, the program machine types, TraitDefinition and program-inspection. Export star forwards everything a module exports without naming it.

The rest of the package imports from this barrel instead of from the individual files. Because it only forwards, it stays in step with whichever file owns each definition.
