## What this file is for
Lines: 1-33
This file is the kernel's mem family of operations (EXEC-METAL-1..4): arenas, the blocks allocated in them, and the borrows lent over those blocks, all held in one table the kernel answers from. The doc comment promises safe Rust, with bounds-checked slices and checked sums. A step works on a staged copy of the table that takes hold only when the step commits, so a step that parks and replays allocates once and handle ids stay deterministic.

The three string constants ARENA, BLOCK and BORROW name the sealed handle kinds. ArenaKind is a Copy enum with Bump, Stack and Shared; its name method matches on self and returns a static string. The imports pull from the parent module with super::*, from audio_decode for Pcm, and from orbital_core_base for OsOp, grants and a Mutex.

## Shared blocks and atomics
Lines: 34-159
SharedBlock holds its bytes behind a Mutex and a frozen AtomicBool, so an atomic cell operation is one critical section and every kernel sees the freeze flag. The Atomic enum has variants Load, Store, Add and Cas, with data in the variants.

SharedBlock::atomic works on an aligned 8-byte cell. It checks alignment, builds an outside closure for errors, converts the offset with try_from, adds with checked_add, gets a mutable slice with get_mut, and decodes it with i64::from_le_bytes. A frozen block answers loads only. The match on op returns records of the answer. Checked arithmetic returns None on overflow instead of wrapping, and ok_or_else turns that into an error.

SharedArena is a public struct with capacity, a handed flag and a BTreeMap of blocks keyed by id behind a Mutex, each an Arc<SharedBlock>. Every kernel holding the arena shares the same Arc. encode_atomic and decode_atomic turn an atomic answer into a Value the journal can record and back, so a replayed step returns the recorded answer. span computes a checked range inside a block.

```mermaid
flowchart LR
A[SharedArena] --> B[SharedBlock]
B --> C[Atomic ops]
D[encode_atomic] --> E[journal]
E --> F[decode_atomic]
```

## Table entries and helpers
Lines: 160-270
ArenaEntry records kind, capacity, used bytes, the dispatch of a stack arena, optional shared storage and an adopted flag. BlockData is an enum of Local(Arc<Vec<u8>>) and Shared(Arc<SharedBlock>). BlockEntry adds the arena id, frozen, fresh and a Pending struct of writes and a freeze made by the running step. BorrowEntry names a block and whether the borrow is exclusive.

MemTable is a pub(super) struct of three BTreeMaps and a next_id counter; BTreeMap keeps ids ordered, which makes iteration deterministic. The helper functions refuse, closed, record and sealed build OsError and Value results; record and sealed use const generics, a fixed array length N, to take any number of fields. handle checks that a Value is a sealed handle of a kind and extracts its id through a chain of filter, and_then and ok_or_else. int, non_negative and as_int64 are checked conversions.

## The MemTable operations
Lines: 271-612
held_bytes sums the used bytes of arenas this kernel made. mint hands out the next id with checked_add. arena_new, arena_drop and discard_arena create and remove arenas, refusing a drop while any block has a live borrow. alloc checks alignment is a power of two up to 16, rounds the start up with checked arithmetic, refuses when the arena is full, and makes a Local or Shared block. alloc_pcm stores decoded audio samples as f32 little-endian bytes.

free refuses a borrowed block. borrow enforces the rules of ownership at run time: any number of shared borrows or exactly one exclusive borrow, no exclusive borrow of a frozen or adopted block, and no plain read of a live shared block once a guest holds the arena. write, read, length and freeze follow. Shared blocks of a step in flight use the Pending list so writes apply only at publish, which runs when the step commits. shared_block, adopt and end_dispatch finish the table; adopt holds an arena another kernel made, and end_dispatch frees the stack arenas of a finished dispatch.

```mermaid
stateDiagram-v2
[*] --> Fresh : alloc in shared arena
Fresh --> Committed : publish
Committed --> Frozen : freeze
Fresh --> [*] : step fails
```

## Staged views and the kernel entry points
Lines: 613-760
StepMem holds the committed table and the staged table, each in Arc<RwLock<...>>. Its seen method takes a closure with a generic result type R and runs it on the staged table if there is one, else the committed one. It implements the KernelMem trait, defined in the evaluator, with read and length, and errors are mapped to EvalError::InvalidArgument.

On RuntimeKernel, kernel_mem, borrow_bytes and ffi_write_back serve the evaluator and foreign calls. with_staged_mem clones the committed table into the staged slot on first write with get_or_insert_with. settle_mem drops the staged table or publishes and installs it, so a failed step leaves no trace. shared_arena_for, adopt_shared_arena and end_dispatch_mem are the entry points other code uses. mem_os answers only the mem operations and returns None for any other op, prefixing the op name on errors. mem_granted checks the program's grants.

## Answering ops and tests
Lines: 761-1012
answer_atomic validates arguments, checks the grant, and journals the result through self.io.sealed so a replay returns the recorded answer. answer_mem is one big match on OsOp: it parses the arena kind, checks grants, requires a running dispatch for a stack arena, and routes each op to the table through with_staged_mem. AudioDecode accepts bytes or a borrow, reads an optional mono flag, and calls audio_decode::decode, defined elsewhere.

The tests build a step that makes a fresh shared block and either commits or not, check that a failed step leaves nothing, that a committed write is visible, and that an adopted arena changes borrow rules. Later tests build WAV bytes by hand and check stereo decode, mono averaging, a gapless mp3 fixture, invalid audio, a full arena and a dropped arena. The rest of the kernel reaches this memory through the methods on RuntimeKernel above.
