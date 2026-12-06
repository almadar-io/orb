## What this file is for
Lines: 1-44

This file runs one persist effect: its scope, access policy, derived fields, guards, and the create, update, upsert and delete writes. It is a child module of the executor and adds methods to EffectExecutor in one large impl block, plus two scope guard types at the bottom.

do_persist is the entry point. It rebuilds the Effect::Persist value so the result can carry it, then checks that a persistence handler exists. If one does, it resolves the data argument with resolve_persist_data from the bindings module, and on failure logs and returns a failed result. On success it hands the resolved data to persist_resolved. With no handler it returns a noop result. Every path returns an EffectResult, not a Rust error, because an effect failure is data that the circuit reports as an event.

## Guards, rows and the persist scope
Lines: 46-152

row_where turns an author's where guard into a predicate. The guard must be an array of three items whose first is fn, with one parameter. The code matches the parameter in two shapes, a string or a one-element array, and refuses anything else with an error message. It rejects a body that reads the entity directly, rewrites the parameter to the entity with bind_row_param, and compiles it with compile_predicate, a function defined elsewhere. The closure passed in says which fields the predicate may read.

where_holds and existing_row both mark a code on a mutable reference parameter. A guard that rejects a row, or an absent row, sets the not-found code and returns an error string. A mutable reference to an Option lets a helper report two things at once: the Err value and a typed code for the caller.

persist_scope builds a PersistScope from the entity policy table. It uses let-else with early default returns when there is no table or no policy for the entity. A match on the operation picks the policy: create, update or delete. A create inside a seed write scope has none. It also gathers required fields, intrinsic fields, derived fields, field update rules, a server-only create value and declared defaults. with_declared_defaults fills in defaults for fields that are absent or null.

```mermaid
flowchart LR
A[do_persist] --> B[resolve data]
B --> C[persist_resolved]
C --> D[persist_scope]
C --> E[with_derived]
C --> F[write]
```

## Derived fields and access checks
Lines: 154-308

with_derived computes the entity's derived fields from the row being written. A create or upsert computes from the incoming row through apply_derived, and records the result in a RunRows view so that a later update in the same run sees it. An update looks up the existing row, from the view or from the store, lays the patch over it, recomputes, and adds the derived values to the patch. A delete marks the row as gone in the view. A failure is a DerivedFault, either Failed or Store, so the caller can tell an expression error from a store error. map_err with a tuple field or an enum constructor converts the error type.

without_intrinsic removes the trait's frame fields from a write, since they are never columns. check_create tests required columns and then the create directive. The create_rule function returns a typed value, and an allowed rule returns early. check_update checks the entity's update directive, unless a program step changed only server fields, and then each field's own update rule. refused sets the denied code and turns the typed denial into a message. names_ruled_field tells whether a patch touches a field with its own update rule, which forces a read before the write.

## Conditional writes and outcomes
Lines: 310-444

outcome_value turns a store's RowWriteOutcome into a persist result. First, a guarded write must come back with a pre-image on which the guard holds, and a host that ignored the guard fails loudly. Then a match on the outcome and the operation covers each case: created or updated rows return the row, a duplicate id sets that code, a delete returns Null, not found and refused set their codes, and failure and rollback give messages. Or patterns with bindings in both alternatives share one arm. The final arm catches anything unexpected, so no outcome is silently ignored.

write_guard compiles an update or delete directive into a predicate, and its Err carries no detail because the caller just falls back to the read path, which words the denial. pushed_write combines the policy guard and the where guard, using RowPredicate::All when both exist, and builds a RowWriteOp. It asks the store to run write_where. The question mark on an Option returns None when the store cannot, so the caller takes the read then write path. A refused outcome with a where guard is reclassified as not found when the where guard was the cause.

```mermaid
stateDiagram-v2
[*] --> Resolved
Resolved --> Pushed : store can write_where
Resolved --> ReadFirst : store cannot
Pushed --> Outcome
ReadFirst --> Outcome
Outcome --> [*]
```

## Create, upsert and persist_resolved
Lines: 446-710

row_id_of returns the string id a row names, if any. create_row fails with a duplicate id when the row names a taken id, trying a conditional write first and a find otherwise, and lets the store mint an id when none is named. upsert_row requires an id, tests the update directive on the row it replaces, tries a conditional upsert, and otherwise deletes and recreates the row, keeping the original creation time.

persist_resolved is the shared core for single persists and for each op of a batch. It builds the scope, strips intrinsic fields, applies defaults and derived fields, and then a long match on the operation runs the right path. Create and upsert run check_create first. Read resolves the id and reads. Update resolves the id, tries pushed_write unless a ruled field forces a read, and otherwise reads the row, checks the where guard, checks update access, and updates. Delete is similar with a delete access check. A shared mutable code variable collects the typed failure code for the final result.

The last match turns Ok into executed_with_value and Err into a failed result with the code attached when there is one. The function mixes and_then chains with early return, an idiom for linear steps that can each fail.

## The scope guards
Lines: 713-760

Two thread_local blocks hold a Cell of bool. SeedWriteScope and ProgramStepScope are guard structs that hold the previous value. Entering a scope calls replace on the cell and keeps the old value. Their Drop impls restore the old value when the guard goes out of scope, so nested scopes restore the outer one. This is the RAII pattern again, applied to a thread-local flag. A seed write scope turns off the create policy for a guest's declared seed writer. A program step scope lets a persist update change a server field, and exempts an update that changes only server fields from the update directive.

The other executor files use these: the in_memory fetch handler reads ProgramStepScope, and the batch and run modules call persist_resolved and the helpers defined here. The parent file re-exports both scopes with pub(crate).
