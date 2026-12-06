## What this file is for
Lines: 1-58
This file holds Zod schemas for the records the kernel answers with when asked to reflect on a program: the state machine as rows from program/machine, and a played request from program/step. The header says the plain types are generated from the Rust program_machine module, and these schemas are their Zod twins so a lolo program can read them member by member.

The imports bring the generated types from generated/kernel-wire.js with import type, plus ServerEffectCodeSchema, EventPayloadSchema and JsonValueSchema. A long export type block then re-exports the generated types. Because the types come from Rust, the TypeScript shape cannot drift from the kernel, and each schema below is annotated z.ZodType of that generated type, so the compiler checks the schema against it.

## Machine rows and traced steps
Lines: 59-99
PayloadSlotSchema and MachineRowSchema describe one event slot and one transition row: orbital, trait, from, event, to, a guarded flag and a payload slot list. EvalPathSchema is an array of numbers or strings locating a step inside an expression. EvalStepWireSchema has a kind enum of enter, exit, iter and skip.

PlayedNestedSchema is z.lazy returning an array of PlayedEffectSchema. The effect schema is defined on the next lines and refers back to this one for nested body effects, and z.lazy delays the lookup until use, which allows a recursive schema. Constants are used before their definition only inside the lazy function, so the order is safe.

## Played effects, guards and rendering
Lines: 100-179
PlayedEffectSchema has a type, args, a status enum of executed, failed or skipped, an error and code, a routed flag and nested effects. PropositionBindingsSchema, PlayedEnsuresSchema (verdict held, broken or inconclusive), PlayedEmitSchema, PlayedGuardSchema with its trace, EntityBindingSchema with seven kinds, TraitRefSchema, RenderedNodeSchema, RenderedSlotSchema with a fault code enum, PlayedStateSchema, PendingAskSchema and PlayedOutcomeSchema build up the pieces. Each is a plain z.object, some using z.enum for closed sets of strings.

```mermaid
flowchart LR
A[PlayedStep] --> B[PlayedResult]
B --> C[PlayedEffect]
B --> D[PlayedGuard]
B --> E[RenderedSlot]
B --> F[3 more parts]
```

## The played step
Lines: 180-213
JsonRecordSchema is a record of strings to JsonValueSchema. PlayedResultSchema combines trait, event, whether the transition fired, a guard verdict of pass, fail or none, state before and after, effects, emitted events, guards, ensures, optional rendered slots, entity after the step, pending asks and outcomes. PlayedStepSchema, the exported one, wraps the input (orbital, trait, from state, event, payload) and the result, with optional entity, config, clock, settle time, viewer and credentials.

index.ts re-exports MachineRowSchema, PayloadSlotSchema, PlayedStepSchema and the types. Another file the header names, program-types.ts, projects these schemas so lolo programs can read them.

```mermaid
classDiagram
PlayedStepSchema --> PlayedResultSchema : result
PlayedResultSchema --> PlayedEffectSchema : effects
PlayedResultSchema --> PlayedGuardSchema : guards
PlayedResultSchema --> RenderedSlotSchema : rendered
PlayedEffectSchema --> PlayedNestedSchema : nested
```
