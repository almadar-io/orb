## What this file is for
Lines: 1-116

This is the unit test file for the effect executor, declared as a child test module of the executor, so it pulls in everything the parent has through a glob import of super. It exercises EffectExecutor, the object that runs one Effect against a BindingContext and answers with an EffectResult. The executor has a server flavor and a client flavor, built with EffectExecutor::server and EffectExecutor::client, and the builder style methods such as with_service_handler, with_persistence and with_event_bus attach the pieces it needs.

The first test, persist_prep_stays_pointer_sized, uses std::mem::size_of to check that the PersistPrep type is no bigger than three machine words. It is a size guard: a type that is copied or moved a lot is kept small on purpose.

RecordingService is a test double that implements the ServiceHandler trait. A trait is a set of methods a type promises to provide, and a trait object lets the executor hold any implementor. This one stores calls and cancellations in a Mutex from the base crate, and the trait methods take a shared reference, so the Mutex gives interior mutability. The tests show a keyed call service handing its key to the handler, and cancel call asking the handler to abort each key in order, failing before any cancel if one key is not a string, doing nothing on a server with no handler, and being delegated instead of run on a client.

```mermaid
flowchart LR
A[RecordingService] --> B[ServiceHandler]
C[EffectExecutor] --> B
C --> D[EffectResult]
```

## Emit, persist and the in-memory store
Lines: 117-415

test_emit_effect puts a counter closure on a shared bus with an atomic counter, an AtomicUsize with SeqCst ordering, which is safe to share across threads, and checks the emit effect fires it once. test_persist_server_only shows the same persist effect is executed by a server executor and is a no-op for a client executor. The in-memory store, InMemoryPersistence, plays the data store in nearly every test.

Helpers row_of and persist_effect build values and effects. Tests then pin several rules, each tagged with its execution rule or gap code in the doc comments: a create on a taken id fails with the DuplicateId code and changes nothing, a create with no id is minted one, an upsert creates then replaces the whole row while keeping the stored createdAt, and a keyless upsert fails with NoRowKey.

Two regression tests explain old bugs in long comments. In one, a persist update whose data carries its own id and a trailing emit options object must find the real row. In the other, a persist whose data is a call expression such as object/merge must have that call evaluated and not stored as a literal array. That second test builds the effect with the real parser, parse_effect, from an SExpression, and a BindingContextBuilder with payload and user. The next test shows that data whose operator call fails at run time fails the persist and leaves the stored row untouched.

## Access denial, client only effects and fetch
Lines: 416-745

test_persist_denied_delete_is_failed_not_executed sets an EntityAccessTable with a delete policy comparing the entity's author to the user, wraps it in Arc and RwLock, a shared pointer to a lock, and checks a delete by someone else is Failed with the Denied code, has no return value, and the row survives.

Then several small tests show which effects run where: render ui and navigate are client only and no-ops on the server, log executes, and the in-memory store supports create, read, update and delete. test_execute_all_from_sexpr runs a list of effects parsed from JSON, and test_custom_effect shows an unknown custom effect fails with a named error. The fetch tests create rows, attach the store as a fetch handler, and check fetching all rows, fetching by id, and that a client executor treats fetch as a no-op.

## Fetch filters and the derived fields module
Lines: 746-1170

Two tests define local structs that implement the FetchHandler trait inside the test function, a use of items nested in function bodies. One shows that a filter with a frame reference resolves against the issuing context, so the right hand side of a comparison reads the issuing entity while the left stays per row. The other shows a read policy with a bare string leaf is still evaluated per row, using apply_read_access from the entity_access module, defined elsewhere.

mod derived_fields is a nested module with its own helpers: v and s convert JSON to Value and SExpression, lower_email builds an expression, and executor builds an executor whose Person entity has derived fields, an optional create policy and required fields. The tests show that derived fields are computed on create, replace a forged value, recompute on update from the stored row with the patch laid over it, apply on upsert and on every op in a batch, and may read earlier derived fields. They also show the create policy and the required check see the computed value, and that a failing expression fails the write with the DerivedFailed code and stores nothing. Batch upsert tests check a whole replace, a rollback that restores the replaced row and removes a created one, and the same failure as a single upsert.

