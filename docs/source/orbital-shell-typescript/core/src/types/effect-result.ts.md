## What this file is for
Lines: 1-19
This file defines the wire shape a server-executed effect reports back to the client, closing the circuit on the effectResults field of an event response. The header says it was promoted from the runtime package's own definition, so core owns the one shape both execution paths report against. It imports zod, the generated ServerEffectResult type, the entity row schema and type, the SERVER_REPORTED_EFFECTS list and two types from the effect module, and the event payload value schema and type.

## Batch summaries and codes
Lines: 20-38
ServerBatchSummary is a type with the list of operations as entity rows, a completed count and a total count. Its zod twin, ServerBatchSummarySchema, is annotated as z.ZodType of ServerBatchSummary, so the compiler confirms the schema accepts exactly that type. ServerEffectCodeSchema is a z.enum of five failure codes: not-found, no-row-key, duplicate-id, denied and derived-failed. The doc comment that sits above the code schema is the one meant for the summary schema, so the order of those comments is slightly off.

## The result schema
Lines: 40-56
ServerEffectResult is re-exported from the generated kernel wire file with export type, so there is one copy of the type. ServerEffectResultSchema is its zod twin. The effect field is a union of an enum built from SERVER_REPORTED_EFFECTS and the literal substrate. The name field uses z.custom with a type predicate function and a regular expression requiring a slash, typed as NamespacedEffectName, so the string is narrowed to that name type without a cast. The data field is a union of a row, a batch summary or a payload value. Remaining fields are success, denied, error, code, target and routed, most optional.

```mermaid
flowchart LR
A[ServerEffectResultSchema] --> B[SERVER_REPORTED_EFFECTS]
A --> C[ServerBatchSummarySchema]
A --> D[ServerEffectCodeSchema]
A --> E[EntityRowSchema]
```

## How the crate uses it
Lines: 56-56
The bus module imports ServerEffectResultSchema for its event response types. The server runtime fills these results in, and the client reads them. The effect list itself is defined in the effect module.
