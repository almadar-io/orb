## What this file is for
Lines: 1-33
This test module checks rows of runtime entities, the ones the kernel keeps in its own memory and never sends to the host store. It is compiled only for tests and is declared in the resumable module root.

The helpers build rows, create operations and batches. ids lists the id of every row of an entity through port.list, maps each row with a closure using get_path and as_str, and sorts the result so assertions do not depend on order. ports builds an IoPort over an InMemoryEntityCache, cast to a dyn EntitySource trait object, enables runtime rows with a builder method, and claims the entity Card as a runtime entity. It returns the port and the cache so a test can check what reached the host.

## The tests
Lines: 35-82
The first test writes a Card with write_where and checks it is listed while the host cache count stays zero. The control test shows the same for a persistent Note row, where the host count becomes one, so the difference is real. The batch test writes two Card rows and checks both outcomes.

The replay test runs a step that writes and lists, then runs it again from the journal. The write must succeed and list the same row both times, which shows runtime writes are journaled inside a step. The last test shows a batch that mixes a runtime row and a host row is refused and writes nothing at all.

```mermaid
flowchart LR
A[write_where] -->|Card| B[kernel memory]
A -->|Note| C[host source]
D[write_batch] -->|mixed| E[refused]
```

## How the crate uses it
Lines: 82-82
The tests exercise local_writes in io_port_calls and the write methods in io_port_rows. Nothing else uses this file.