```mermaid
flowchart LR
A[derived_fields] --> B[executor helper]
A --> C[Pushing store]
B --> D[EffectExecutor]
C --> D
```

## Pushed batches and the in-memory read access module
Lines: 1172-1640

Pushing is a wrapper store that implements PersistenceHandler by forwarding to InMemoryPersistence and adds write_batch, which runs all ops at once. It models a store with conditional batches. Tests show a create then updates in one pushed batch recompute from the batch's own rows, and a control shows the per-op path gives the same rows. execute_persist_run is tested for a run of persists in one transition. The last derived test declares an index on the derived field in an InMemoryEntityCache, and checks that the query visits only two rows where a plain cache visits four.

mod in_memory_read_access checks how read policies scope fetches. The store helper builds a store with a policy table and rows, and owner_only is the policy comparing ownerId to the viewer id. Tests show a collection is scoped to the viewer, an anonymous viewer sees nothing, a by id fetch of an unreadable row fails exactly like a missing row with the message Note id not found, a call site filter can narrow but never widen past the policy, pagination applies after the policy, no policy means allow all, and an or policy admits both an admin and an owner. The shared ROWS constant is a static slice of tuples.

## Fetch option evaluation
Lines: 1642-1868

mod fetch_option_evaluation checks that the options of a fetch are evaluated, not just read. The run helper creates five rows, parses a fetch s-expression with the options and executes it with a payload and entity. The tests show a literal limit, payload bound limit and offset, and an expression limit that uses a default operator. A limit or offset that is not a whole number fails the fetch, a limit must be at least one while an offset may be zero, tested through resolve_limit and resolve_page_option.

Further tests show orderBy with a field and direction applies before paging, a bare field is ascending, and a payload bound spec is evaluated. EXEC-FETCH-1 is pinned by a test where an unordered fetch is createdAt ascending, rows with none last and ties by id. The closing tests check that an offset past the end is empty, an expression id fetches one row, an id that is not a string or integer fails loudly, a miss by id fails instead of succeeding empty, and an unresolved id binding still fails.

## Field updates and server only rules
Lines: 1870-2157

mod field_updates tests per field update rules. The executor helper builds a Member entity with an update policy that lets a user write their own row, and optionally two field rules: a Server rule, which only the program may change, and a Policy rule, a predicate such as role equals admin. FieldUpdate is an enum with these two variants, defined elsewhere.

The tests show that a viewer who changes a server field of their own row is denied with the Denied code and the row survives, while a write that leaves the field as it is passes. A field predicate refuses a change it rejects and admits one it holds for. A program step, entered with ProgramStepScope::enter, is a guard value that lasts until it is dropped, an RAII scope, and under it a server field can be written but a mixed write that also changes a normal field is still governed by the entity update policy. Upsert and batch ops are denied the same way.

The invite tests cover create_server, which makes a row creatable only by a program step or a seed write, entered with SeedWriteScope::enter. A viewer session cannot create it by create, upsert or batch. A create policy beside create_server lets the program step and an owner create and refuses a member. The last test shows a pushed batch reads the row first when an op names a ruled field.

```mermaid
stateDiagram-v2
[*] --> ViewerSession
ViewerSession --> Denied : changes server field
ViewerSession --> Executed : unchanged field
ViewerSession --> ProgramStep : ProgramStepScope enter
ProgramStep --> Executed : server field write
```

## Declared defaults
Lines: 2159-2248

mod declared_defaults covers an owner ruling that a create stores the entity's declared defaults for the fields it does not pass. The executor helper sets declared_defaults for a Leave entity with a status of pending and days of one. The tests show a create that omits a field stores its default, the pushed path stores the same defaults, every create in a batch stores them, and a value the create passes is kept.

An edge test shows a null counts like an omitted field, a control shows an update never fills a default, and a final control shows an entity with no declared defaults stores only what it was given. The file is compiled only for tests and no other part of the crate calls it; it checks the executor's behavior with the types and stores defined elsewhere in the crate.
